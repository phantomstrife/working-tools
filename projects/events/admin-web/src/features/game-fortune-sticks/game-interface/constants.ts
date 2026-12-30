import confetti from 'canvas-confetti';

import type * as Types from './type';

/** Maximum number of sticks rendered visually in the box when participant count is very large */
export const MAX_VISUAL_STICKS = 48;

/** Maximum number of flying stick silhouettes animated simultaneously during burst transition */
export const MAX_FLYING_STICKS = 16;

/** Maximum tickets displayed on a single LED screen page without shrinking font legibility */
export const TICKETS_PER_PAGE = 12;

/** Default preview participant count */
export const DEFAULT_PREVIEW_POOL_SIZE = 32;

/** Duration of one gentle 3D forward-lean & pull-back rock cycle (ms) */
export const SHAKE_CYCLE_MS = 640;

/** Automatic 3D Kau Cim shaking duration: 5 calm forward-and-back cycles (5 * 640ms = 3200ms) */
export const AUTO_SHAKE_DURATION_MS = 3200;

/** Duration of the simultaneous upward stick fly-out burst before ticket overlay locks in (ms) */
export const FLY_OUT_DURATION_MS = 720;

export const BOX_SHAPE_OPTIONS: ReadonlyArray<Types.Box_Shape_Id> = [
   'traditional_cylinder',
   'hexagonal_pavilion',
   'imperial_urn',
   'custom_model_3d',
   'custom_image',
];

export const BOX_SHAPE_GEOMETRY: Record<Types.Box_Shape_Id, Types.Box_Geometry> = {
   traditional_cylinder: {
      mouthWidthPercent: 68,
      mouthTopPercent: 12,
      stickSinkPercent: 38,
      aspectRatio: '1 / 1.24',
   },
   hexagonal_pavilion: {
      mouthWidthPercent: 70,
      mouthTopPercent: 12,
      stickSinkPercent: 38,
      aspectRatio: '1 / 1.22',
   },
   imperial_urn: {
      mouthWidthPercent: 56,
      mouthTopPercent: 11,
      stickSinkPercent: 35,
      aspectRatio: '1 / 1.14',
   },
   custom_model_3d: {
      mouthWidthPercent: 64,
      mouthTopPercent: 12,
      stickSinkPercent: 36,
      aspectRatio: '1 / 1.2',
   },
   custom_image: {
      mouthWidthPercent: 66,
      mouthTopPercent: 14,
      stickSinkPercent: 36,
      aspectRatio: '1 / 1.2',
   },
};

export const DEFAULT_VISUAL_CONFIG: Types.Visual_Config = {
   backgroundImageUrl: null,
   stickImageUrl: null,
   stickImageFit: 'cover',
   applyStickImageToTicket: true,
   boxShape: 'traditional_cylinder',
   boxModel3dUrl: null,
   boxFrontImageUrl: null,
   boxBackImageUrl: null,
   boxEmblemImageUrl: null,
   boxTitleText: 'ĐẠI CÁT',
   boxGeometryOverride: null,
};

/**
 * Pure deterministic [0, 1) hash function so stick angles & offsets stay 100% pure across React 19 renders.
 */
const hashUnit = (seed: number): number => {
   let x = Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b);
   x ^= x >>> 13;
   x = Math.imul(x, 0xc2b2ae35);
   x ^= x >>> 16;
   return (x >>> 0) / 4294967296;
};

export const resolveBoxGeometry = (visual: Types.Visual_Config): Types.Box_Geometry => {
   const base = BOX_SHAPE_GEOMETRY[visual.boxShape] ?? BOX_SHAPE_GEOMETRY.traditional_cylinder;
   const override = visual.boxGeometryOverride;

   if (!override) {
      return base;
   }

   return {
      mouthWidthPercent:
         typeof override.mouthWidthPercent === 'number'
            ? Math.min(94, Math.max(30, override.mouthWidthPercent))
            : base.mouthWidthPercent,
      mouthTopPercent:
         typeof override.mouthTopPercent === 'number'
            ? Math.min(45, Math.max(2, override.mouthTopPercent))
            : base.mouthTopPercent,
      stickSinkPercent:
         typeof override.stickSinkPercent === 'number'
            ? Math.min(60, Math.max(15, override.stickSinkPercent))
            : base.stickSinkPercent,
      aspectRatio: override.aspectRatio || base.aspectRatio,
   };
};

