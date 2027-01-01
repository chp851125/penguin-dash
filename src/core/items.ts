/** 場上的道具：吃到的分數與金幣 */
export const ITEM = {
  jelly: { score: 10, coins: 0 },
  bigJelly: { score: 100, coins: 0 },
  /** 整片排列的小糖豆，數量多所以分數低 */
  bean: { score: 3, coins: 0 },
  coin: { score: 20, coins: 1 },
  bigCoin: { score: 100, coins: 10 },
  soda: { score: 50, coins: 0 },
  miniSoda: { score: 20, coins: 0 },
  /** 企鵝技能的點心、搭檔的點心：分數由 skills.ts 依等級決定 */
  special: { score: 0, coins: 0 },
  petTreat: { score: 0, coins: 0 },
  petPotion: { score: 20, coins: 0 },
  heart: { score: 0, coins: 0 },
  /** 收集型技能的鑰匙、追逐型技能的金豬 */
  rune: { score: 30, coins: 0 },
  runaway: { score: 300, coins: 0 },
  star: { score: 50, coins: 0 },
  magnet: { score: 50, coins: 0 },
  dash: { score: 50, coins: 0 },
  giant: { score: 50, coins: 0 },
  shield: { score: 50, coins: 0 },
  /** 糖霜拉炮：眼前的障礙全部打碎 */
  popper: { score: 50, coins: 0 },
  /** 金粉罐：眼前的小點心變成金幣 */
  gold: { score: 50, coins: 0 },
  /** 彩虹糖漿：一段時間內得分加倍 */
  double: { score: 50, coins: 0 },
} as const;

export type ItemKind = keyof typeof ITEM;
export const POWERS = ['magnet', 'dash', 'giant', 'shield', 'popper', 'gold', 'double'] as const;
export type Power = (typeof POWERS)[number];
