import type { Perk } from './penguins';

export type TreasureId = 'feather' | 'charm' | 'spoon' | 'honey' | 'cookie' | 'candy' | 'clover' | 'warmer'
  | 'backpack' | 'helmet' | 'parachute' | 'pillow' | 'album' | 'piggy' | 'hourglass' | 'telescope' | 'starjar'
  | 'crystal' | 'skateboard' | 'magnetpin' | 'baton' | 'conductor' | 'wristband' | 'tumbler' | 'sneakers'
  | 'spring' | 'cape' | 'firstaid' | 'hardhat' | 'boots' | 'kneepad' | 'lifebuoy' | 'bracelet' | 'bell' | 'badge'
  | 'stopwatch' | 'cannon' | 'lunchbox' | 'satchel' | 'shrink' | 'softsole' | 'climber' | 'wallet' | 'lantern' | 'pouch' | 'ribbon';

/** 可同時攜帶的寶物數量 */
export const MAX_EQUIPPED = 3;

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
  // ---- 補失誤用：各自對付一種容易撞到的東西 ----
  spring: {
    name: '彈簧鞋墊', rarity: 'SSR', price: 2400,
    note: (k) => `空中可以再跳第三次，每 ${Math.round(14 / k)} 秒一次`,
    apply: (s, k) => { s.springWait = 14 / k; },
  },
  cape: {
    name: '滑翔斗篷', rarity: 'SR', price: 1500,
    note: (k) => `二段跳後按住跳，可以慢慢飄下來，最多 ${sec(0.6 * k)}`,
    apply: (s, k) => { s.glide += 0.6 * k; },
  },
  firstaid: {
    name: '急救箱', rarity: 'N', price: 800,
    note: (k) => `受傷後慢慢補回這次扣掉體力的 ${pct(0.25 * k)}`,
    apply: (s, k) => { s.mend += 0.25 * k; },
  },
  hardhat: {
    name: '工程帽', rarity: 'R', price: 900,
    note: (k) => `撞到頭上的東西（垂掛物、尖刺、飛來的）少扣 ${pct(0.45 * k)} 體力`,
    apply: (s, k) => { s.guardHigh += 0.45 * k; },
  },
  kneepad: {
    name: '護膝', rarity: 'R', price: 900,
    note: (k) => `撞到地上的東西（高牆、冒出來的、掉下來的）少扣 ${pct(0.35 * k)} 體力`,
    apply: (s, k) => { s.guardLow += 0.35 * k; },
  },
  boots: {
    name: '踩踩靴', rarity: 'SR', price: 1500,
    note: (k) => `從上面踩到會動的敵人就踩扁，再彈起來，每個多得 ${Math.round(150 * k)} 分`,
    apply: (s, k) => { s.stompScore += 150 * k; },
  },
  lifebuoy: {
    name: '救生圈', rarity: 'R', price: 1100,
    note: (k) => `每場一次，掉進斷層時被拉回地面，少扣 ${pct(0.2 * k)} 體力。可以和小雨傘一起用`,
    apply: (s, k) => {
      s.lifebuoys += 1;
      s.fallDamage *= 1 - 0.2 * k;
    },
  },
  bracelet: {
    name: '泡泡手環', rarity: 'SSR', price: 2600,
    note: (k) => `每 ${Math.round(32 / k)} 秒長出一層泡泡護盾`,
    apply: (s, k) => { s.shieldEvery = 32 / k; },
  },
  shrink: {
    name: '縮小軟糖', rarity: 'SSR', price: 2400,
    note: (k) => `會撞到的範圍縮小 ${pct(0.12 * k)}，更容易擦身而過`,
    apply: (s, k) => { s.slim += 0.12 * k; },
  },
  softsole: {
    name: '緩衝鞋底', rarity: 'N', price: 700,
    note: (k) => `跑出平台邊緣後，還有 ${Math.round((0.08 + 0.07 * k) * 100) / 100} 秒可以起跳`,
    apply: (s, k) => { s.ledge += 0.07 * k; },
  },
  stopwatch: {
    name: '慢動作懷錶', rarity: 'R', price: 1000,
    note: (k) => `受傷後 ${sec(1.8 * k)}內跑慢三成，好找回節奏`,
    apply: (s, k) => { s.slowTime += 1.8 * k; },
  },
  cannon: {
    name: '反擊彩砲', rarity: 'R', price: 1100,
    note: (k) => `受傷時打碎前方 ${Math.round(45 * k)} 公尺的障礙，不會接著撞（隔 8 秒）`,
    apply: (s, k) => { s.blowback += 450 * k; },
  },
  lantern: {
    name: '小提燈', rarity: 'N', price: 600,
    note: (k) => `變暗的路段看得遠 ${pct(0.35 * k)}`,
    apply: (s, k) => { s.sight += 0.35 * k; },
  },
  // ---- 跑得好才划算 ----
  bell: {
    name: '連擊鈴鐺', rarity: 'SR', price: 1600,
    note: (k) => `每 8 秒沒受傷，得分增加 ${Math.round(30 * k) / 10}%，最多 10 層；受傷就歸零`,
    apply: (s, k) => { s.comboRate += 0.03 * k; },
  },
  badge: {
    name: '全勤徽章', rarity: 'R', price: 1000,
    note: (k) => `每 1,000 公尺沒受傷，得 ${Math.round(500 * k)} 分`,
    apply: (s, k) => { s.cleanScore += 500 * k; },
  },
  climber: {
    name: '登山帽', rarity: 'R', price: 1000,
    note: (k) => `在高處吃到的點心，分數增加 ${pct(0.18 * k)}`,
    apply: (s, k) => { s.highScore += 0.18 * k; },
  },
  wallet: {
    name: '零錢包', rarity: 'N', price: 700,
    note: (k) => `每枚金幣多得 ${Math.round(6 * k)} 分`,
    apply: (s, k) => { s.coinScore += 6 * k; },
  },
  ribbon: {
    name: '彩帶捲', rarity: 'N', price: 600,
    note: (k) => `獎勵時間裡得分增加 ${pct(0.3 * k)}`,
    apply: (s, k) => { s.bonusScore += 0.3 * k; },
  },
  lunchbox: {
    name: '點心便當', rarity: 'SR', price: 1400,
    note: (k) => `每吃 60 顆點心回復 ${Math.round(12 * k) / 10} 體力`,
    apply: (s, k) => { s.biteHeal += 1.2 * k; },
  },
  pouch: {
    name: '道具腰包', rarity: 'R', price: 1000,
    note: (k) => `撿到磁鐵、衝刺等道具時回復 ${Math.round(25 * k) / 10} 體力`,
    apply: (s, k) => { s.powerHeal += 2.5 * k; },
  },
  satchel: {
    name: '衝刺書包', rarity: 'SSR', price: 2200,
    note: (k) => `每場一次，體力歸零時再無敵衝刺 ${sec(3.5 * k)}`,
    apply: (s, k) => { s.lastDash += 3.5 * k; },
  },
};

export const TREASURE_IDS = Object.keys(TREASURES) as TreasureId[];
export const isTreasure = (id: unknown): id is TreasureId => typeof id === 'string' && Object.hasOwn(TREASURES, id);