/**
 * Builds up to MAX_VISUAL_STICKS deterministic fortune stick slots inside the box mouth.
 * When eligibleCount <= MAX_VISUAL_STICKS, renders exact 1:1 count; otherwise renders a full 48-stick bundle.
 */
export const buildStickSlots = (
   visualCount: number,
   requestedRiseCount: number,
   isRisingPhase: boolean,
): Types.Stick_Slot[] => {
   if (visualCount <= 0) {
      return [];
   }

   const clampedVisual = Math.min(MAX_VISUAL_STICKS, Math.max(0, visualCount));
   const risingTarget = isRisingPhase ? Math.min(clampedVisual, Math.max(1, requestedRiseCount)) : 0;

   // Pick evenly spaced stick indices across the bundle so rising sticks emerge balanced across the mouth
   const risingSet = new Set<number>();
   if (risingTarget > 0) {
      for (let r = 0; r < risingTarget; r += 1) {
         const idx = Math.min(
            clampedVisual - 1,
            Math.floor(((r + 0.5) * clampedVisual) / risingTarget),
         );
         risingSet.add(idx);
      }

      let fallbackIdx = Math.floor(clampedVisual / 2);
      while (risingSet.size < risingTarget && risingSet.size < clampedVisual) {
         risingSet.add(fallbackIdx % clampedVisual);
         fallbackIdx += 1;
      }
   }

   const depthLayers: ReadonlyArray<'back' | 'mid' | 'front'> = ['back', 'mid', 'front'];
   const tones: ReadonlyArray<'crimson' | 'bamboo' | 'imperial'> = ['crimson', 'bamboo', 'imperial'];
   let riseOrderCounter = 0;

   const slots: Types.Stick_Slot[] = Array.from({ length: clampedVisual }, (_, i) => {
      const ratio = clampedVisual === 1 ? 0.5 : i / (clampedVisual - 1);
      const centered = ratio - 0.5; // -0.5 .. +0.5
      const jitter = (hashUnit(i * 31 + 7) - 0.5) * (clampedVisual <= 6 ? 6 : 4.5);
      const spreadSpan = clampedVisual === 1 ? 0 : Math.min(82, 26 + clampedVisual * 1.45);
      const offsetXPercent = centered * spreadSpan + jitter;

      const naturalFanTilt = centered * (clampedVisual <= 4 ? 14 : 26);
      const tiltJitter = (hashUnit(i * 17 + 19) - 0.5) * 6.5;
      const tiltDeg = naturalFanTilt + tiltJitter;

      const depthLayer = depthLayers[i % 3];
      const baseHeight = depthLayer === 'back' ? 93 : depthLayer === 'mid' ? 89 : 85;
      const heightPercent = baseHeight + hashUnit(i * 43 + 3) * 7;

      const isRisingWinner = risingSet.has(i);
      const riseDelayMs = isRisingWinner ? (riseOrderCounter % 4) * 14 : 0;
      if (isRisingWinner) {
         riseOrderCounter += 1;
      }

      return {
         slotIndex: i,
         depthLayer,
         offsetXPercent,
         tiltDeg,
         heightPercent,
         clatterDelayMs: Math.round(hashUnit(i * 59 + 11) * 36),
         toneVariant: tones[(i + Math.floor(hashUnit(i + 5) * 3)) % 3],
         isRisingWinner,
         riseDelayMs,
      };
   });

   // Sort painter's order: back -> mid -> front so front sticks overlap back sticks naturally
   const layerRank = { back: 0, mid: 1, front: 2 };
   return slots.sort((a, b) => layerRank[a.depthLayer] - layerRank[b.depthLayer]);
};

/**
 * Computes simultaneous upward & outward fan trajectories for sticks flying out of the box mouth.
 */
