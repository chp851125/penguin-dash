import type { Danger } from './sim';
import { TREASURES, type TreasureId } from './treasures';

/** 每種失誤最有用的寶物，已經帶著的就換下一個 */
const CURE: Record<Danger, { what: string; picks: readonly TreasureId[] }> = {
  pit: { what: '掉進斷層', picks: ['parachute', 'lifebuoy', 'spring', 'cape'] },
  high: { what: '撞到頭上的東西', picks: ['hardhat', 'bracelet', 'shrink'] },
  low: { what: '撞到地上的障礙', picks: ['kneepad', 'spring', 'bracelet'] },
  foe: { what: '撞到會動的敵人', picks: ['boots', 'shrink', 'bracelet'] },
};

/** 結算時依這一場最常犯的失誤推薦一件寶物；撞不到兩次（也沒掉下去）就不多嘴 */
export function advise(hurtBy: Record<Danger, number>, equipped: readonly TreasureId[]): string {
  // 掉下去一次就結束了，所以算得比較重
  const weight = (d: Danger): number => hurtBy[d] * (d === 'pit' ? 3 : 1);
  const worst = (Object.keys(CURE) as Danger[]).reduce((a, b) => (weight(b) > weight(a) ? b : a));
  if (weight(worst) < 2) return '';
  const pick = CURE[worst].picks.find((id) => !equipped.includes(id));
  return pick ? `這場${CURE[worst].what} ${hurtBy[worst]} 次，可以試試寶物「${TREASURES[pick].name}」` : '';
}
