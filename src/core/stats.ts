import type { Skill } from './skills';

/** 一場比賽用到的所有可調數值。企鵝、寵物、寶物都只是修改這張表 */
export interface Stats {
  hpMax: number;
  /** 體力低於 25% 時，遞減速度再乘上的倍率 */
  lowDrain: number;
  hitDamage: number;
  /** 帶著小雨傘：每場一次，掉進斷層時飄回地面，扣 fallDamage 體力 */
  umbrella: boolean;
  fallDamage: number;
  heal: number;
  invincible: number;
  /** 結算時金幣與總分的倍率 */
  finalCoins: number;
  finalScore: number;
  breakScore: number;
  doubleJumpScore: number;
  startDash: number;
  /** 體力遞減、點心分數、撿到的金幣、道具時間、距離分的倍率 */
  drain: number;
  snackScore: number;
  coinValue: number;
  powerTime: number;
  distanceScore: number;
  /** 企鵝技能累積時間的速度 */
  skillRate: number;
  bonusTime: number;
  starScore: number;
  slideScore: number;
  blockScore: number;
  startShield: boolean;
  /** 隨時吸附道具的範圍（px） */
  reach: number;
  /** 每跑 500 公尺回復的體力 */
  walkHeal: number;
  /** 接力上場時額外的體力比例 */
  relayHp: number;
  /** 體力歸零時復活一次的體力；0 是沒有 */
  rescue: number;
  /** 第三跳要等幾秒；0 是沒有第三跳 */
  springWait: number;
  /** 二段跳後按住可以飄多久（秒） */
  glide: number;
  /** 受傷後慢慢補回的比例 */
  mend: number;
  /** 撞到頭上、地上的東西時少扣的比例 */
  guardHigh: number;
  guardLow: number;
  /** 踩扁會動的敵人得幾分；0 是踩不得 */
  stompScore: number;
  /** 除了小雨傘，還能從斷層被救起來幾次 */
  lifebuoys: number;
  /** 每隔幾秒長出護盾 */
  shieldEvery: number;
  /** 沒受傷時每一層加多少分數 */
  comboRate: number;
  /** 每 1,000 公尺沒受傷的獎分 */
  cleanScore: number;
  /** 受傷後放慢幾秒、打碎前方多遠的障礙 */
  slowTime: number;
  blowback: number;
  /** 每 60 顆點心回復的體力 */
  biteHeal: number;
  /** 體力歸零時最後衝刺幾秒 */
  lastDash: number;
  /** 碰撞範圍縮小的比例 */
  slim: number;
  /** 跑出平台邊緣後多久內還能跳 */
  ledge: number;
  /** 高處點心、獎勵時間多得的比例；每枚金幣多得幾分 */
  highScore: number;
  bonusScore: number;
  coinScore: number;
  /** 暗處看得更遠的比例 */
  sight: number;
  /** 撿到威力道具時回復的體力 */
  powerHeal: number;
  /** 企鵝技能與搭檔能力 */
  skill: Skill | null;
  petSkill: Skill | null;
}

export const BASE_STATS: Readonly<Stats> = {
  hpMax: 100, lowDrain: 1, hitDamage: 22, umbrella: false, fallDamage: 24, heal: 1, invincible: 1.6,
  finalCoins: 1, finalScore: 1, breakScore: 1, doubleJumpScore: 0, startDash: 0,
  drain: 1, snackScore: 1, coinValue: 1, powerTime: 1, distanceScore: 1, skillRate: 1, bonusTime: 8, starScore: 0, slideScore: 0, blockScore: 0,
  startShield: false, reach: 0, walkHeal: 0, relayHp: 0, rescue: 0,
  springWait: 0, glide: 0, mend: 0, guardHigh: 0, guardLow: 0, stompScore: 0, lifebuoys: 0, shieldEvery: 0, comboRate: 0, cleanScore: 0,
  slowTime: 0, blowback: 0, biteHeal: 0, lastDash: 0, slim: 0, ledge: 0, highScore: 0, bonusScore: 0, coinScore: 0, sight: 0, powerHeal: 0,
  skill: null, petSkill: null,
};
