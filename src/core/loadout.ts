import { levelPower, PENGUINS, type PenguinId } from './penguins';
import { BASE_STATS, type Stats } from './stats';

export interface Loadout {
  penguin: PenguinId;
  level?: number;
}

/** 把出場陣容換算成一場比賽的數值 */
export function buildStats({ penguin, level = 1 }: Loadout): Stats {
  const stats: Stats = { ...BASE_STATS };
  PENGUINS[penguin].apply(stats, levelPower(level));
  return stats;
}
