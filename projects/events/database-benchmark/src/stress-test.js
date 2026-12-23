const fs = require('node:fs');
const path = require('node:path');
const { performance } = require('node:perf_hooks');

// --- 1. Zero-dependency .env loader ---
function loadDotEnv(filePath = path.resolve(process.cwd(), '.env')) {
   if (!fs.existsSync(filePath)) return;
   const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
   for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const eqIndex = line.indexOf('=');
      if (eqIndex === -1) continue;
      const key = line.slice(0, eqIndex).trim();
      let val = line.slice(eqIndex + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
         val = val.slice(1, -1);
      }
      if (process.env[key] === undefined) {
         process.env[key] = val;
      }
   }
}

loadDotEnv();

function envNumber(name, fallback) {
   const raw = process.env[name];
   if (raw === undefined || raw === '') return fallback;
   const parsed = Number(raw);
   return Number.isFinite(parsed) ? parsed : fallback;
}

// --- 2. Configuration ---
const SUPABASE_URL = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
const ANON_KEY = process.env.SUPABASE_ANON_KEY || '';
const APP_BASE_URL = (process.env.APP_BASE_URL || 'http://localhost:3000').replace(/\/+$/, '');
const TARGET_MODE = (process.env.TARGET_MODE || 'postgrest').toLowerCase();
const SEARCH_ORDER_FULL_NAME = ['1', 'true', 'yes'].includes(
   (process.env.SEARCH_ORDER_FULL_NAME || '').trim().toLowerCase(),
);
const GAME_ID = process.env.GAME_ID || '';
const TEST_MODE = (process.env.TEST_MODE || 'burst').toLowerCase();
const CONCURRENCY = Math.max(1, Math.floor(envNumber('CONCURRENCY', 30)));
const STAGGER_MS = Math.max(0, Math.floor(envNumber('STAGGER_MS', 50)));
const JITTER_MS = Math.max(0, Math.floor(envNumber('JITTER_MS', 25)));
const BURST_WAVES = Math.max(1, Math.floor(envNumber('BURST_WAVES', 5)));
const BURST_PAUSE_MS = Math.max(0, Math.floor(envNumber('BURST_PAUSE_MS', 2000)));
const DURATION_SEC = Math.max(5, Math.floor(envNumber('DURATION_SEC', 120)));
const MANUAL_SEARCH_RATIO = Math.min(1, Math.max(0, envNumber('MANUAL_SEARCH_RATIO', 0.15)));
const REQUEST_TIMEOUT_MS = Math.max(1000, Math.floor(envNumber('REQUEST_TIMEOUT_MS', 15000)));
const REPORT_FILE = process.env.REPORT_FILE || '';

const SEARCH_TERMS = ['nguyen', 'tran', 'le', 'pham', 'hoang', 'vo', 'bui', 'dang'];
const MAX_QRS_TO_FETCH = Math.max(3000, CONCURRENCY * BURST_WAVES);
const GUARD_SEARCH_COLUMNS = [
   'id',
   'salutation',
   'full_name',
   'ticket_code',
   'email',
   'phone',
   'company_name',
   'department',
   'sale_in_charge',
   'accommodation',
   'representative_salutation',
   'representative',
   'representative_phone',
   'is_checked_in',
   'checked_in_at',
   'check_in_method',
].join(',');

const RAMP_STAGES = [
   { durationSec: 60, target: 10 }, // 1m: 0 -> 10 guards
   { durationSec: 120, target: 30 }, // 2m: 10 -> 30 guards
   { durationSec: 120, target: 60 }, // 2m: 30 -> 60 guards
   { durationSec: 60, target: 0 }, // 1m: 60 -> 0 cool-down
];

const THRESHOLDS_P95_MS = {
   qr_lookup: 400,
   qr_checkin: 500,
   manual_search: 800,
};

// --- 3. Metrics ---
const metrics = {
   totalRequests: 0,
   failedRequests: 0,
   inFlight: 0,
   peakInFlight: 0,
   totalIterations: 0,
   qrWrappedCount: 0,
   waveResults: [],
   errorsSample: [],
   byTag: {
      qr_lookup: [],
      qr_checkin: [],
      manual_search: [],
   },
   checks: {},
};

