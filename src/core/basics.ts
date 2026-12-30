import { PENGUIN_IDS, PENGUINS, type PenguinId, type Rarity } from './penguins';
import type { Stats } from './stats';

/** 基礎素質：體力是點數，防禦（撞到少扣）與耐力（體力流失變慢）是百分比 */
export interface Basics { hp: number; guard: number; stamina: number }
export type BasicId = keyof Basics;
export const BASIC_NAME: Record<BasicId, string> = { hp: '體力', guard: '防禦', stamina: '耐力' };
export const BASIC_IDS = Object.keys(BASIC_NAME) as BasicId[];

/** 1 級的數值。高稀有度一定比較高：滿級的 N 體力仍低於 1 級的 SSR */
const BASE: Record<Rarity, Basics> = {
  N: { hp: 100, guard: 0, stamina: 0 },
  R: { hp: 112, guard: 4, stamina: 3 },
  SR: { hp: 126, guard: 8, stamina: 6 },
  SSR: { hp: 142, guard: 12, stamina: 9 },
};
/** 專長多加的量 */
const BONUS: Basics = { hp: 6, guard: 6, stamina: 5 };
/** 每升一級：體力乘上比例，其他加固定百分點 */
const GROW: Basics = { hp: 0.03, guard: 0.6, stamina: 0.5 };

/** 專長依同稀有度的登場順序輪流分配 */
const TALENT = new Map<PenguinId, BasicId>((Object.keys(BASE) as Rarity[]).flatMap((r) =>
  PENGUIN_IDS.filter((id) => PENGUINS[id].rarity === r).map((id, i) => [id, BASIC_IDS[i % 3]] as const)));
export const talentOf = (id: PenguinId): BasicId => TALENT.get(id) ?? 'hp';

/** 企鵝的基礎素質。搭檔沒有素質，只提供技能 */
export function basicsOf(id: PenguinId, level = 1): Basics {
  const base = BASE[PENGUINS[id].rarity];
  const talent = talentOf(id);
  const at = (key: BasicId): number => base[key] + (talent === key ? BONUS[key] : 0);
  const up = level - 1;
  return { hp: at('hp') * (1 + GROW.hp * up), guard: at('guard') + GROW.guard * up, stamina: at('stamina') + GROW.stamina * up };
}

/** 三項合成一個數字，方便比較：大致等於「換算成沒有防禦和耐力時的體力」 */
export const totalOf = ({ hp, guard, stamina }: Basics): number => Math.round(hp / (1 - guard / 200) / (1 - stamina / 100));

export function applyBasics(s: Stats, { hp, guard, stamina }: Basics): void {
  s.hpMax = hp;
  s.hitDamage *= 1 - guard / 100;
  s.drain *= 1 - stamina / 100;
}
