# Event Tools (`projects/events`) — Project Status & IDE Continuation Handoff

> [!IMPORTANT]
> Feed this document (alongside `projects/events/.agents/rules/coding-convention.md` and `projects/events/.agents/rules/project-insight.md`) to any IDE AI session to resume work immediately with full context and zero repository re-scanning.

---

## 1. Non-Negotiable Engineering Conventions Summary

1. **Formatting & Spacing:** **3 spaces** (`tabWidth: 3`, spaces only — 4 spaces inside `.sql` blocks), `printWidth: 120`, single quotes (`'...'`) in TS/JS/CSS, double quotes (`"..."`) in JSX attributes, semicolons required, trailing commas `"all"`, `singleAttributePerLine: true`.
2. **Zero Raw Tailwind in JSX:** `index.tsx` MUST NEVER contain raw Tailwind utility strings (`className="flex ..."` is forbidden). All styles live in co-located `use-style.ts` (`tv` / `cx` from `tailwind-variants`) using `@theme` tokens in `src/styles/theme.css` (`neutral-*`, `primary-*`, `secondary-*`, `success-*`, `warning-*`, `error-*`, `info-*`, `question-*`, `utility-*`, `text-8`..`text-72`, `p-primary`, `p-secondary`, `rounded-primary`, `rounded-secondary`). Use `style.module.css` strictly for 2D CSS Grid templates or proportional `cqw` stage layouts.
3. **Co-Located Module Anatomy:** Separate `index.tsx` (presentation only, accepts `(properties)` — never `props`), `use-logic.ts` (returns `{ state, param, func }` plus top-level refs when needed), `use-style.ts`, `constants.ts` (Zod v4 schemas & static configs), and `type.ts`.
4. **React 19 / Next.js 16 Compiler Rules:**
   - Use `useWatch({ control })` from `'react-hook-form'` instead of `watch()`.
   - Return React refs as top-level properties from `useLogic` (e.g., `{ stageRef, state, param, func }`), never nested inside a `refs` object read during render (`react-hooks/refs`).
   - Avoid calling `setState(...)` synchronously inside `useEffect` (`react-hooks/set-state-in-effect`).
5. **5-Group Import Order:** (1) `'use client';` / `'use server';`, (2) external packages, (3) `@admin-web/*` internal aliases (never `../`), (4) `./*` sibling value imports, (5) `import type * as Types from './type';` ALWAYS LAST.
6. **Services & Error Handling (`trycatchAsync`):** Wrap async service bodies in `trycatchAsync` from `@admin-web/utilities/trycatch`, throwing `new Error('services.<domain>.<snake_key>')` mapped in `src/locale/vi/index.ts`. Always enforce `SUPER_ADMIN` / `ADMIN` + `companyId` tenant ownership in services in addition to PostgreSQL RLS.
7. **Zero Hardcoded UI Copy:** All Vietnamese UI copy lives in `admin-web/src/locale/vi/index.ts` consumed via `useTranslate({ prefix })`.

---

## 2. Ecosystem & Database Baseline (`database-benchmark/`)

- **Sub-projects in `projects/events/`:**
   - `admin-web/` — Next.js `16.4` (App Router) + React `19.3` + Tailwind CSS `4.3` + Supabase (`@supabase/ssr`, `@supabase/supabase-js`) + Zustand `5` + Zod `4.6` + Resend / AWS SES + Supabase Storage / AWS S3.
   - `database-benchmark/` — Authoritative PostgreSQL/Supabase `.sql` schema migrations (`0_wipe-data.sql` through `11_update-lucky-draw-attendants.sql`), Faker CSV seed generators, and `benchmark-db.ts`.
- **RBAC Roles (`account_role`):**
   - `SUPER_ADMIN` (`/super-admin` & `/admin/[companyId]`, full global access + `is_dev_only` games)
   - `ADMIN` (`/admin/[companyId]`, strictly isolated to own `company_id`)
   - `FIELD_STAFF` (`/operator` & `/operator/[gameId]`, live game stage & draw controls for assigned `game_accounts`)
   - `GUARD` (`/guard`, QR scan & manual attendant check-in + inline representative editing for assigned `game_accounts`)
   - `anon` (Public self-service VIP accommodation confirmation/edit at `/vip-accommodation?token=...` guarded by signed HMAC token + RLS `x-attendant-id` header & column-restricting trigger)

