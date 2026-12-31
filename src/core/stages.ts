import type { ItemKind } from './items';
import type { Pattern, Tag } from './patterns';

/**
 * 大段落：整片的食物、上下好幾條路、走近才出現的平台、吃到道具才過得去的牆。
 * 和 patterns.ts 的片段不同，這裡的間距就是最後的樣子，不再縮短。
 */

/** 一片食物。x 會隨速度拉長，格子大小不變，所以跑得越快排得越多，看起來永遠是緊緊一排 */
export interface Food {
  /** 由上到下每列一個字串：o 小糖豆、c 金幣、B 大軟糖、. 空格 */
  shape: readonly string[];
  from: number;
  to: number;
  /** 最下面一列離地多高 */
  h: number;
  /** 遇到障礙時跟著跳起來，用在有障礙的走道 */
  hop?: boolean;
  /** 這段已經排滿，不用再鋪安全路線的點心 */
  full?: boolean;
}

export const CELL = { w: 40, h: 38 } as const;

const FOOD_KIND: Record<string, ItemKind> = { o: 'bean', c: 'coin', B: 'bigJelly' };

/** 把一片食物攤成一顆一顆；放不滿就重複，整體置中 */
export function spread(food: Food, at: number, stretch: number): { kind: ItemKind; x: number; h: number; row: number }[] {
  const cols = food.shape[0].length;
  const [left, right] = [at + food.from * stretch, at + food.to * stretch];
  const n = Math.max(1, Math.floor((right - left) / (cols * CELL.w)));
  const start = (left + right - (n * cols - 1) * CELL.w) / 2;
  const list: { kind: ItemKind; x: number; h: number; row: number }[] = [];
  for (let i = 0; i < n * cols; i++) {
    food.shape.forEach((row, r) => {
      const kind = FOOD_KIND[row[i % cols]];
      if (kind) list.push({ kind, x: start + i * CELL.w, h: food.h + (food.shape.length - 1 - r) * CELL.h, row: r + Math.round(food.h / CELL.h) });
    });
  }
  return list;
}

// ---- 排出來的圖案 ----
const line = ['oooooooooc'];
const band = ['oooooooooooo', 'ooooocoooooo'];
const thick = ['oooooooooo', 'oooococooo', 'oooooooooo'];
const columns = ['oo..', 'oo..', 'oc..', 'oo..', 'oo..'];
const checks = ['ooo...', 'oco...', 'ooo...', '...ooo', '...oco', '...ooo'];
const wedge = ['.......oo', '......ooo', '....ooooo', '..ooooooB', '....ooooo', '......ooo', '.......oo'];
const heart = ['.oo...oo.', 'oooo.oooo', 'ooooooooo', 'ooooBoooo', '.ooooooo.', '..ooooo..', '...ooo...', '....o....'];
const fish = ['...oooo....', '.oooooooo.o', 'oo.oooooooo', 'ooooooBoooo', '.oooooooo.o', '...oooo....'];
const star = ['....o....', '...ooo...', 'ooooooooo', '.ooooooo.', '..ooBoo..', '..ooooo..', '.ooo.ooo.', '.o.....o.'];
const penguin = ['..oooo..', '.oooooo.', '.o.oo.o.', '.oocooo.', 'oo....oo', 'oo....oo', '.o....o.', '..cc.cc.'];
const cake = ['....B....', '...ooo...', '..ooooo..', '.ooooooo.', '..c.c.c..', '..ccccc..', '..c.c.c..'];
const zigzag = ['oo......', '.oo....o', '..oo..oo', '...oooo.', '....oo..'];

const stage = (id: string, tag: Tag, level: Pattern['level'], len: number, rest: Omit<Pattern, 'id' | 'tag' | 'level' | 'len'>): Pattern => ({ id, tag, level, len, ...rest });
const row = (kind: 'low' | 'pop' | 'walk' | 'hang', from: number, count: number, gap = 58): [typeof kind, number][] => Array.from({ length: count }, (_, i) => [kind, from + i * gap]);

