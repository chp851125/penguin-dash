import { MAPS, type MapId } from './maps';

/** 每張地圖依最高分給的獎牌 */
export interface Medal { id: 'bronze' | 'silver' | 'gold'; name: string; score: number }
export const MEDALS: readonly Medal[] = [
  { id: 'bronze', name: '銅牌', score: 10000 },
  { id: 'silver', name: '銀牌', score: 25000 },
  { id: 'gold', name: '金牌', score: 45000 },
];

/** 這個分數拿到第幾面獎牌：0 沒有、1 銅、2 銀、3 金 */
export const medalLevel = (score: number): number => MEDALS.filter((m) => score >= m.score).length;
/** 下一面獎牌；已經是金牌就沒有 */
export const nextMedal = (score: number): Medal | undefined => MEDALS[medalLevel(score)];

type Best = { best: Record<string, number> };
export const medalOn = (save: Best, map: MapId): number => medalLevel(save.best[map] ?? 0);
/** 有幾張地圖拿到這個等級以上 */
export const medalCount = (save: Best, level: number): number => MAPS.filter((m) => medalOn(save, m.id) >= level).length;
