/** 每隔 every 秒觸發一次，持續（或給予）amount */
export interface Timed { every: number; amount: number }

/** 一場比賽用到的所有可調數值。企鵝、寵物、寶物都只是修改這張表 */
export interface Stats {
  hpMax: number;
  /** 體力遞減倍率；low 是體力低於 25% 時再乘上的倍率 */
  drain: number;
  lowDrain: number;
  hitDamage: number;
  fallDamage: number;
  heal: number;
  invincible: number;
  jellyScore: number;
  /** 每顆小點心的固定加分；大於 0 時外觀變成草莓 */
  berryScore: number;
  coinValue: number;
  /** 結算時金幣與總分的倍率 */
  finalCoins: number;
  finalScore: number;
  breakScore: number;
  /** 滑行每秒、二段跳、三段跳的加分 */
  slideScore: number;
  doubleJumpScore: number;
  thirdJumpScore: number;
  maxJumps: number;
  powerTime: number;
  jellyMagnet: number;
  jellyCoinChance: number;
  starsNeeded: number;
  /** 每顆獎勵星星的額外分數 */
  starScore: number;
  bonusTime: number;
  bonusScore: number;
  /** 體力歸零時以多少比例復活一次；0 為沒有 */
  revive: number;
  startDash: number;
  autoMagnet: Timed | null;
  autoGiant: Timed | null;
  autoShield: Timed | null;
  autoZap: Timed | null;
  autoJelly: Timed | null;
  autoSoda: Timed | null;
  autoPotion: Timed | null;
}

export const BASE_STATS: Readonly<Stats> = {
  hpMax: 100, drain: 1, lowDrain: 1, hitDamage: 14, fallDamage: 20, heal: 1, invincible: 1.6,
  jellyScore: 1, berryScore: 0, coinValue: 1, finalCoins: 1, finalScore: 1, breakScore: 1,
  slideScore: 0, doubleJumpScore: 0, thirdJumpScore: 0, maxJumps: 2,
  powerTime: 1, jellyMagnet: 0, jellyCoinChance: 0,
  starsNeeded: 5, starScore: 0, bonusTime: 8, bonusScore: 1, revive: 0, startDash: 0,
  autoMagnet: null, autoGiant: null, autoShield: null, autoZap: null, autoJelly: null, autoSoda: null, autoPotion: null,
};
