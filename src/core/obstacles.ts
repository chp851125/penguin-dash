import type { Box } from './body';

/** low 跳過、tall 二段跳、hang 左右擺動的垂掛物（滑行）、bob 上下浮動、drop 接近時從天而降、walk 迎面走來、fly 俯衝到頭部高度（滑行） */
export type ObstacleKind = 'low' | 'tall' | 'hang' | 'bob' | 'drop' | 'walk' | 'fly';

export const OBSTACLE_BOX: Record<ObstacleKind, { half: number; bottom: number; top: number }> = {
  low: { half: 23, bottom: 0, top: 52 },
  tall: { half: 20, bottom: 0, top: 126 },
  hang: { half: 34, bottom: 66, top: 600 },
  bob: { half: 22, bottom: 0, top: 46 },
  drop: { half: 23, bottom: 0, top: 52 },
  walk: { half: 22, bottom: 0, top: 50 },
  fly: { half: 24, bottom: 64, top: 118 },
};

const DROP_START = 430;
const DROP_LAND = 230;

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
  return 0;
}

/** 會動的敵人比地面多往前衝一段：越遠偏右越多，剛好在企鵝面前時歸零，所以位置一樣可以預測 */
const CHARGE: Partial<Record<ObstacleKind, { rate: number; from: number }>> = {
  walk: { rate: 0.35, from: 450 },
  fly: { rate: 0.5, from: 500 },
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

export function obstacleBox(kind: ObstacleKind, x: number, playerX: number, stretch: number): Box {
  const b = OBSTACLE_BOX[kind];
  const lift = obstacleLift(kind, x - playerX, stretch);
  const at = x + obstacleShift(kind, x - playerX, stretch);
  return { left: at - b.half, right: at + b.half, bottom: b.bottom + lift, top: b.top + lift };
}