export const buildFlyingStickVectors = (winners: Types.Winner_Record[]): Types.Flying_Stick_Vector[] => {
   const visualBurstCount = Math.min(MAX_FLYING_STICKS, winners.length);
   if (visualBurstCount <= 0) {
      return [];
   }

   return Array.from({ length: visualBurstCount }, (_, idx) => {
      const ratio = visualBurstCount === 1 ? 0.5 : idx / (visualBurstCount - 1);
      const centered = ratio - 0.5; // -0.5 .. +0.5
      const arcAngleRad = centered * 1.32; // ~ -38deg .. +38deg radial fan

      const radiusX = visualBurstCount === 1 ? 0 : Math.sin(arcAngleRad) * Math.min(36, 14 + visualBurstCount * 1.9);
      const radiusY = -28 - Math.cos(arcAngleRad) * 14 - (idx % 2) * 3;
      const rotateDeg = centered * 48;

      return {
         index: idx,
         targetXvw: Number(radiusX.toFixed(2)),
         targetYvh: Number(radiusY.toFixed(2)),
         rotateDeg: Number(rotateDeg.toFixed(1)),
         delayMs: idx * 22,
         ticketCode: winners[idx]?.ticketCode ?? '',
      };
   });
};

/**
 * Unbiased crypto-grade random draw of N participants from eligible pool.
 */
export const pickRandomParticipants = (pool: Types.Participant[], count: number): Types.Participant[] => {
   const target = Math.min(pool.length, Math.max(0, count));
   if (target <= 0) {
      return [];
   }

   const copy = [...pool];
   const randomBuffer = new Uint32Array(target);
   if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
      window.crypto.getRandomValues(randomBuffer);
   } else {
      for (let i = 0; i < target; i += 1) {
         randomBuffer[i] = Math.floor(Math.random() * 0xffffffff);
      }
   }

   for (let i = 0; i < target; i += 1) {
      const remaining = copy.length - i;
      const pickIdx = i + (randomBuffer[i] % remaining);
      const temp = copy[i];
      copy[i] = copy[pickIdx];
      copy[pickIdx] = temp;
   }

   return copy.slice(0, target);
};

/**
 * Dual-origin fireworks matching game-lucky-draw/game-interface celebration.
 */
export const triggerFortuneFireworks = (): void => {
   const duration = 3500;
   const animationEnd = Date.now() + duration;
   const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 9999 };

   const interval = window.setInterval(() => {
      const timeLeft = animationEnd - Date.now();
      if (timeLeft <= 0) {
         window.clearInterval(interval);
         return;
      }

      const particleCount = 50 * (timeLeft / duration);

      void confetti({
         ...defaults,
         particleCount,
         origin: { x: 0.2, y: 0.5 },
         colors: ['#fbbf24', '#f59e0b', '#ffffff', '#ef4444'],
      });
      void confetti({
         ...defaults,
         particleCount,
         origin: { x: 0.8, y: 0.5 },
         colors: ['#fbbf24', '#ef4444', '#ffffff', '#10b981'],
      });
   }, 250);
};

export const resolveEffectiveAttendeeName = (person: {
   salutation?: string | null;
   name?: string | null;
   representative?: string | null;
   representativeSalutation?: string | null;
}): string => {
   const representative = person.representative?.trim();

   if (representative) {
      return [person.representativeSalutation?.trim(), representative].filter(Boolean).join(' ');
   }

   return [person.salutation?.trim(), person.name?.trim()].filter(Boolean).join(' ');
};

export const resolveEffectiveAttendeePhone = (person: {
   phone?: string | null;
   representativePhone?: string | null;
}): string => {
   return person.representativePhone?.trim() || person.phone?.trim() || '';
};

export const resolveTicketDensity = (batchCount: number): Types.Ticket_Density => {
   if (batchCount <= 1) {
      return 'hero';
   }

   if (batchCount <= 4) {
      return 'comfortable';
   }

   return 'compact';
};

