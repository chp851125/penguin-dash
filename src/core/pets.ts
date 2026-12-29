import type { Perk } from './penguins';

export type PetId = 'bunny' | 'sheep' | 'mouse' | 'turtle' | 'berry' | 'dog' | 'bird' | 'jellyfish' | 'dragon' | 'fox' | 'cat';

const pct = (v: number): string => `${Math.round(v * 100)}%`;
const sec = (v: number): string => `${Math.round(v * 10) / 10} 秒`;

export const PETS: Record<PetId, Perk> = {
  bunny: {
    name: '軟糖兔', rarity: 'N',
    note: (k) => `每 ${sec(9 / k)}丟出一顆大軟糖`,
    apply: (s, k) => { s.autoJelly = { every: 9 / k, amount: 1 }; },
  },
  sheep: {
    name: '棉花羊', rarity: 'N',
    note: (k) => `體力遞減速度降低 ${pct(0.1 * k)}`,
    apply: (s, k) => { s.drain *= 1 - 0.1 * k; },
  },
  mouse: {
    name: '餅乾鼠', rarity: 'N',
    note: (k) => `吃軟糖有 ${pct(0.06 * k)} 機率多得 1 枚金幣`,
    apply: (s, k) => { s.jellyCoinChance += 0.06 * k; },
  },
  turtle: {
    name: '馬卡龜', rarity: 'N',
    note: (k) => `掉進坑洞時，扣的體力減少 ${pct(Math.min(1, 0.65 * k))}`,
    apply: (s, k) => { s.fallDamage *= Math.max(0, 1 - 0.65 * k); },
  },
  berry: {
    name: '小草莓', rarity: 'N',
    note: (k) => `每 20 秒把前方 3 顆點心變成小藥水，每瓶回復 ${Math.round(2 * k * 10) / 10} 點體力`,
    apply: (s, k) => { s.autoPotion = { every: 20, amount: 2 * k }; },
  },
  dog: {
    name: '布丁狗', rarity: 'R',
    note: (k) => `每 24 秒叼來小汽水，回復 ${Math.round(8 * k)} 點體力`,
    apply: (s, k) => { s.autoSoda = { every: 24, amount: 8 * k }; },
  },
  bird: {
    name: '甜圈鳥', rarity: 'R',
    note: (k) => `磁鐵、衝刺、變大的時間增加 ${pct(0.3 * k)}`,
    apply: (s, k) => { s.powerTime += 0.3 * k; },
  },
  jellyfish: {
    name: '果凍水母', rarity: 'R',
    note: (k) => `隨時吸附附近 ${Math.round(95 * k)} 距離內的軟糖`,
    apply: (s, k) => { s.jellyMagnet = 95 * k; },
  },
  dragon: {
    name: '薄荷龍', rarity: 'SR',
    note: (k) => `每 ${sec(20 / k)}噴氣，清掉前方最近的障礙`,
    apply: (s, k) => { s.autoZap = { every: 20 / k, amount: 1 }; },
  },
  fox: {
    name: '星星狐', rarity: 'SR',
    note: (k) => `獎勵時間只要 4 顆星星，每顆星多得 ${Math.round(100 * k)} 分`,
    apply: (s, k) => {
      s.starsNeeded = 4;
      s.starScore += 100 * k;
    },
  },
  cat: {
    name: '月亮貓', rarity: 'SSR',
    note: (k) => `獎勵時間延長 ${sec(3 * k)}，期間分數增加 ${pct(0.5 * k)}`,
    apply: (s, k) => {
      s.bonusTime += 3 * k;
      s.bonusScore += 0.5 * k;
    },
  },
};

export const PET_IDS = Object.keys(PETS) as PetId[];
export const isPet = (id: unknown): id is PetId => typeof id === 'string' && Object.hasOwn(PETS, id);
