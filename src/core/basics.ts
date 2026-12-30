import { PENGUIN_IDS, PENGUINS, type Rarity } from './penguins';
import type { PetId } from './pets';
import type { Stats } from './stats';

/** 基礎素質：體力是點數，防禦（撞到少扣）與耐力（體力流失變慢）是百分比 */
export interface Basics { hp: number; guard: number; stamina: number }
export type BasicId = keyof Basics;
export const BASIC_NAME: Record<BasicId, string> = { hp: '體力', guard: '防禦', stamina: '耐力' };
export const BASIC_IDS = Object.keys(BASIC_NAME) as BasicId[];

type Side = 'penguin' | 'pet';
/** 1 級的數值。高稀有度一定比較高：滿級的 N 體力仍低於 1 級的 SSR */
const BASE: Record<Side, Record<Rarity, Basics>> = {
  penguin: {
    N: { hp: 100, guard: 0, stamina: 0 },
    R: { hp: 112, guard: 4, stamina: 3 },
    SR: { hp: 126, guard: 8, stamina: 6 },
    SSR: { hp: 142, guard: 12, stamina: 9 },
  },
  // 搭檔的數值會加在企鵝身上
  pet: {
    N: { hp: 5, guard: 1, stamina: 1 },
    R: { hp: 10, guard: 2, stamina: 2 },
    SR: { hp: 15, guard: 4, stamina: 3 },
    SSR: { hp: 22, guard: 6, stamina: 5 },
  },
};
/** 專長多加的量 */
const BONUS: Record<Side, Basics> = { penguin: { hp: 6, guard: 6, stamina: 5 }, pet: { hp: 4, guard: 3, stamina: 2 } };
/** 每升一級：體力乘上比例，其他加固定百分點 */
const GROW: Record<Side, Basics> = { penguin: { hp: 0.03, guard: 0.6, stamina: 0.5 }, pet: { hp: 0.06, guard: 0.3, stamina: 0.2 } };

/** 專長依同稀有度的登場順序輪流分配 */
const TALENT = new Map<PetId, BasicId>((Object.keys(BASE.penguin) as Rarity[]).flatMap((r) =>
  PENGUIN_IDS.filter((id) => PENGUINS[id].rarity === r).map((id, i) => [id, BASIC_IDS[i % 3]] as const)));
export const talentOf = (id: PetId): BasicId => TALENT.get(id) ?? 'hp';

export function basicsOf(side: Side, id: PetId, level = 1): Basics {
  const base = BASE[side][PENGUINS[id].rarity];
  const talent = talentOf(id);
  const at = (key: BasicId): number => base[key] + (talent === key ? BONUS[side][key] : 0);
  const up = level - 1;
  return { hp: at('hp') * (1 + GROW[side].hp * up), guard: at('guard') + GROW[side].guard * up, stamina: at('stamina') + GROW[side].stamina * up };
}

/** 三項合成一個數字，方便比較：大致等於「換算成沒有防禦和耐力時的體力」 */
export const totalOf = ({ hp, guard, stamina }: Basics): number => Math.round(hp / (1 - guard / 200) / (1 - stamina / 100));

/** 搭檔的分數：帶著牠，一隻 1 級的 N 企鵝素質會多多少 */
export const petTotalOf = ({ hp, guard, stamina }: Basics): number => Math.round(((100 + hp) / (1 - guard / 200) / (1 - stamina / 100) - 100) * 10) / 10;

export function applyBasics(s: Stats, list: readonly Basics[]): void {
  const sum = (key: BasicId): number => list.reduce((n, b) => n + b[key], 0);
  s.hpMax = sum('hp');
  s.hitDamage *= 1 - sum('guard') / 100;
  s.drain *= 1 - sum('stamina') / 100;
}
