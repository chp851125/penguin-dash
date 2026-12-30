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
  /** 企鵝技能與搭檔能力 */
  skill: Skill | null;
  petSkill: Skill | null;
}

export const BASE_STATS: Readonly<Stats> = {
  hpMax: 100, lowDrain: 1, hitDamage: 22, umbrella: false, fallDamage: 24, heal: 1, invincible: 1.6,
  finalCoins: 1, finalScore: 1, breakScore: 1, doubleJumpScore: 0, startDash: 0,
  drain: 1, snackScore: 1, coinValue: 1, powerTime: 1, distanceScore: 1, skillRate: 1, bonusTime: 8, starScore: 0, slideScore: 0, blockScore: 0,
  startShield: false, reach: 0, walkHeal: 0, relayHp: 0, rescue: 0,
  skill: null, petSkill: null,
};
