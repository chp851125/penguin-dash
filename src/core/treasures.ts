import type { Perk } from './penguins';

export type TreasureId = 'feather' | 'charm' | 'spoon' | 'honey' | 'cookie' | 'candy' | 'clover' | 'warmer';

/** 可同時攜帶的寶物數量 */
export const MAX_EQUIPPED = 2;

const pct = (v: number): string => `${Math.round(v * 100)}%`;
const sec = (v: number): string => `${Math.round(v * 10) / 10} 秒`;

export interface Treasure extends Perk { price: number }

export const TREASURES: Record<TreasureId, Treasure> = {
  feather: {
    name: '糖霜羽毛', rarity: 'R', price: 800,
    note: (k) => `開場先衝刺 ${sec(3 * k)}`,
    apply: (s, k) => { s.startDash += 3 * k; },
  },
  charm: {
    name: '楓糖護符', rarity: 'N', price: 600,
    note: (k) => `受傷後的無敵時間增加 ${sec(0.6 * k)}`,
    apply: (s, k) => { s.invincible += 0.6 * k; },
  },
  spoon: {
    name: '黃金湯匙', rarity: 'SR', price: 1000,
    note: (k) => `結算金幣增加 ${pct(0.1 * k)}`,
    apply: (s, k) => { s.finalCoins += 0.1 * k; },
  },
  honey: {
    name: '蜂蜜罐', rarity: 'R', price: 800,
    note: (k) => `愛心汽水的回復量增加 ${pct(0.2 * k)}`,
    apply: (s, k) => { s.heal += 0.2 * k; },
  },
  cookie: {
    name: '重量餅乾', rarity: 'N', price: 700,
    note: (k) => `撞碎障礙的分數增加 ${pct(0.6 * k)}`,
    apply: (s, k) => { s.breakScore += 0.6 * k; },
  },
  candy: {
    name: '跳跳糖', rarity: 'N', price: 700,
    note: (k) => `每次二段跳得 ${Math.round(60 * k)} 分`,
    apply: (s, k) => { s.doubleJumpScore += 60 * k; },
  },
  clover: {
    name: '幸運星', rarity: 'SSR', price: 1500,
    note: (k) => `最終分數增加 ${pct(0.06 * k)}`,
    apply: (s, k) => { s.finalScore += 0.06 * k; },
  },
  warmer: {
    name: '暖暖懷爐', rarity: 'SR', price: 900,
    note: (k) => `體力低於 25% 時，遞減速度降低 ${pct(0.3 * k)}`,
    apply: (s, k) => { s.lowDrain *= 1 - 0.3 * k; },
  },
};

export const TREASURE_IDS = Object.keys(TREASURES) as TreasureId[];
export const isTreasure = (id: unknown): id is TreasureId => typeof id === 'string' && Object.hasOwn(TREASURES, id);
