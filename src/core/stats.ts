import type { Skill } from './skills';

/** 一場比賽用到的所有可調數值。企鵝、寵物、寶物都只是修改這張表 */
export interface Stats {
  hpMax: number;
  /** 體力低於 25% 時，遞減速度再乘上的倍率 */
  lowDrain: number;
  hitDamage: number;
  fallDamage: number;
  heal: number;
  invincible: number;
  /** 結算時金幣與總分的倍率 */
  finalCoins: number;
  finalScore: number;
  breakScore: number;
  doubleJumpScore: number;
  startDash: number;
  /** 企鵝技能與搭檔能力 */
  skill: Skill | null;
  petSkill: Skill | null;
}

export const BASE_STATS: Readonly<Stats> = {
  hpMax: 100, lowDrain: 1, hitDamage: 14, fallDamage: 20, heal: 1, invincible: 1.6,
  finalCoins: 1, finalScore: 1, breakScore: 1, doubleJumpScore: 0, startDash: 0,
  skill: null, petSkill: null,
};
