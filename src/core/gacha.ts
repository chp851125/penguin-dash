import { PENGUIN_IDS, PENGUINS, type Perk, type Rarity } from './penguins';
import { PET_IDS, PETS } from './pets';
import { pick, type Rng } from './rng';
import type { SaveData } from './save';

export type Machine = 'penguin' | 'pet';
export const PRICE = { one: 100, ten: 1000 } as const;
export const ODDS: Record<Rarity, number> = { N: 0.6, R: 0.27, SR: 0.1, SSR: 0.03 };
/** 重複時換成的糖屑 */
export const CRUMBS: Record<Rarity, number> = { N: 5, R: 15, SR: 40, SSR: 100 };
/** 用票券換一個指定的夥伴要幾張 */
export const TICKETS: Record<Rarity, number> = { N: 8, R: 20, SR: 50, SSR: 100 };
/** 連續這麼多抽沒有 SR 以上，最後一抽必為 SR 以上 */
export const PITY = 30;
/** 連續這麼多抽沒有 SSR，最後一抽必為 SSR */
export const SSR_PITY = 100;

const ORDER: Rarity[] = ['N', 'R', 'SR', 'SSR'];
const POOL: Record<Machine, [string, Perk][]> = {
  penguin: PENGUIN_IDS.map((id) => [id, PENGUINS[id]]),
  pet: PET_IDS.map((id) => [id, PETS[id]]),
};

export interface Prize { id: string; rarity: Rarity; isNew: boolean; crumbs: number }

/** 依機率抽稀有度；floor 為保底的最低稀有度 */
function rollRarity(rng: Rng, floor: Rarity): Rarity {
  const list = ORDER.slice(ORDER.indexOf(floor));
  let r = rng() * list.reduce((sum, rarity) => sum + ODDS[rarity], 0);
  for (const rarity of list) {
    r -= ODDS[rarity];
    if (r < 0) return rarity;
  }
  return list[list.length - 1];
}

/** 扣金幣並抽獎，直接改寫存檔。金幣不足時回傳 null 且不更動 */
export function draw(save: SaveData, machine: Machine, count: 1 | 10, rng: Rng): Prize[] | null {
  const cost = count === 10 ? PRICE.ten : PRICE.one;
  if (save.coins < cost) return null;
  save.coins -= cost;
  save.tickets += count;
  save.records.draws = (save.records.draws ?? 0) + count;
  const owned: Record<string, number | undefined> = machine === 'penguin' ? save.penguins : save.pets;
  const prizes: Prize[] = [];
  for (let i = 0; i < count; i++) {
    save.pity[machine] += 1;
    save.ssrPity[machine] += 1;
    // 十連到最後一抽還沒有 SR 以上，就由它保底
    const due = count === 10 && i === count - 1 && !prizes.some((p) => p.rarity === 'SR' || p.rarity === 'SSR');
    const floor: Rarity = save.ssrPity[machine] >= SSR_PITY ? 'SSR' : due || save.pity[machine] >= PITY ? 'SR' : 'N';
    const rarity = rollRarity(rng, floor);
    if (rarity === 'SR' || rarity === 'SSR') save.pity[machine] = 0;
    if (rarity === 'SSR') save.ssrPity[machine] = 0;
    const [id] = pick(rng, POOL[machine].filter(([, perk]) => perk.rarity === rarity));
    const isNew = !owned[id];
    const crumbs = isNew ? 0 : CRUMBS[rarity];
    if (isNew) owned[id] = 1;
    save.crumbs += crumbs;
    prizes.push({ id, rarity, isNew, crumbs });
  }
  return prizes;
}

/** 用票券換還沒有的夥伴；票券不足或已經有了就回傳 false 且不更動 */
export function exchange(save: SaveData, machine: Machine, id: string): boolean {
  const perk = POOL[machine].find(([key]) => key === id)?.[1];
  const owned: Record<string, number | undefined> = machine === 'penguin' ? save.penguins : save.pets;
  if (!perk || owned[id] || save.tickets < TICKETS[perk.rarity]) return false;
  save.tickets -= TICKETS[perk.rarity];
  owned[id] = 1;
  return true;
}