export const STAGES: readonly Pattern[] = [
  // 整片食物：幾乎沒有障礙，上下跳來跳去吃
  stage('e1', 'feast', 1, 1320, { food: [{ shape: band, from: 170, to: 1220, h: 36, full: true }, { shape: band, from: 170, to: 1220, h: 206 }], slot: 1270 }),
  stage('e2', 'feast', 1, 1440, { food: [{ shape: heart, from: 170, to: 500, h: 36, full: true }, { shape: fish, from: 560, to: 940, h: 74, full: true }, { shape: star, from: 1000, to: 1330, h: 36, full: true }], slot: 1390 }),
  stage('e3', 'feast', 2, 1380, { food: [{ shape: columns, from: 180, to: 1280, h: 36, full: true }], slot: 1330 }),
  stage('e4', 'feast', 2, 1360, { food: [{ shape: wedge, from: 180, to: 520, h: 36, full: true }, { shape: thick, from: 540, to: 1260, h: 112, full: true }], slot: 1310 }),
  stage('e5', 'feast', 3, 1500, { platforms: [[280, 130, 380], [860, 130, 380]], food: [{ shape: line, from: 180, to: 1400, h: 36, full: true }, { shape: band, from: 290, to: 650, h: 168 }, { shape: columns, from: 690, to: 850, h: 110 }, { shape: band, from: 870, to: 1230, h: 168 }], slot: 1450 }),
  stage('e6', 'feast', 3, 1480, { obstacles: [['low', 380], ['low', 760], ['low', 1140]], food: [{ shape: line, from: 180, to: 1380, h: 36, hop: true, full: true }, { shape: band, from: 180, to: 1380, h: 206 }], slot: 1430 }),
  stage('e7', 'feast', 4, 1460, { pits: [[330, 150], [690, 150], [1050, 150]], food: [{ shape: thick, from: 200, to: 1360, h: 120, full: true }], slot: 1410 }),
  stage('e8', 'feast', 4, 1440, { food: [{ shape: checks, from: 180, to: 1340, h: 36, full: true }], slot: 1390 }),
  stage('e9', 'feast', 5, 1520, { obstacles: [['bob', 420], ['hang', 780], ['bob', 1140]], food: [{ shape: zigzag, from: 180, to: 1420, h: 60, full: true }], slot: 1470 }),
  stage('e10', 'feast', 2, 1420, { food: [{ shape: penguin, from: 170, to: 480, h: 36, full: true }, { shape: cake, from: 540, to: 880, h: 36, full: true }, { shape: penguin, from: 960, to: 1270, h: 36, full: true }], slot: 1360 }),
  stage('e11', 'feast', 6, 1560, { obstacles: [['hang', 330], ['hang', 410], ['pop', 700], ['hang', 990], ['hang', 1070], ['pop', 1340]], food: [{ shape: line, from: 180, to: 1480, h: 30, hop: true, full: true }, { shape: thick, from: 480, to: 920, h: 170 }, { shape: thick, from: 1140, to: 1480, h: 170 }], slot: 1520 }),

  // 上下好幾條路，哪條都走得過去，隨時可以換
  stage('l1', 'lanes', 1, 1280, { platforms: [[300, 115, 760]], food: [{ shape: line, from: 240, to: 1180, h: 36, full: true }, { shape: band, from: 310, to: 1050, h: 153 }], slot: 1230 }),
  stage('l2', 'lanes', 2, 1500, { platforms: [[240, 75, 130], [430, 165, 840]], obstacles: [['fly', 700], ['fly', 1060]], food: [{ shape: line, from: 380, to: 1400, h: 24, full: true }, { shape: band, from: 440, to: 1260, h: 203 }], slot: 1450 }),
  stage('l3', 'lanes', 3, 1560, { platforms: [[240, 75, 130], [430, 170, 860]], obstacles: [['low', 700, 170], ['low', 1060, 170], ['low', 640], ['fly', 1010]], food: [{ shape: line, from: 380, to: 1460, h: 30, hop: true, full: true }, { shape: band, from: 440, to: 1280, h: 206, hop: true }], slot: 1510 }),
  stage('l4', 'lanes', 4, 1520, { platforms: [[230, 75, 120], [400, 165, 860], [620, 290, 460]], obstacles: [['low', 1130, 165], ['arrow', 680], ['arrow', 760], ['arrow', 1100]], food: [{ shape: line, from: 360, to: 1420, h: 24, full: true }, { shape: line, from: 410, to: 1250, h: 203, hop: true }, { shape: ['ccocc'], from: 630, to: 1070, h: 328 }], slot: 1470 }),
  stage('l5', 'lanes', 5, 1460, { pits: [[250, 860]], platforms: [[270, 50, 230], [620, 50, 230], [440, 190, 220], [800, 190, 220]], food: [{ shape: line, from: 280, to: 490, h: 88, full: true }, { shape: line, from: 630, to: 840, h: 88, full: true }, { shape: band, from: 450, to: 650, h: 228 }, { shape: band, from: 810, to: 1010, h: 228 }], slot: 1390 }),
  stage('l6', 'lanes', 6, 1620, { platforms: [[230, 75, 120], [400, 170, 960]], obstacles: [['low', 640, 170], ['hang', 940, 170], ['low', 1220, 170], ['pop', 620], ['arrow', 900], ['arrow', 970], ['low', 1240]], food: [{ shape: line, from: 360, to: 1520, h: 30, hop: true, full: true }, { shape: line, from: 410, to: 1350, h: 206, hop: true }], slot: 1570 }),
  stage('l7', 'lanes', 3, 1420, { platforms: [[260, 110, 300], [660, 110, 300], [420, 235, 380]], obstacles: [['walk', 480], ['walk', 860]], food: [{ shape: line, from: 220, to: 1320, h: 36, hop: true, full: true }, { shape: line, from: 270, to: 400, h: 148 }, { shape: band, from: 430, to: 790, h: 273 }, { shape: line, from: 830, to: 950, h: 148 }], slot: 1370 }),

  // 走近才升起或落下的平台
  stage('i1', 'rise', 2, 1080, { rise: 'up', pits: [[270, 560]], platforms: [[300, 40, 150], [560, 40, 180]], slot: 1030 }),
  stage('i2', 'rise', 3, 1360, { rise: 'up', pits: [[260, 900]], platforms: [[280, 50, 150], [540, 130, 150], [800, 70, 190]], food: [{ shape: band, from: 540, to: 690, h: 260 }], slot: 1300 }),
  stage('i3', 'rise', 3, 1160, { rise: 'down', obstacles: row('low', 440, 8), platforms: [[300, 115, 610]], food: [{ shape: band, from: 340, to: 890, h: 153, full: true }], slot: 1100 }),
  stage('i4', 'rise', 5, 1360, { rise: 'down', obstacles: row('pop', 440, 11), platforms: [[300, 115, 330], [760, 180, 320]], food: [{ shape: band, from: 320, to: 620, h: 153, full: true }, { shape: thick, from: 780, to: 1070, h: 218, full: true }], slot: 1300 }),
  stage('i5', 'rise', 4, 1420, { rise: 'up', pits: [[260, 1000]], platforms: [[290, 40, 120], [520, 90, 120], [750, 140, 120], [980, 60, 130]], slot: 1360 }),
  stage('i6', 'rise', 6, 1620, { rise: 'up', pits: [[260, 1180]], platforms: [[280, 60, 220], [600, 150, 240], [940, 70, 290]], obstacles: [['low', 1080, 70]], food: [{ shape: band, from: 610, to: 830, h: 300 }], slot: 1560 }),
  stage('i7', 'rise', 4, 1220, { rise: 'down', obstacles: row('walk', 460, 6, 70), platforms: [[320, 115, 560]], food: [{ shape: thick, from: 350, to: 860, h: 153, full: true }], slot: 1160 }),
  stage('i8', 'rise', 2, 1200, { rise: 'down', platforms: [[300, 110, 200], [600, 200, 260]], food: [{ shape: line, from: 180, to: 1100, h: 36, full: true }, { shape: line, from: 310, to: 490, h: 148 }, { shape: thick, from: 610, to: 850, h: 238 }], slot: 1150 }),

  // 道具牆：上下都封死，要先吃到前面的道具才衝得過去
  stage('x1', 'gate', 2, 1560, { obstacles: [['low', 290]], key: { x: 290, h: 175, kind: 'giant' }, walls: [760, 900, 1040], food: [{ shape: thick, from: 640, to: 1460, h: 36, full: true }], slot: 1510 }),
  stage('x2', 'gate', 3, 1700, { key: { x: 360, h: 330, kind: 'giant' }, walls: [840, 960, 1080, 1200], food: [{ shape: columns, from: 720, to: 1600, h: 36, full: true }], slot: 1650 }),
  stage('x3', 'gate', 4, 1720, { rise: 'up', pits: [[260, 430]], platforms: [[290, 60, 260]], key: { x: 480, h: 250, kind: 'dash' }, walls: [980, 1100, 1220], food: [{ shape: thick, from: 860, to: 1620, h: 36, full: true }], slot: 1670 }),
  stage('x4', 'gate', 5, 1760, { obstacles: [['hang', 260], ['low', 520]], key: { x: 520, h: 185, kind: 'giant' }, walls: [980, 1100, 1220, 1340], food: [{ shape: thick, from: 860, to: 1660, h: 36, full: true }], slot: 1710 }),
  stage('x5', 'gate', 6, 1700, { obstacles: [['stack', 360]], key: { x: 360, h: 330, kind: 'dash' }, walls: [900, 1000, 1100, 1200], food: [{ shape: checks, from: 780, to: 1600, h: 36, full: true }], slot: 1650 }),
];
