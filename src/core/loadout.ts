import { levelPower, PENGUINS, type PenguinId } from './penguins';
import { PETS, type PetId } from './pets';
import { BASE_STATS, type Stats } from './stats';

export interface Loadout {
  penguin: PenguinId;
  level?: number;
  pet?: PetId | null;
  petLevel?: number;
}

/** 把出場陣容換算成一場比賽的數值 */
export function buildStats({ penguin, level = 1, pet, petLevel = 1 }: Loadout): Stats {
  const stats: Stats = { ...BASE_STATS };
  PENGUINS[penguin].apply(stats, levelPower(level));
  if (pet) PETS[pet].apply(stats, levelPower(petLevel));
  return stats;
}