function recordCheck(name, passed) {
   if (!metrics.checks[name]) {
      metrics.checks[name] = { pass: 0, fail: 0 };
   }
   if (passed) metrics.checks[name].pass += 1;
   else metrics.checks[name].fail += 1;
}

async function timedFetch(tag, url, options) {
   const start = performance.now();
   metrics.inFlight += 1;
   if (metrics.inFlight > metrics.peakInFlight) {
      metrics.peakInFlight = metrics.inFlight;
   }

   try {
      const res = await fetch(url, {
         ...options,
         signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
      const text = await res.text();
      const durationMs = performance.now() - start;

      let json = null;
      try {
         json = text ? JSON.parse(text) : null;
      } catch {
         // Non-JSON response (e.g. gateway 502/504 HTML page under overload)
      }

      metrics.totalRequests += 1;
      metrics.byTag[tag].push(durationMs);
      if (!res.ok) {
         metrics.failedRequests += 1;
         if (metrics.errorsSample.length < 10) {
            metrics.errorsSample.push(`${tag} HTTP ${res.status}: ${text.slice(0, 140)}`);
         }
      }

      return { ok: res.ok, status: res.status, json, text, durationMs };
   } catch (err) {
      const durationMs = performance.now() - start;
      metrics.totalRequests += 1;
      metrics.failedRequests += 1;
      metrics.byTag[tag].push(durationMs);
      if (metrics.errorsSample.length < 10) {
         const label = err.name === 'TimeoutError' ? `TIMEOUT (${REQUEST_TIMEOUT_MS}ms)` : err.message;
         metrics.errorsSample.push(`${tag} ERROR: ${label}`);
      }
      return { ok: false, status: 0, json: null, text: '', durationMs };
   } finally {
      metrics.inFlight -= 1;
   }
}

function percentile(sorted, p) {
   if (sorted.length === 0) return 0;
   const idx = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
   return sorted[Math.max(0, idx)];
}

function statsFor(arr) {
   if (arr.length === 0) return { count: 0, avg: 0, p50: 0, p95: 0, p99: 0, max: 0 };
   const sorted = [...arr].sort((a, b) => a - b);
   const sum = sorted.reduce((a, b) => a + b, 0);
   return {
      count: sorted.length,
      avg: +(sum / sorted.length).toFixed(1),
      p50: +percentile(sorted, 50).toFixed(1),
      p95: +percentile(sorted, 95).toFixed(1),
      p99: +percentile(sorted, 99).toFixed(1),
      max: +sorted[sorted.length - 1].toFixed(1),
   };
}

function getRampTargetVUs(elapsedSec) {
   let prevTarget = 0;
   let acc = 0;
   for (const stage of RAMP_STAGES) {
      if (elapsedSec <= acc + stage.durationSec) {
         const progress = (elapsedSec - acc) / stage.durationSec;
         return Math.round(prevTarget + (stage.target - prevTarget) * progress);
      }
      acc += stage.durationSec;
      prevTarget = stage.target;
   }
   return 0;
}

function sleep(ms, signal) {
   if (ms <= 0) return Promise.resolve();
   return new Promise((resolve) => {
      if (signal && signal.aborted) return resolve();
      const timer = setTimeout(() => {
         if (signal) signal.removeEventListener('abort', onAbort);
         resolve();
      }, ms);
      const onAbort = () => {
         clearTimeout(timer);
         resolve();
      };
      if (signal) signal.addEventListener('abort', onAbort, { once: true });
   });
}

// --- 4. Setup (Auth + Fetch Unchecked-In QR Codes) ---
function parseGuardCredentials() {
   const multi = (process.env.GUARD_ACCOUNTS || '').trim();
   if (multi) {
      return multi
         .split(',')
         .map((entry) => entry.trim())
         .filter(Boolean)
         .map((entry) => {
            const sep = entry.indexOf(':');
            if (sep === -1) {
               throw new Error(`Invalid GUARD_ACCOUNTS entry (expected email:password): ${entry}`);
            }
            return {
               email: entry.slice(0, sep).trim(),
               password: entry.slice(sep + 1).trim(),
            };
         });
   }

   if (process.env.GUARD_EMAIL && process.env.GUARD_PASSWORD) {
      return [{ email: process.env.GUARD_EMAIL, password: process.env.GUARD_PASSWORD }];
   }

   throw new Error('Set either GUARD_EMAIL + GUARD_PASSWORD or GUARD_ACCOUNTS in .env');
}

async function loginGuard({ email, password }) {
   const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: { apikey: ANON_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
   });

   if (!res.ok) {
      throw new Error(`Guard login failed for ${email} (${res.status}): ${await res.text()}`);
   }

   const data = await res.json();
   return {
      email,
      token: data.access_token,
      guardId: data.user.id,
   };
}

async function setup() {
   if (!['burst', 'constant', 'ramp'].includes(TEST_MODE)) {
      throw new Error(`Invalid TEST_MODE="${TEST_MODE}". Use "burst", "constant", or "ramp".`);
   }

   if (!['postgrest', 'api'].includes(TARGET_MODE)) {
      throw new Error(`Invalid TARGET_MODE="${TARGET_MODE}". Use "postgrest" or "api".`);
   }

   const missing = ['SUPABASE_URL', 'SUPABASE_ANON_KEY', 'GAME_ID'].filter((k) => !process.env[k]);
   if (missing.length > 0) {
      throw new Error(`Missing required .env variables: ${missing.join(', ')}`);
   }

   if (TARGET_MODE === 'api' && !APP_BASE_URL) {
      throw new Error('Missing APP_BASE_URL when TARGET_MODE="api" (e.g. http://localhost:3000).');
   }

   const credentials = parseGuardCredentials();
   console.log(`Logging in ${credentials.length} guard account(s)...`);
   const guards = await Promise.all(credentials.map(loginGuard));

   // Paginate unchecked-in attendants deterministically (PostgREST defaults to 1,000 rows per response)
   const attendants = [];
   const pageSize = 1000;
   const primaryGuard = guards[0];

   for (let offset = 0; offset < MAX_QRS_TO_FETCH; offset += pageSize) {
      const res = await fetch(
         `${SUPABASE_URL}/rest/v1/lucky_draw_attendants?game_id=eq.${GAME_ID}&is_checked_in=eq.false&select=id,qr_code_payload,ticket_code&order=id.asc`,
         {
            headers: {
               apikey: ANON_KEY,
               Authorization: `Bearer ${primaryGuard.token}`,
               Range: `${offset}-${offset + pageSize - 1}`,
            },
            signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
         },
      );

      if (res.status !== 200 && res.status !== 206) {
         throw new Error(`Failed to fetch test QR codes (${res.status}): ${await res.text()}`);
      }

      const rows = await res.json();
      for (const row of rows) {
         attendants.push({
            id: row.id,
            qr: row.qr_code_payload,
            ticketCode: row.ticket_code,
         });
      }
      if (rows.length < pageSize) break;
   }

   if (attendants.length === 0) {
      throw new Error('Found 0 unchecked-in attendants for GAME_ID. Seed guests or reset is_checked_in = false first.');
   }

   console.log(
      `Loaded ${attendants.length} unique unchecked-in attendants | Target: ${TARGET_MODE.toUpperCase()}` +
         (TARGET_MODE === 'api' ? ` (${APP_BASE_URL}/api/game-lucky-draw/check-in)` : ' (direct PostgREST)'),
   );
   return { guards, attendants };
}

// --- 5. Single Guard Check-In Action ---
let iterationCounter = 0;

async function executeApiGuardAction(target, guard, iter) {
   const apiHeaders = {
      Authorization: `Bearer ${guard.token}`,
      'Content-Type': 'application/json',
   };
   const postgrestHeaders = {
      apikey: ANON_KEY,
      Authorization: `Bearer ${guard.token}`,
      'Content-Type': 'application/json',
   };
   const checkInUrl = `${APP_BASE_URL}/api/game-lucky-draw/check-in`;

   if (Math.random() >= MANUAL_SEARCH_RATIO) {
      // QR_SCAN via real Next.js API route: LOOKUP -> CONFIRM
      const lookup = await timedFetch('qr_lookup', checkInUrl, {
         method: 'POST',
         headers: apiHeaders,
         body: JSON.stringify({
            gameId: GAME_ID,
            method: 'QR_SCAN',
            action: 'LOOKUP',
            qrCodePayload: target.qr,
         }),
      });
      const lookupAttendant = lookup.json?.data?.attendant;
      recordCheck('qr lookup 200', lookup.status === 200 && lookup.json?.error === false);
      recordCheck('qr lookup returned 1 row', Boolean(lookupAttendant?.id));

      const confirm = await timedFetch('qr_checkin', checkInUrl, {
         method: 'POST',
         headers: apiHeaders,
         body: JSON.stringify({
            gameId: GAME_ID,
            method: 'QR_SCAN',
            action: 'CONFIRM',
            qrCodePayload: target.qr,
            attendantId: lookupAttendant?.id || target.id,
         }),
      });
      recordCheck('qr checkin 200', confirm.status === 200 && confirm.json?.error === false);
      recordCheck('qr checkin updated 1 row', confirm.json?.data?.attendant?.is_checked_in === true);
   } else {
      // MANUAL_SEARCH: browser PostgREST search -> Next.js API route CONFIRM
      const term = SEARCH_TERMS[iter % SEARCH_TERMS.length];
      const orderClause = SEARCH_ORDER_FULL_NAME ? '&order=full_name.asc' : '';
      const search = await timedFetch(
         'manual_search',
         `${SUPABASE_URL}/rest/v1/lucky_draw_attendants?game_id=eq.${GAME_ID}&search_text=ilike.*${encodeURIComponent(term)}*&select=${GUARD_SEARCH_COLUMNS}${orderClause}&limit=20`,
         { headers: postgrestHeaders },
      );
      recordCheck('manual search 200', search.status === 200);
      recordCheck('manual search returned array', Array.isArray(search.json));

      const manualConfirm = await timedFetch('qr_checkin', checkInUrl, {
         method: 'POST',
         headers: apiHeaders,
         body: JSON.stringify({
            gameId: GAME_ID,
            method: 'MANUAL_SEARCH',
            action: 'CONFIRM',
            attendantId: target.id,
            searchQuery: term,
         }),
      });
      recordCheck(
         'manual checkin updated 1 row',
         manualConfirm.status === 200 &&
            manualConfirm.json?.error === false &&
            manualConfirm.json?.data?.attendant?.is_checked_in === true,
      );
   }
}

async function executePostgrestGuardAction(target, guard, iter) {
   const baseHeaders = {
      apikey: ANON_KEY,
      Authorization: `Bearer ${guard.token}`,
      'Content-Type': 'application/json',
   };

   if (Math.random() >= MANUAL_SEARCH_RATIO) {
      // QR_SCAN: lookup by qr_code_payload -> check-in PATCH
      const lookup = await timedFetch(
         'qr_lookup',
         `${SUPABASE_URL}/rest/v1/lucky_draw_attendants?qr_code_payload=eq.${encodeURIComponent(target.qr)}&select=id,full_name,ticket_code,is_checked_in`,
         { headers: baseHeaders },
      );
      recordCheck('qr lookup 200', lookup.status === 200);
      recordCheck('qr lookup returned 1 row', Array.isArray(lookup.json) && lookup.json.length === 1);

      const update = await timedFetch(
         'qr_checkin',
         `${SUPABASE_URL}/rest/v1/lucky_draw_attendants?qr_code_payload=eq.${encodeURIComponent(target.qr)}&select=id,is_checked_in`,
         {
            method: 'PATCH',
            headers: { ...baseHeaders, Prefer: 'return=representation' },
            body: JSON.stringify({
               is_checked_in: true,
               checked_in_at: new Date().toISOString(),
               checked_in_by: guard.guardId,
               check_in_method: 'QR_SCAN',
            }),
         },
      );
      recordCheck('qr checkin 200', update.status === 200);
      recordCheck(
         'qr checkin updated 1 row',
         Array.isArray(update.json) && update.json.length === 1 && update.json[0].is_checked_in === true,
      );
   } else {
      // MANUAL_SEARCH: GIN trigram ILIKE search -> check-in PATCH
      const term = SEARCH_TERMS[iter % SEARCH_TERMS.length];
      const orderClause = SEARCH_ORDER_FULL_NAME ? '&order=full_name.asc' : '';
      const search = await timedFetch(
         'manual_search',
         `${SUPABASE_URL}/rest/v1/lucky_draw_attendants?game_id=eq.${GAME_ID}&search_text=ilike.*${encodeURIComponent(term)}*&select=id,full_name,ticket_code,is_checked_in${orderClause}&limit=20`,
         { headers: baseHeaders },
      );
      recordCheck('manual search 200', search.status === 200);
      recordCheck('manual search returned array', Array.isArray(search.json));

      const manualUpdate = await timedFetch(
         'qr_checkin',
         `${SUPABASE_URL}/rest/v1/lucky_draw_attendants?qr_code_payload=eq.${encodeURIComponent(target.qr)}&select=id,is_checked_in`,
         {
            method: 'PATCH',
            headers: { ...baseHeaders, Prefer: 'return=representation' },
            body: JSON.stringify({
               is_checked_in: true,
               checked_in_at: new Date().toISOString(),
               checked_in_by: guard.guardId,
               check_in_method: 'MANUAL_SEARCH',
            }),
         },
      );
      recordCheck(
         'manual checkin updated 1 row',
         manualUpdate.status === 200 && Array.isArray(manualUpdate.json) && manualUpdate.json.length === 1,
      );
   }
}

async function executeGuardAction(data, vuIndex) {
   const iter = iterationCounter++;
   metrics.totalIterations += 1;
   if (iter >= data.attendants.length) {
      metrics.qrWrappedCount += 1;
   }

   const target = data.attendants[iter % data.attendants.length];
   const guard = data.guards[vuIndex % data.guards.length];

   if (TARGET_MODE === 'api') {
      await executeApiGuardAction(target, guard, iter);
      return;
   }

   await executePostgrestGuardAction(target, guard, iter);
}

// --- 6. Execution Modes ---
async function runBurstMode(data, globalSignal) {
   console.log(
      `Mode: BURST | ${BURST_WAVES} wave(s) x ${CONCURRENCY} guards | ` +
         `Stagger: ${STAGGER_MS}ms (+0-${JITTER_MS}ms jitter) | ` +
         `Manual search: ${(MANUAL_SEARCH_RATIO * 100).toFixed(0)}% | Pause: ${BURST_PAUSE_MS}ms`,
   );

   for (let wave = 1; wave <= BURST_WAVES; wave++) {
      if (globalSignal.aborted) break;

      const failsBefore = metrics.failedRequests;
      const waveStart = performance.now();

      await Promise.all(
         Array.from({ length: CONCURRENCY }, async (_, vuIndex) => {
            const delayMs = vuIndex * STAGGER_MS + Math.random() * JITTER_MS;
            await sleep(delayMs, globalSignal);
            if (globalSignal.aborted) return;
            await executeGuardAction(data, vuIndex);
         }),
      );

      const waveMs = +(performance.now() - waveStart).toFixed(1);
      const waveFails = metrics.failedRequests - failsBefore;
      metrics.waveResults.push({
         wave,
         guards: CONCURRENCY,
         durationMs: waveMs,
         failedRequests: waveFails,
      });

      console.log(
         `[Wave ${wave}/${BURST_WAVES}] ${CONCURRENCY} guards finished in ${waveMs}ms | ` +
            `Wave fails: ${waveFails} | Peak in-flight: ${metrics.peakInFlight} | ` +
            `checkin p95: ${statsFor(metrics.byTag.qr_checkin).p95}ms`,
      );

      if (wave < BURST_WAVES && !globalSignal.aborted) {
         await sleep(BURST_PAUSE_MS, globalSignal);
      }
   }
}

async function runVirtualGuardLoop(data, vuIndex, signal, initialDelayMs = 0) {
   if (initialDelayMs > 0) {
      await sleep(initialDelayMs, signal);
   }
   while (!signal.aborted) {
      await executeGuardAction(data, vuIndex);
      // Jittered 3-7s wait (~5s average per guard)
      await sleep(3000 + Math.random() * 4000, signal);
   }
}

async function runContinuousMode(data, globalSignal) {
   const totalSec = TEST_MODE === 'constant' ? DURATION_SEC : RAMP_STAGES.reduce((sum, s) => sum + s.durationSec, 0);

   console.log(
      TEST_MODE === 'constant'
         ? `Mode: CONSTANT | ${CONCURRENCY} parallel guards for ${totalSec}s | Stagger: ${STAGGER_MS}ms (+0-${JITTER_MS}ms jitter) | Manual search: ${(MANUAL_SEARCH_RATIO * 100).toFixed(0)}%`
         : `Mode: RAMP | 0 -> 10 -> 30 -> 60 -> 0 guards over ${totalSec}s | Manual search: ${(MANUAL_SEARCH_RATIO * 100).toFixed(0)}%`,
   );

   const startedAt = Date.now();
   const activeVUs = [];
   const allPromises = [];
   let nextVuIndex = 0;

   const stopAllVUs = () => {
      while (activeVUs.length > 0) {
         activeVUs.pop().controller.abort();
      }
   };
   globalSignal.addEventListener('abort', stopAllVUs, { once: true });

   let lastLogSec = -5;
   while (!globalSignal.aborted) {
      const elapsedSec = (Date.now() - startedAt) / 1000;
      if (elapsedSec >= totalSec) {
         stopAllVUs();
         break;
      }

      const target = TEST_MODE === 'constant' ? CONCURRENCY : getRampTargetVUs(elapsedSec);
      let spawnIndex = 0;
      while (activeVUs.length < target) {
         const vu = { controller: new AbortController() };
         activeVUs.push(vu);
         const initialDelayMs =
            TEST_MODE === 'constant' ? spawnIndex * STAGGER_MS + Math.random() * JITTER_MS : Math.random() * JITTER_MS;
         spawnIndex += 1;
         allPromises.push(runVirtualGuardLoop(data, nextVuIndex++, vu.controller.signal, initialDelayMs));
      }
      while (activeVUs.length > target) {
         activeVUs.pop().controller.abort();
      }

      if (elapsedSec - lastLogSec >= 5) {
         lastLogSec = elapsedSec;
         const rps = (metrics.totalRequests / Math.max(1, elapsedSec)).toFixed(1);
         const checkinP95 = statsFor(metrics.byTag.qr_checkin).p95;
         const searchP95 = statsFor(metrics.byTag.manual_search).p95;
         console.log(
            `[${String(Math.floor(elapsedSec)).padStart(3, ' ')}s / ${totalSec}s] ` +
               `VUs: ${String(activeVUs.length).padStart(2, ' ')} | ` +
               `InFlight: ${String(metrics.inFlight).padStart(2, ' ')} (peak ${metrics.peakInFlight}) | ` +
               `Reqs: ${metrics.totalRequests} (${rps}/s) | ` +
               `Fails: ${metrics.failedRequests} | ` +
               `checkin p95: ${checkinP95}ms | search p95: ${searchP95}ms`,
         );
      }

      await sleep(1000, globalSignal);
   }

   await Promise.allSettled(allPromises);
}

// --- 7. Main & Report ---
async function main() {
   const data = await setup();
   const startedAt = Date.now();
   const globalController = new AbortController();
   let stoppedEarly = false;

   process.on('SIGINT', () => {
      if (stoppedEarly) process.exit(1);
      stoppedEarly = true;
      console.log('\nStopping early (Ctrl+C)... waiting for in-flight requests to finish.');
      globalController.abort();
   });

   if (TEST_MODE === 'burst') {
      await runBurstMode(data, globalController.signal);
   } else {
      await runContinuousMode(data, globalController.signal);
   }

   const totalSec = +((Date.now() - startedAt) / 1000).toFixed(1);
   const failRate = metrics.totalRequests ? metrics.failedRequests / metrics.totalRequests : 0;
   let totalCheckPass = 0;
   let totalCheckFail = 0;
   for (const c of Object.values(metrics.checks)) {
      totalCheckPass += c.pass;
      totalCheckFail += c.fail;
   }
   const checkRate = totalCheckPass + totalCheckFail > 0 ? totalCheckPass / (totalCheckPass + totalCheckFail) : 0;

   const summary = {
      timestamp: new Date().toISOString(),
      targetMode: TARGET_MODE,
      appBaseUrl: TARGET_MODE === 'api' ? APP_BASE_URL : undefined,
      mode: TEST_MODE,
      config: {
         concurrency: CONCURRENCY,
         staggerMs: STAGGER_MS,
         jitterMs: JITTER_MS,
         burstWaves: TEST_MODE === 'burst' ? BURST_WAVES : undefined,
         burstPauseMs: TEST_MODE === 'burst' ? BURST_PAUSE_MS : undefined,
         durationSec: TEST_MODE === 'constant' ? DURATION_SEC : undefined,
         manualSearchRatio: MANUAL_SEARCH_RATIO,
         searchOrderFullName: SEARCH_ORDER_FULL_NAME,
         requestTimeoutMs: REQUEST_TIMEOUT_MS,
         guardAccounts: data.guards.length,
         loadedUniqueQrs: data.attendants.length,
      },
      stoppedEarly,
      durationSec: totalSec,
      totalRequests: metrics.totalRequests,
      requestsPerSec: +(metrics.totalRequests / Math.max(1, totalSec)).toFixed(2),
      peakInFlight: metrics.peakInFlight,
      qrWrappedCount: metrics.qrWrappedCount,
      httpFailRatePct: +(failRate * 100).toFixed(2),
      checkPassRatePct: +(checkRate * 100).toFixed(2),
      latenciesMs: {
         qr_lookup: statsFor(metrics.byTag.qr_lookup),
         qr_checkin: statsFor(metrics.byTag.qr_checkin),
         manual_search: statsFor(metrics.byTag.manual_search),
      },
      waveResults: metrics.waveResults.length > 0 ? metrics.waveResults : undefined,
      checks: metrics.checks,
      errorsSample: metrics.errorsSample,
   };

   console.log('\n================ LOAD TEST SUMMARY ================');
   console.log(
      `Target:          ${summary.targetMode.toUpperCase()}` +
         (TARGET_MODE === 'api' ? ` (${APP_BASE_URL})` : ' (Direct PostgREST)'),
   );
   console.log(`Mode:            ${summary.mode.toUpperCase()} (${data.guards.length} guard login(s))`);
   console.log(`Duration:        ${summary.durationSec}s${stoppedEarly ? ' (stopped early)' : ''}`);
   console.log(`Total Requests:  ${summary.totalRequests} (${summary.requestsPerSec} req/s)`);
   console.log(`Peak In-Flight:  ${summary.peakInFlight} concurrent HTTP requests`);
   console.log(`HTTP Fail Rate:  ${summary.httpFailRatePct}% ` + `${failRate < 0.01 ? '[PASS < 1%]' : '[FAIL >= 1%]'}`);
   console.log(
      `Checks Passed:   ${summary.checkPassRatePct}% ` + `${checkRate > 0.99 ? '[PASS > 99%]' : '[FAIL <= 99%]'}`,
   );

   if (metrics.qrWrappedCount > 0) {
      console.log(
         `WARNING:         Ran out of unique QR codes (${metrics.qrWrappedCount} re-used scans). ` +
            'Seed more guests for accurate index-write measurements.',
      );
   }

   console.log('\nLatency by Operation (ms):');
   console.table(
      Object.fromEntries(
         Object.entries(summary.latenciesMs).map(([tag, s]) => [
            tag,
            {
               count: s.count,
               avg: s.avg,
               p50: s.p50,
               p95: s.p95,
               p99: s.p99,
               max: s.max,
               threshold: `< ${THRESHOLDS_P95_MS[tag]}ms`,
               status: s.count === 0 ? 'N/A' : s.p95 < THRESHOLDS_P95_MS[tag] ? 'PASS' : 'FAIL',
            },
         ]),
      ),
   );

   if (metrics.waveResults.length > 0) {
      console.log('Simultaneous Wave Breakdown:');
      console.table(metrics.waveResults);
   }

   console.log('Check Breakdown:');
   console.table(metrics.checks);

   if (metrics.errorsSample.length > 0) {
      console.log('Sample Errors:');
      for (const e of metrics.errorsSample) console.log(' -', e);
   }

   if (REPORT_FILE) {
      fs.writeFileSync(REPORT_FILE, JSON.stringify(summary, null, 2), 'utf8');
      console.log(`Saved JSON report to ${REPORT_FILE}`);
   }
}

main().catch((err) => {
   console.error('Test aborted:', err.message);
   process.exit(1);
});
