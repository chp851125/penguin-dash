/** 場上的道具：吃到的分數與金幣 */
export const ITEM = {
  jelly: { score: 10, coins: 0 },
  bigJelly: { score: 100, coins: 0 },
  coin: { score: 20, coins: 1 },
  bigCoin: { score: 100, coins: 10 },
  soda: { score: 50, coins: 0 },
} as const;

export type ItemKind = keyof typeof ITEM;