> [!WARNING]
> **Live Supabase DB Constraint Check (Salutation Update):**
> Migration `database-benchmark/src/migrations/8_lucky-draw-attendants.sql` was updated to allow `'Anh'`, `'Chị'`, `'Ông'`, `'Bà'`, `'Cô'`, `'Chú'`, `'Ngài'` on `salutation` and `representative_salutation`. If your live Supabase database still has the older 4-value `CHECK` constraints, run:
> ```sql
> ALTER TABLE public.lucky_draw_attendants
>    DROP CONSTRAINT IF EXISTS lucky_draw_attendants_salutation_check,
>    DROP CONSTRAINT IF EXISTS lucky_draw_attendants_representative_salutation_check,
>    ADD CONSTRAINT lucky_draw_attendants_salutation_check
>       CHECK (salutation IS NULL OR salutation IN ('Anh', 'Chị', 'Ông', 'Bà', 'Cô', 'Chú', 'Ngài')),
>    ADD CONSTRAINT lucky_draw_attendants_representative_salutation_check
>       CHECK (representative_salutation IS NULL OR representative_salutation IN ('Anh', 'Chị', 'Ông', 'Bà', 'Cô', 'Chú', 'Ngài'));
> ```

---

## 3. Recent Features Completed (Conversation `a00b4ea5-0da2-4b14-a2f2-e5ff5d0a910e`)

### 3.1 Expanded Salutations (`Cô`, `Chú`, `Ngài`) — *Committed*
- Added `'Cô'`, `'Chú'`, `'Ngài'` to `AdminWeb.Features.GameLuckyDraw.Attendant.Salutation` (`admin-web/src/types/index.d.ts`), `SALUTATION_OPTIONS` (`services/game-lucky-draw/attendant-import-csv/constants.ts`), Zod schemas in `attendant-form/constants.ts` and `vip-accommodation/constants.ts`, `locale/vi/index.ts`, and `database-benchmark/src/migrations/8_lucky-draw-attendants.sql`.

### 3.2 Lucky Draw `theme-04` (`1280 × 768` Stage) — *Committed*
- Cloned `theme-03` into `admin-web/src/features/game-lucky-draw/game-interface/theme-04/` using `/assets/images/lucky-draw-theme-04-background.jpeg` and `aspect-ratio: 1280 / 768` (`style.module.css`), wired `'theme-04'` into `ThemeName`, `event/game-form`, `game-lucky-draw/game-interface/index.tsx`, and `locale/vi/index.ts`.

### 3.3 Operator Arrow-Key Prize Cycling — *Committed (`23569f4`)*
- Added `cyclePrize(direction: 'next' | 'prev')` to `admin-web/src/stores/lucky-draw/` with wrap-around (`last -> first` and `first -> last`) and spin/load guards.
- Wired plain keyboard arrow keys (`ArrowRight` / `ArrowDown` = next prize, `ArrowLeft` / `ArrowUp` = previous prize, ignoring inputs/selects/modifiers/key-repeat) across `theme-02`, `theme-03`, and `theme-04` so operators can switch prizes while the floating `GameSettings` HUD is hidden (`Shift/Ctrl + H`).

### 3.4 Attendants Datatable Company Column & Search — *Committed (`f3961ea`)*
- Added `company_name` (`Công ty`) column right after `full_name` in `features/game-lucky-draw/attendants-datatable/index.tsx` and added `company_name.ilike` to `services/game-lucky-draw/attendant-search/index.ts`.

