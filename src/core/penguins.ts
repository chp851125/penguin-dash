import { fillNote } from './recipes';
import { CAST, CAST_IDS, type CastId } from './roster';
import type { Stats } from './stats';

export type Rarity = 'N' | 'R' | 'SR' | 'SSR';

/** 可收集的角色。k 是等級倍率：1 級為 1，每升一級加 0.06 */
export interface Perk {
  name: string;
  rarity: Rarity;
  note: (k: number) => string;
  apply: (stats: Stats, k: number) => void;
}

/** 最早的 16 隻，技能各自寫在 skills.ts */
export type ClassicId =
  | 'bobo' | 'peach' | 'mint' | 'lemon' | 'strawberry'
  | 'grape' | 'sea' | 'caramel' | 'cotton' | 'melon'
  | 'matcha' | 'sakura' | 'popcorn' | 'cocoa'
  | 'star' | 'rainbow';
export type PenguinId = ClassicId | CastId;

/** 企鵝、搭檔、寶物的等級上限，不分稀有度 */
export const MAX_LEVEL = 10;
export const levelPower = (level: number): number => 1 + 0.06 * (level - 1);

const n = (v: number): string => String(Math.round(v * 10) / 10);
/** 能力細節在 skills.ts，這裡只登記名稱、稀有度與說明 */
const penguin = (id: PenguinId, name: string, rarity: Rarity, note: (k: number) => string): Perk => ({
  name, rarity, note, apply: (s, k) => { s.skill = { id, k }; },
});

const CLASSICS: Record<ClassicId, Perk> = {
  bobo: {
    name: '小波', rarity: 'N',
    note: (k) => `體力上限 +${Math.round(15 * k)}%，每 22 秒鼓起勇氣，撞碎障礙 3 秒`,
    apply: (s, k) => {
      s.hpMax *= 1 + 0.15 * k;
      s.skill = { id: 'bobo', k };
    },
  },
  peach: penguin('peach', '蜜桃波', 'N', (k) => `每 26 秒走進桃花林，障礙變成桃子，每顆 ${n(14 * k)} 分`),
  mint: penguin('mint', '薄荷波', 'N', (k) => `每跑 360 公尺，前方長出 ${Math.round(6 * k)} 片花瓣的金幣花`),
  lemon: penguin('lemon', '檸檬波', 'N', () => '每 20 秒長出護盾，擋下撞擊時震碎眼前所有障礙'),
  strawberry: penguin('strawberry', '草莓波', 'N', (k) => `小點心變草莓點心，每顆 +${n(3 * k)} 分`),
  grape: penguin('grape', '葡萄波', 'R', (k) => `每 28 秒溜滑板 5 秒，不怕障礙，每閃過一個 ${n(90 * k)} 分`),
  sea: penguin('sea', '海鹽波', 'R', (k) => `每 25 秒放出海浪，把障礙變成水晶，每顆 ${n(25 * k)} 分`),
  caramel: penguin('caramel', '焦糖波', 'R', (k) => `每 28 秒滑翔 4 秒，按住跳上升，焦糖每顆 ${n(22 * k)} 分`),
  cotton: penguin('cotton', '棉花糖波', 'R', (k) => `每 6.5 秒寄一封信，每 5 封得到 ${n(400 * k)} 分的大愛心`),
  melon: penguin('melon', '西瓜波', 'R', (k) => `每 27 秒玩西瓜球 5 秒，每跳一下打出禮物，每個 ${n(70 * k)} 分`),
  matcha: penguin('matcha', '抹茶波', 'SR', (k) => `每 7 秒得到種子，二段跳丟出長成點心樹，每顆 ${n(25 * k)} 分`),
  sakura: penguin('sakura', '櫻花波', 'SR', (k) => `每 29 秒乘花瓣飛 5 秒，灑滿櫻花，每朵 ${n(18 * k)} 分`),
  popcorn: penguin('popcorn', '爆米花波', 'SR', (k) => `每 10 秒射出光束，障礙和點心變爆米花，每顆 ${n(25 * k)} 分`),
  cocoa: penguin('cocoa', '可可波', 'SR', (k) => `喝到補給後 7 秒，點心變棉花糖，每顆 ${n(28 * k)} 分；每 30 秒送一杯可可`),
  star: penguin('star', '星空波', 'SSR', (k) => `每 23 秒在月亮上睡 5 秒，不會受傷，自動收集星粉，每顆 ${n(28 * k)} 分`),
  rainbow: penguin('rainbow', '彩虹波', 'SSR', (k) => `每 25 秒無敵飛行 5 秒，震碎經過的障礙，彩虹糖每顆 ${n(28 * k)} 分`),
};

export const PENGUINS = {
  ...CLASSICS,
  ...Object.fromEntries(CAST_IDS.map((id) => {
    const { name, rarity, note, skill } = CAST[id];
    return [id, penguin(id, name, rarity, (k) => fillNote(note, skill, k))];
  })),
} as Record<PenguinId, Perk>;

export const PENGUIN_IDS = Object.keys(PENGUINS) as PenguinId[];
export const isPenguin = (id: unknown): id is PenguinId => typeof id === 'string' && Object.hasOwn(PENGUINS, id);
