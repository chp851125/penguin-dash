import type { Stats } from './stats';

export type Rarity = 'N' | 'R' | 'SR' | 'SSR';

/** 可收集的角色。k 是等級倍率：1 級為 1，每升一級加 0.06 */
export interface Perk {
  name: string;
  rarity: Rarity;
  note: (k: number) => string;
  apply: (stats: Stats, k: number) => void;
}

export type PenguinId = 'bobo' | 'peach' | 'mint' | 'lemon' | 'strawberry' | 'grape' | 'sea' | 'caramel' | 'matcha' | 'sakura' | 'star';

export const levelPower = (level: number): number => 1 + 0.06 * (level - 1);

const pct = (v: number): string => `${Math.round(v * 100)}%`;
const sec = (v: number): string => `${Math.round(v * 10) / 10} 秒`;

export const PENGUINS: Record<PenguinId, Perk> = {
  bobo: {
    name: '小波', rarity: 'N',
    note: (k) => `體力上限增加 ${pct(0.15 * k)}`,
    apply: (s, k) => { s.hpMax *= 1 + 0.15 * k; },
  },
  peach: {
    name: '蜜桃波', rarity: 'N',
    note: (k) => `軟糖分數增加 ${pct(0.2 * k)}`,
    apply: (s, k) => { s.jellyScore += 0.2 * k; },
  },
  mint: {
    name: '薄荷波', rarity: 'N',
    note: (k) => `滑行時每秒多得 ${Math.round(120 * k)} 分`,
    apply: (s, k) => { s.slideScore += 120 * k; },
  },
  lemon: {
    name: '檸檬波', rarity: 'N',
    note: (k) => `撞到障礙時，扣的體力減少 ${pct(0.35 * k)}`,
    apply: (s, k) => { s.hitDamage *= 1 - 0.35 * k; },
  },
  strawberry: {
    name: '草莓波', rarity: 'N',
    note: (k) => `小點心變草莓點心，每顆 +${Math.round(3 * k * 10) / 10} 分`,
    apply: (s, k) => { s.berryScore += 3 * k; },
  },
  grape: {
    name: '葡萄波', rarity: 'R',
    note: (k) => `每 ${sec(16 / k)}啟動磁鐵 4 秒`,
    apply: (s, k) => { s.autoMagnet = { every: 16 / k, amount: 4 }; },
  },
  sea: {
    name: '海鹽波', rarity: 'R',
    note: (k) => `可以三段跳，第三段跳得 ${Math.round(150 * k)} 分`,
    apply: (s, k) => {
      s.maxJumps = 3;
      s.thirdJumpScore += 150 * k;
    },
  },
  caramel: {
    name: '焦糖波', rarity: 'R',
    note: (k) => `撿到的金幣價值增加 ${pct(0.5 * k)}`,
    apply: (s, k) => { s.coinValue += 0.5 * k; },
  },
  matcha: {
    name: '抹茶波', rarity: 'SR',
    note: (k) => `每 ${sec(22 / k)}變大 3 秒`,
    apply: (s, k) => { s.autoGiant = { every: 22 / k, amount: 3 }; },
  },
  sakura: {
    name: '櫻花波', rarity: 'SR',
    note: (k) => `每 ${sec(20 / k)}獲得泡泡護盾`,
    apply: (s, k) => { s.autoShield = { every: 20 / k, amount: 1 }; },
  },
  star: {
    name: '星空波', rarity: 'SSR',
    note: (k) => `每場一次，體力歸零時以 ${pct(0.4 * k)}體力復活`,
    apply: (s, k) => { s.revive = 0.4 * k; },
  },
};

export const PENGUIN_IDS = Object.keys(PENGUINS) as PenguinId[];
export const isPenguin = (id: unknown): id is PenguinId => typeof id === 'string' && Object.hasOwn(PENGUINS, id);