export const resolveGridLayoutVariant = (visibleCount: number): Types.Grid_Layout_Variant => {
   if (visibleCount <= 1) {
      return 'cols_1';
   }

   if (visibleCount === 2 || visibleCount === 4) {
      return 'cols_2';
   }

   if (visibleCount === 3 || visibleCount === 5 || visibleCount === 6) {
      return 'cols_3';
   }

   if (visibleCount === 9 || visibleCount === 10) {
      return 'cols_5';
   }

   return 'cols_4';
};

const SAMPLE_VIETNAMESE_NAMES = [
   { salutation: 'Anh', name: 'Nguyễn Minh Hoàng' },
   { salutation: 'Chị', name: 'Trần Ngọc Bảo Châu' },
   { salutation: 'Anh', name: 'Lê Quốc Khánh' },
   { salutation: 'Chị', name: 'Phạm Thu Hà' },
   { salutation: 'Ông', name: 'Võ Đức Thành' },
   { salutation: 'Bà', name: 'Đặng Phương Thảo' },
   { salutation: 'Anh', name: 'Hoàng Gia Bảo' },
   { salutation: 'Chị', name: 'Bùi Thanh Trúc' },
   { salutation: 'Anh', name: 'Đỗ Tuấn Kiệt' },
   { salutation: 'Chị', name: 'Ngô Khánh Linh' },
   { salutation: 'Anh', name: 'Phan Trọng Nghĩa' },
   { salutation: 'Chị', name: 'Vũ Mai Phương' },
   { salutation: 'Anh', name: 'Dương Hải Đăng' },
   { salutation: 'Chị', name: 'Lý Ngọc Diệp' },
   { salutation: 'Ông', name: 'Trương Quang Vinh' },
   { salutation: 'Chị', name: 'Hồ Thanh Ngân' },
   { salutation: 'Anh', name: 'Đinh Khắc Huy' },
   { salutation: 'Chị', name: 'Mai Bảo Ngọc' },
   { salutation: 'Anh', name: 'Lương Thế Vinh' },
   { salutation: 'Chị', name: 'Cao Mỹ Tâm' },
];

export const createMockParticipants = (
   totalCount: number,
   labels: {
      companies: string[];
      departments: string[];
   },
): Types.Participant[] => {
   const safeCount = Math.min(2000, Math.max(1, totalCount));
   const padLen = Math.max(3, String(safeCount).length);

   return Array.from({ length: safeCount }, (_, idx) => {
      const num = idx + 1;
      const person = SAMPLE_VIETNAMESE_NAMES[idx % SAMPLE_VIETNAMESE_NAMES.length];
      const suffix = idx >= SAMPLE_VIETNAMESE_NAMES.length ? ` (${Math.floor(idx / SAMPLE_VIETNAMESE_NAMES.length) + 1})` : '';

      return {
         id: `fortune-guest-${num}`,
         ticketCode: `XX-${String(num).padStart(padLen, '0')}`,
         salutation: person.salutation,
         name: `${person.name}${suffix}`,
         phone: `090${String((num * 7919) % 10000000).padStart(7, '0')}`,
         representativeSalutation: null,
         representative: null,
         representativePhone: null,
         companyName: labels.companies[idx % labels.companies.length] ?? null,
         department: labels.departments[idx % labels.departments.length] ?? null,
         hasWon: false,
         isDrawEligible: true,
      };
   });
};

export const createMockPrizes = (labels: {
   special: string;
   first: string;
   second: string;
   lucky: string;
}): Types.Prize[] => [
   {
      id: 'prize-lucky',
      name: labels.lucky,
      description: null,
      imageUrl: null,
      tierOrder: 4,
      totalQuantity: 20,
      remainingQuantity: 20,
   },
   {
      id: 'prize-second',
      name: labels.second,
      description: null,
      imageUrl: null,
      tierOrder: 3,
      totalQuantity: 10,
      remainingQuantity: 10,
   },
   {
      id: 'prize-first',
      name: labels.first,
      description: null,
      imageUrl: null,
      tierOrder: 2,
      totalQuantity: 5,
      remainingQuantity: 5,
   },
   {
      id: 'prize-special',
      name: labels.special,
      description: null,
      imageUrl: null,
      tierOrder: 1,
      totalQuantity: 1,
      remainingQuantity: 1,
   },
];
