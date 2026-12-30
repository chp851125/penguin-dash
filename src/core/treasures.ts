import type { Perk } from './penguins';

export type TreasureId = 'feather' | 'charm' | 'spoon' | 'honey' | 'cookie' | 'candy' | 'clover' | 'warmer'
  | 'backpack' | 'helmet' | 'parachute' | 'pillow' | 'album' | 'piggy' | 'hourglass' | 'telescope' | 'starjar'
  | 'crystal' | 'skateboard' | 'magnetpin' | 'baton' | 'conductor' | 'wristband' | 'tumbler' | 'sneakers';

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
  backpack: {
    name: '野餐背包', rarity: 'N', price: 700,
    note: (k) => `多帶一份便當，體力上限增加 ${pct(0.08 * k)}`,
    apply: (s, k) => { s.hpMax *= 1 + 0.08 * k; },
  },
  helmet: {
    name: '棉花頭盔', rarity: 'N', price: 700,
    note: (k) => `撞到障礙時，體力少扣 ${pct(0.2 * k)}`,
    apply: (s, k) => { s.hitDamage *= 1 - 0.2 * k; },
  },
  parachute: {
    name: '小雨傘', rarity: 'N', price: 500,
    note: (k) => `每場一次，掉進斷層時撐傘飄回地面，扣 ${Math.round(24 * (1 - 0.45 * k))} 體力`,
    apply: (s, k) => {
      s.umbrella = true;
      s.fallDamage *= 1 - 0.45 * k;
    },
  },
  skateboard: {
    name: '迷你滑板', rarity: 'N', price: 600,
    note: (k) => `滑行時每秒得 ${Math.round(45 * k)} 分`,
    apply: (s, k) => { s.slideScore += 45 * k; },
  },
  sneakers: {
    name: '彈力跑鞋', rarity: 'N', price: 800,
    note: (k) => `距離換算的分數增加 ${pct(0.25 * k)}`,
    apply: (s, k) => { s.distanceScore += 0.25 * k; },
  },
  wristband: {
    name: '計步手環', rarity: 'R', price: 900,
    note: (k) => `每跑 500 公尺回復 ${Math.round(20 * k) / 10} 體力`,
    apply: (s, k) => { s.walkHeal += 2 * k; },
  },
  album: {
    name: '點心圖鑑', rarity: 'R', price: 1000,
    note: (k) => `每顆點心的分數增加 ${pct(0.1 * k)}`,
    apply: (s, k) => { s.snackScore += 0.1 * k; },
  },
  piggy: {
    name: '小豬撲滿', rarity: 'R', price: 900,
    note: (k) => `路上撿到的金幣增加 ${pct(0.2 * k)}`,
    apply: (s, k) => { s.coinValue += 0.2 * k; },
  },
  hourglass: {
    name: '糖粒沙漏', rarity: 'R', price: 900,
    note: (k) => `撿到的磁鐵、衝刺、變大延長 ${pct(0.25 * k)}`,
    apply: (s, k) => { s.powerTime += 0.25 * k; },
  },
  starjar: {
    name: '星星玻璃罐', rarity: 'R', price: 800,
    note: (k) => `每顆獎勵星星多得 ${Math.round(120 * k)} 分`,
    apply: (s, k) => { s.starScore += 120 * k; },
  },
  baton: {
    name: '接力棒', rarity: 'R', price: 800,
    note: (k) => `接力企鵝上場時，體力多 ${pct(0.15 * k)}`,
    apply: (s, k) => { s.relayHp += 0.15 * k; },
  },
  pillow: {
    name: '旅行枕', rarity: 'SR', price: 1300,
    note: (k) => `體力隨時間減少的速度降低 ${pct(0.06 * k)}`,
    apply: (s, k) => { s.drain *= 1 - 0.06 * k; },
  },
  telescope: {
    name: '觀星望遠鏡', rarity: 'SR', price: 1200,
    note: (k) => `獎勵時間延長 ${sec(1.5 * k)}`,
    apply: (s, k) => { s.bonusTime += 1.5 * k; },
  },
  crystal: {
    name: '泡泡水晶球', rarity: 'SR', price: 1200,
    note: (k) => `開場附一層護盾；護盾擋下撞擊時得 ${Math.round(300 * k)} 分`,
    apply: (s, k) => {
      s.startShield = true;
      s.blockScore += 300 * k;
    },
  },
  magnetpin: {
    name: '磁石別針', rarity: 'SR', price: 1300,
    note: (k) => `隨時吸附身邊 ${Math.round(80 * k)} px 內的點心與道具`,
    apply: (s, k) => { s.reach += 80 * k; },
  },
  conductor: {
    name: '指揮棒', rarity: 'SSR', price: 1800,
    note: (k) => `靠時間發動的企鵝技能，準備速度加快 ${pct(0.08 * k)}`,
    apply: (s, k) => { s.skillRate += 0.08 * k; },
  },
  tumbler: {
    name: '企鵝不倒翁', rarity: 'SSR', price: 2000,
    note: (k) => `每場一次，體力歸零時站起來並回復 ${Math.round(12 * k)} 體力`,
    apply: (s, k) => { s.rescue += 12 * k; },
  },
};

export const TREASURE_IDS = Object.keys(TREASURES) as TreasureId[];
export const isTreasure = (id: unknown): id is TreasureId => typeof id === 'string' && Object.hasOwn(TREASURES, id);
