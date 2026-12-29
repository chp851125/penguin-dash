/** 場上的道具：吃到的分數與金幣 */
export const ITEM = {
  jelly: { score: 10, coins: 0 },
  bigJelly: { score: 100, coins: 0 },
  coin: { score: 20, coins: 1 },
  bigCoin: { score: 100, coins: 10 },
  soda: { score: 50, coins: 0 },
  miniSoda: { score: 20, coins: 0 },
  potion: { score: 20, coins: 0 },
  star: { score: 50, coins: 0 },
  magnet: { score: 50, coins: 0 },
  dash: { score: 50, coins: 0 },
  giant: { score: 50, coins: 0 },
  shield: { score: 50, coins: 0 },
} as const;

export type ItemKind = keyof typeof ITEM;
export const POWERS = ['magnet', 'dash', 'giant', 'shield'] as const;
