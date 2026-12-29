import type { Box } from './body';

/** low 跳過、tall 二段跳、hang 滑行、bob 上下浮動、drop 接近時從天而降 */
export type ObstacleKind = 'low' | 'tall' | 'hang' | 'bob' | 'drop';

export const OBSTACLE_BOX: Record<ObstacleKind, { half: number; bottom: number; top: number }> = {
  low: { half: 23, bottom: 0, top: 52 },
  tall: { half: 20, bottom: 0, top: 126 },
  hang: { half: 34, bottom: 82, top: 600 },
  bob: { half: 22, bottom: 0, top: 46 },
  drop: { half: 23, bottom: 0, top: 52 },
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
  return 0;
}

export function obstacleBox(kind: ObstacleKind, x: number, playerX: number, stretch: number): Box {
  const b = OBSTACLE_BOX[kind];
  const lift = obstacleLift(kind, x - playerX, stretch);
  return { left: x - b.half, right: x + b.half, bottom: b.bottom + lift, top: b.top + lift };
}
