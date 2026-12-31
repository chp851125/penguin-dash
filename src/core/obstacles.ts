import type { Box } from './body';

/**
 * low 跳過、tall 跳到最高點或二段跳、stack 兩層疊高（一定要二段跳）、hang 左右擺動的垂掛物（滑行）、bob 上下浮動、drop 接近時從天而降、walk 迎面走來、fly 俯衝到頭部高度（滑行）、
 * ceil 上方的尖刺（只能小跳，二段跳會撞到）、dart 貼地飛來（跳過）、arrow 頭部高度飛來（滑行）、roll 滾過來的大球、pop 從地上冒出來
 */
export type ObstacleKind = 'low' | 'tall' | 'stack' | 'hang' | 'bob' | 'drop' | 'walk' | 'fly' | 'ceil' | 'dart' | 'arrow' | 'roll' | 'pop';

export const OBSTACLE_BOX: Record<ObstacleKind, { half: number; bottom: number; top: number }> = {
  low: { half: 23, bottom: 0, top: 52 },
  tall: { half: 20, bottom: 0, top: 126 },
  stack: { half: 24, bottom: 0, top: 190 },
  hang: { half: 34, bottom: 66, top: 600 },
  bob: { half: 22, bottom: 0, top: 46 },
  drop: { half: 23, bottom: 0, top: 52 },
  walk: { half: 22, bottom: 0, top: 50 },
  fly: { half: 24, bottom: 64, top: 118 },
  ceil: { half: 26, bottom: 250, top: 700 },
  dart: { half: 20, bottom: 6, top: 44 },
  arrow: { half: 24, bottom: 66, top: 106 },
  roll: { half: 34, bottom: 0, top: 88 },
  pop: { half: 21, bottom: 0, top: 80 },
};

/** 打碎、變成點心時特效出現的高度 */
export const effectHeight = (kind: ObstacleKind): number => ({ hang: 120, stack: 100, ceil: 290, fly: 90, arrow: 86 } as Partial<Record<ObstacleKind, number>>)[kind] ?? 50;

const DROP_START = 430;
const DROP_LAND = 230;
/** 地上冒出來的東西：這個距離開始往上、到這個距離完全長出來 */
const POP_START = 380;
const POP_DONE = 260;
export const POP_DEPTH = 90;

/** 障礙離地高度。只由「與企鵝的距離」決定，所以每次經過的情況都一樣，可以練習也可以驗證 */
export function obstacleLift(kind: ObstacleKind, gap: number, stretch: number): number {
  const d = gap / stretch;
  if (kind === 'bob') return 48 + 48 * Math.cos(d / 105);
  if (kind === 'drop') {
    const u = Math.min(1, Math.max(0, (d - DROP_LAND) / (DROP_START - DROP_LAND)));
    return 420 * u * u;
  }
  if (kind === 'fly') {
    const u = Math.min(1, Math.max(0, (d - 200) / 320));
    return 130 * u * u;
  }
  if (kind === 'pop') return -POP_DEPTH * Math.min(1, Math.max(0, (d - POP_DONE) / (POP_START - POP_DONE)));
  return 0;
}

/** 浮動平台：還遠時藏在畫面外，接近時滑到定位，走過之後掉下去。回傳離定位多高 */
export function platformLift(rise: 'up' | 'down', ahead: number, behind: number, stretch: number): number {
  if (behind > 0) return -420 * Math.min(1, behind / stretch / 260) ** 2;
  // 剩 RISE_DONE 時已經停好，看得清楚才跳得準
  const u = Math.min(1, Math.max(0, (ahead / stretch - RISE_DONE) / (RISE_START - RISE_DONE)));
  return (rise === 'up' ? -260 : 460) * u ** 3;
}
const RISE_START = 540;
const RISE_DONE = 230;

/** 會動的敵人比地面多往前衝一段：越遠偏右越多，剛好在企鵝面前時歸零，所以位置一樣可以預測 */
const CHARGE: Partial<Record<ObstacleKind, { rate: number; from: number }>> = {
  walk: { rate: 0.35, from: 450 },
  fly: { rate: 0.5, from: 500 },
  dart: { rate: 1.1, from: 700 },
  arrow: { rate: 1.1, from: 700 },
  roll: { rate: 0.6, from: 600 },
};

/** 垂掛物像鐘擺一樣左右擺，通過企鵝時剛好在正中央 */
const SWING = 52;
const SWING_LENGTH = 330;

/** 垂掛物目前的傾斜角度（弧度），讓繩子頂端固定不動 */
export const swingAngle = (shift: number): number => -Math.asin(shift / SWING_LENGTH);

export function obstacleShift(kind: ObstacleKind, gap: number, stretch: number): number {
  if (kind === 'hang') return SWING * Math.sin(gap / stretch / 110);
  const c = CHARGE[kind];
  return c ? c.rate * Math.min(gap, c.from * stretch) : 0;
}

/** up：整個墊高多少，用在平台上或高空的障礙 */
export function obstacleBox(kind: ObstacleKind, x: number, playerX: number, stretch: number, up = 0): Box {
  const b = OBSTACLE_BOX[kind];
  const lift = up + obstacleLift(kind, x - playerX, stretch);
  const at = x + obstacleShift(kind, x - playerX, stretch);
  return { left: at - b.half, right: at + b.half, bottom: b.bottom + lift, top: b.top + lift };
}
