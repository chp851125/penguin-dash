import { applyBasics, basicsOf } from './basics';
import { levelPower, PENGUINS, type PenguinId } from './penguins';
import { PETS, type PetId } from './pets';
import type { SaveData } from './save';
import { BASE_STATS, type Stats } from './stats';
import { TREASURES, type TreasureId } from './treasures';

/** 企鵝帶著自己的專屬搭檔時，最終分數的加成 */
export const PAIR_BONUS = 0.05;

export interface Loadout {
  penguin: PenguinId;
  level?: number;
  pet?: PetId | null;
  petLevel?: number;
  treasures?: readonly (readonly [TreasureId, number])[];
}

/** 把出場陣容換算成一場比賽的數值 */
export function buildStats({ penguin, level = 1, pet, petLevel = 1, treasures = [] }: Loadout): Stats {
  const stats: Stats = { ...BASE_STATS };
  applyBasics(stats, [basicsOf('penguin', penguin, level), ...(pet ? [basicsOf('pet', pet, petLevel)] : [])]);
  PENGUINS[penguin].apply(stats, levelPower(level));
  if (pet) PETS[pet].apply(stats, levelPower(petLevel));
  if (pet === penguin) stats.finalScore *= 1 + PAIR_BONUS;
  for (const [id, lv] of treasures) TREASURES[id].apply(stats, levelPower(lv));
  return stats;
}

/** 依存檔目前的陣容，算出某隻企鵝上場時的數值 */
export const statsFor = (save: SaveData, penguin: PenguinId): Stats =>
  buildStats({
    penguin,
    level: save.penguins[penguin],
    pet: save.pet,
    petLevel: save.pet ? save.pets[save.pet] : 1,
    treasures: save.equipped.map((id) => [id, save.treasures[id] ?? 1] as const),
  });
