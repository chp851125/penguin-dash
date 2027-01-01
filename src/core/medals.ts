import { mapById, MAPS, type MapId } from './maps';

/** 每張地圖依最高分給的獎牌。門檻每張不同：金牌寫在 maps.ts，銀牌、銅牌依比例 */
export interface Medal { id: 'bronze' | 'silver' | 'gold'; name: string; score: number }
const SHARE = [['bronze', '銅牌', 0.28], ['silver', '銀牌', 0.6], ['gold', '金牌', 1]] as const;
/** 銅、銀、金 */
export const medalsOf = (map: MapId): Medal[] =>
  SHARE.map(([id, name, share]) => ({ id, name, score: Math.round((mapById(map).gold * share) / 500) * 500 }));

/** 這個分數在這張地圖拿到第幾面獎牌：0 沒有、1 銅、2 銀、3 金 */
export const medalLevel = (map: MapId, score: number): number => medalsOf(map).filter((m) => score >= m.score).length;
/** 下一面還沒拿到的獎牌；全拿到了就沒有 */
export const nextMedal = (map: MapId, score: number): Medal | undefined => medalsOf(map)[medalLevel(map, score)];

type Best = { best: Record<string, number> };
export const medalOn = (save: Best, map: MapId): number => medalLevel(map, save.best[map] ?? 0);
/** 有幾張地圖拿到這個等級以上 */
export const medalCount = (save: Best, level: number): number => MAPS.filter((m) => medalOn(save, m.id) >= level).length;
