import { PENGUIN_IDS, PENGUINS, isPenguin, type ClassicId, type PenguinId, type Perk } from './penguins';
import { fillNote } from './recipes';
import { castOf } from './roster';

/** 每隻企鵝有一隻專屬搭檔，共用同一個代號與稀有度 */
export type PetId = PenguinId;

const n = (v: number): string => String(Math.round(v * 10) / 10);

/** 能力細節在 skills.ts */
const INFO: Record<ClassicId, [name: string, note: (k: number) => string]> = {
  bobo: ['小雪球', (k) => `每 8 秒把 3 顆點心變成雪花點心，每顆 ${n(45 * k)} 分`],
  peach: ['小桃子', (k) => `體力歸零時，用 20 金幣換大桃子，回復 ${n(20 * k)} 體力（每場一次）`],
  mint: ['薄荷糖', (k) => `每 22 秒送來星星藥水，回復 ${n(4 * k)} 體力並把 12 顆點心變薄荷糖`],
  lemon: ['小檸檬', (k) => `每 24 秒放電，衝刺 ${n(2 * k)} 秒`],
  strawberry: ['小草莓', (k) => `每 20 秒把前方 3 顆點心變成小藥水，每瓶回復 ${n(2 * k)} 體力`],
  grape: ['葡萄串', (k) => `每 28 秒請喝葡萄汁，5 秒內吸附點心、體力少扣 ${Math.round(44 * k)}%`],
  sea: ['小水母', (k) => `每 20 秒噴出水柱，震碎附近障礙並回復 ${n(4 * k)} 體力`],
  caramel: ['焦糖布丁', (k) => `每 18 秒丟出飛盤，把 2 個障礙變成焦糖，每顆 ${n(25 * k)} 分`],
  cotton: ['棉花糖雲', (k) => `每 21 秒送信，輪流加速或變大，期間體力少扣 ${Math.round(30 * k)}%`],
  melon: ['小西瓜', (k) => `每 15 秒吐籽，打碎前方 ${k > 1.29 ? 2 : 1} 個障礙，6 級起變 2 個`],
  matcha: ['小茶壺', (k) => `不斷滴出茶滴，集滿 10 滴泡一杯茶，回復 ${n(6 * k)} 體力`],
  sakura: ['櫻花麻糬', (k) => `每 26 秒送來櫻花藥水，回復 ${n(4 * k)} 體力並灑出花瓣`],
  popcorn: ['爆米花桶', (k) => `每 2 秒加分，沒撞到就越加越多，最多一次 ${n(120 * k)} 分`],
  cocoa: ['巧克力金幣', (k) => `每 25 秒吃掉前方點心並留下藥水，回復 ${n(6 * k)} 體力`],
  star: ['小月亮', (k) => `每 24 秒帶來 6 秒星空，每秒 ${n(90 * k)} 分，體力少扣 ${Math.round(30 * k)}%`],
  rainbow: ['彩虹小雲', (k) => `每 21 秒發射彩虹彈，把 3 個障礙變成點心，每顆 ${n(35 * k)} 分`],
};

export const PETS = Object.fromEntries(PENGUIN_IDS.map((id) => {
  const pet = castOf(id)?.pet;
  const [name, note] = pet ? [pet.name, (k: number) => fillNote(pet.note, pet.skill, k)] : INFO[id as ClassicId];
  return [id, { name, note, rarity: PENGUINS[id].rarity, apply: (s, k) => { s.petSkill = { id, k }; } } satisfies Perk];
})) as unknown as Record<PetId, Perk>;

export const PET_IDS: readonly PetId[] = PENGUIN_IDS;
export const isPet = isPenguin;