### 3.5 CSV Import Enhancements (`is_draw_eligible` + Check-In Fields) & Dedicated CSV Update Tool (`Cập nhật CSV`) — *Staged / Ready to Commit*
- **Shared CSV Parsers (`services/game-lucky-draw/attendant-import-csv/constants.ts`):**
   - Full `snake_case` + Vietnamese header alias mapping (compatible with exported `"Xuất DS khách (CSV)"` files, automatically ignoring read-only export columns like `Trạng thái email`, `Đã trúng giải`, `Thời gian tạo` so they don't pollute `custom_metadata`).
   - Added `is_draw_eligible` ("Quyền quay thưởng") and optional check-in columns (`is_checked_in`, `check_in_method`, `checked_in_at` supporting ISO 8601, `YYYY-MM-DD HH:mm:ss`, `DD/MM/YYYY HH:mm:ss`, and `HH:mm:ss DD/MM/YYYY` in `Asia/Ho_Chi_Minh`).
- **Dedicated Non-Destructive CSV Update Tool:**
   - Service: `admin-web/src/services/game-lucky-draw/attendant-update-csv/` (`useServicesGameLuckyDrawAttendantUpdateCsv`). Requires only `ticket_code` (`Mã vé`) + at least 1 updatable column; matches existing attendants only (skips & reports `ticket_not_found` instead of creating new rows); applies **only non-empty cells** while leaving blank cells and omitted columns untouched in DB.
   - UI Modal: `admin-web/src/features/game-lucky-draw/attendant-update-csv/` (`AttendantUpdateCsv`) wired to the **"Cập nhật CSV"** button in `AttendantsDatatable`.

### 3.6 Visual Invitation Template Editor (`Thiết kế thiệp mời`) + Storage Adapter (`Supabase` | `S3`) — *Staged / Ready to Commit*
- **Dual-Provider Storage Adapter (`admin-web/src/adapters/storage/`):**
   - `index.ts` (`getStorageService`, `getStorageConfigSummary`), `supabase.ts` (uses `getAdminClient().storage` and auto-creates private bucket `SUPABASE_STORAGE_BUCKET` — default `'event-assets'` — on first use), `s3.ts` (`@aws-sdk/client-s3` + `@aws-sdk/s3-request-presigner`), `constants.ts`, `type.ts`.
   - Controlled via `STORAGE_PROVIDER=supabase` (default) or `STORAGE_PROVIDER=s3` (documented in `admin-web/.env.example`).
- **Invitation Template Backend & Same-Origin Asset Routes (Zero SQL Migration Needed):**
   - Stores template JSON documents, manifest, thumbnails, and uploaded print images directly in the active storage adapter under `companies/<companyId>/invitation-templates/`.
   - Services: `admin-web/src/services/invitation-template/{verify-company-access,list,read,save,delete}/`.
   - API Routes:
      - `POST /api/invitation-templates/upload` (`multipart/form-data` up to 25 MB for print-res PNG/JPG/WEBP/SVG).
      - `GET /api/invitation-templates/asset` (RBAC-checked same-origin binary stream so HTML5 `<canvas>` export is never CORS-tainted).
- **Interactive Visual Editor (`admin-web/src/features/invitation/template-editor/`):**
   - Opened via **"Thiết kế thiệp mời"** button in both `EventGameSelector` (`features/event/game-selector/index.tsx`) and `GameLuckyDrawOverview` (`features/game-lucky-draw/overview/index.tsx`).
   - Supports 300 DPI print presets (`A5`, `A4`, `16:9`, `1:1`, custom px, or 1-click **Khớp cỡ ảnh**), drag-and-drop image files onto canvas, movable/resizable image & multi-line text layers, center-snap alignment guides, keyboard arrow pixel nudging, layer order/lock/visibility controls, 1-click Event Name/Location/Time chips, saved template library with thumbnails, high-res lossless **Tải ảnh PNG**, and **In ngay** direct print dialog.

---

## 4. Current Git Working Tree & Verification Status

### 4.1 Uncommitted Changes Currently in Working Tree (`projects/events/admin-web`)
All items from **§3.5** and **§3.6** (plus Next.js 16 auto-generated `admin-web/AGENTS.md` and `pnpm-lock.yaml`) are currently staged/modified in git and verified:
- `npx tsc --noEmit` -> **0 errors**
- `npx eslint` on all new & modified modules -> **0 errors, 0 warnings**
- *(Note: Full-repo `npm run lint` has 1 pre-existing unrelated error in `src/features/game-duck-race/game-interface/index.tsx:242` `react-hooks/set-state-in-effect` and 3 unused-var warnings in `slot-reel-01` / `game-settings` that predate this session.)*

### 4.2 Environment Variables Checklist (`admin-web/.env`)
- **Default (`Supabase Storage`):** Works out of the box using existing `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY`. Optional:
  ```env
  STORAGE_PROVIDER=supabase
  SUPABASE_STORAGE_BUCKET=event-assets
  ```
- **Optional (`AWS S3`):**
  ```env
  STORAGE_PROVIDER=s3
  AWS_REGION=ap-southeast-1
  AWS_S3_BUCKET=your-s3-bucket
  AWS_ACCESS_KEY_ID=your-aws-access-key-id
  AWS_SECRET_ACCESS_KEY=your-aws-secret-access-key
  ```
