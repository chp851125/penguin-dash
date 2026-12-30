import { MAX_LEVEL } from './penguins';
import type { SaveData } from './save';
import { MAX_EQUIPPED, TREASURES, type TreasureId } from './treasures';

export type Kind = 'penguin' | 'pet' | 'treasure';
export interface Cost { coins: number; crumbs: number }

const shelf = (save: SaveData, kind: Kind): Record<string, number | undefined> =>
  ({ penguin: save.penguins, pet: save.pets, treasure: save.treasures })[kind];

export const levelOf = (save: SaveData, kind: Kind, id: string): number => shelf(save, kind)[id] ?? 0;

/** 升到下一級的花費；滿級或未擁有時為 null */
export function upgradeCost(save: SaveData, kind: Kind, id: string): Cost | null {
  const level = levelOf(save, kind, id);
  if (!level || level >= MAX_LEVEL) return null;
  return { coins: level * 100, crumbs: kind === 'treasure' ? 0 : level * 5 };
}

/** 升一級；材料不夠時回傳 false 且不更動 */
export function upgrade(save: SaveData, kind: Kind, id: string): boolean {
  const cost = upgradeCost(save, kind, id);
  if (!cost || save.coins < cost.coins || save.crumbs < cost.crumbs) return false;
  save.coins -= cost.coins;
  save.crumbs -= cost.crumbs;
  shelf(save, kind)[id] = levelOf(save, kind, id) + 1;
  save.records.upgrades = (save.records.upgrades ?? 0) + 1;
  return true;
}

export function buyTreasure(save: SaveData, id: TreasureId): boolean {
  if (save.treasures[id] || save.coins < TREASURES[id].price) return false;
  save.coins -= TREASURES[id].price;
  save.treasures[id] = 1;
  if (save.equipped.length < MAX_EQUIPPED) save.equipped.push(id);
  return true;
}

/** 攜帶或放下寶物；已滿時換掉最早帶的那件 */
export function toggleTreasure(save: SaveData, id: TreasureId): void {
  if (!save.treasures[id]) return;
  if (save.equipped.includes(id)) save.equipped = save.equipped.filter((t) => t !== id);
  else save.equipped = [...save.equipped, id].slice(-MAX_EQUIPPED);
}
