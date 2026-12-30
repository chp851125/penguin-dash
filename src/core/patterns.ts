import type { ObstacleKind } from './obstacles';

export type Tag = 'jump' | 'slide' | 'tall' | 'pit' | 'platform' | 'bob' | 'drop' | 'mix' | 'foe';

/** 軟糖排列：line 從 x 起一直線；arc 以 x 為中心的弧線，h 為弧頂高度 */
export type Trail = readonly ['line' | 'arc', x: number, h: number, n: number];

/** 關卡片段。x 與寬度是基礎速度下的距離，速度變快時等比拉長 */
export interface Pattern {
  id: string;
  len: number;
  level: 1 | 2 | 3 | 4 | 5;
  tag: Tag;
  obstacles?: readonly (readonly [ObstacleKind, number])[];
  pits?: readonly (readonly [x: number, w: number])[];
  platforms?: readonly (readonly [x: number, h: number, w: number])[];
  trails?: readonly Trail[];
  /** 特殊道具可出現的位置 */
  slot?: readonly [x: number, h: number];
}

export const REST: Pattern = { id: 'rest', len: 420, level: 1, tag: 'jump', trails: [['line', 60, 26, 7]] };

export const PATTERNS: readonly Pattern[] = [
  // 跳
  { id: 'j1', len: 560, level: 1, tag: 'jump', obstacles: [['low', 280]], trails: [['arc', 280, 160, 7]], slot: [500, 60] },
  { id: 'j2', len: 900, level: 1, tag: 'jump', obstacles: [['low', 250], ['low', 640]], trails: [['arc', 250, 160, 7], ['arc', 640, 160, 7]], slot: [830, 60] },
  { id: 'j3', len: 640, level: 2, tag: 'jump', obstacles: [['low', 280], ['low', 335]], trails: [['arc', 307, 200, 9]], slot: [580, 60] },
  { id: 'j4', len: 1080, level: 2, tag: 'jump', obstacles: [['low', 220], ['low', 520], ['low', 820]], trails: [['arc', 220, 160, 5], ['arc', 520, 160, 5], ['arc', 820, 160, 5]], slot: [1010, 60] },
  { id: 'j5', len: 1120, level: 3, tag: 'jump', obstacles: [['low', 240], ['low', 295], ['low', 740], ['low', 795]], trails: [['arc', 267, 200, 9], ['arc', 767, 200, 9]], slot: [517, 120] },
  { id: 'j6', len: 1180, level: 5, tag: 'jump', obstacles: [['low', 230], ['low', 285], ['low', 560], ['low', 830], ['low', 885]], trails: [['arc', 257, 200, 7], ['arc', 560, 160, 5], ['arc', 857, 200, 7]], slot: [1110, 60] },
  // 滑
  { id: 's1', len: 600, level: 1, tag: 'slide', obstacles: [['hang', 300]], trails: [['line', 160, 18, 7]], slot: [540, 60] },
  { id: 's2', len: 820, level: 2, tag: 'slide', obstacles: [['hang', 280], ['hang', 430], ['hang', 580]], trails: [['line', 160, 18, 12]], slot: [770, 60] },
  { id: 's3', len: 1000, level: 2, tag: 'slide', obstacles: [['hang', 260], ['hang', 700]], trails: [['line', 170, 18, 5], ['arc', 480, 120, 5], ['line', 610, 18, 5]], slot: [930, 60] },
  { id: 's4', len: 1180, level: 3, tag: 'slide', obstacles: [['hang', 240], ['hang', 380], ['hang', 520], ['hang', 660], ['hang', 800]], trails: [['line', 130, 18, 18]], slot: [1100, 80] },
  { id: 's5', len: 1300, level: 5, tag: 'slide', obstacles: [['hang', 230], ['low', 520], ['hang', 790], ['hang', 900], ['hang', 1010]], trails: [['line', 150, 18, 4], ['arc', 520, 160, 5], ['line', 740, 18, 7]], slot: [1230, 60] },
  // 高障礙
  { id: 't1', len: 680, level: 2, tag: 'tall', obstacles: [['tall', 340]], trails: [['arc', 340, 250, 9]], slot: [620, 60] },
  { id: 't2', len: 1150, level: 3, tag: 'tall', obstacles: [['tall', 320], ['tall', 820]], trails: [['arc', 320, 250, 9], ['arc', 820, 250, 9]], slot: [570, 60] },
  { id: 't3', len: 1080, level: 3, tag: 'tall', obstacles: [['low', 240], ['tall', 700]], trails: [['arc', 240, 160, 7], ['arc', 700, 250, 9]], slot: [1020, 60] },
  { id: 't4', len: 900, level: 4, tag: 'tall', obstacles: [['tall', 360], ['tall', 425]], trails: [['arc', 392, 270, 11]], slot: [840, 60] },
  { id: 't5', len: 1420, level: 5, tag: 'tall', obstacles: [['tall', 300], ['low', 680], ['tall', 1060]], trails: [['arc', 300, 250, 8], ['arc', 680, 160, 5], ['arc', 1060, 250, 8]], slot: [1350, 60] },
  // 斷層
  { id: 'p0', len: 640, level: 1, tag: 'pit', pits: [[270, 100]], trails: [['arc', 320, 160, 7]], slot: [570, 60] },
  { id: 'p1', len: 700, level: 2, tag: 'pit', pits: [[260, 130]], trails: [['arc', 325, 170, 7]], slot: [620, 60] },
  { id: 'p2', len: 1120, level: 3, tag: 'pit', pits: [[230, 130], [660, 160]], trails: [['arc', 295, 170, 7], ['arc', 740, 180, 8]], slot: [1040, 60] },
  { id: 'p3', len: 860, level: 3, tag: 'pit', pits: [[260, 280]], trails: [['arc', 400, 250, 10]], slot: [780, 60] },
  { id: 'p4', len: 1100, level: 4, tag: 'pit', pits: [[260, 140], [700, 140]], obstacles: [['low', 540]], trails: [['arc', 330, 170, 7], ['arc', 540, 160, 5], ['arc', 770, 170, 7]], slot: [1030, 60] },
  { id: 'p5', len: 1120, level: 4, tag: 'pit', pits: [[240, 130], [510, 130], [780, 130]], trails: [['arc', 305, 160, 5], ['arc', 575, 160, 5], ['arc', 845, 160, 5]], slot: [1050, 60] },
  { id: 'p6', len: 1000, level: 3, tag: 'pit', pits: [[260, 130]], obstacles: [['hang', 680]], trails: [['arc', 325, 170, 7], ['line', 590, 18, 5]], slot: [930, 60] },
  { id: 'p7', len: 1440, level: 5, tag: 'pit', pits: [[250, 140], [880, 150]], obstacles: [['hang', 630], ['low', 1230]], trails: [['arc', 320, 170, 6], ['line', 560, 18, 4], ['arc', 955, 170, 6]], slot: [1370, 60] },
  // 平台
  { id: 'f1', len: 900, level: 1, tag: 'platform', platforms: [[300, 110, 320]], trails: [['line', 330, 140, 6], ['line', 330, 26, 6]], slot: [590, 170] },
  { id: 'f2', len: 1250, level: 2, tag: 'platform', platforms: [[280, 100, 240], [640, 180, 300]], obstacles: [['low', 800]], trails: [['line', 300, 130, 5], ['line', 660, 210, 6]], slot: [900, 240] },
  { id: 'f3', len: 1200, level: 3, tag: 'platform', pits: [[280, 620]], platforms: [[250, 60, 220], [560, 110, 260]], trails: [['line', 270, 90, 4], ['line', 580, 140, 5]], slot: [780, 170] },
  { id: 'f4', len: 1500, level: 4, tag: 'platform', pits: [[260, 960]], platforms: [[230, 60, 210], [530, 120, 210], [840, 70, 250]], trails: [['line', 250, 90, 4], ['line', 550, 150, 4], ['line', 860, 100, 5]], slot: [1000, 130] },
  { id: 'f5', len: 1560, level: 5, tag: 'platform', pits: [[260, 620], [1090, 150]], platforms: [[230, 60, 220], [540, 120, 240]], obstacles: [['low', 1400]], trails: [['line', 250, 90, 4], ['line', 560, 150, 5], ['arc', 1165, 170, 6]], slot: [700, 180] },
  // 上下浮動
  { id: 'b1', len: 760, level: 2, tag: 'bob', obstacles: [['bob', 380]], trails: [['arc', 380, 230, 9]], slot: [690, 60] },
  { id: 'b2', len: 1240, level: 4, tag: 'bob', obstacles: [['bob', 360], ['bob', 880]], trails: [['arc', 360, 230, 9], ['arc', 880, 230, 9]], slot: [620, 60] },
  { id: 'b3', len: 1180, level: 4, tag: 'bob', obstacles: [['hang', 260], ['bob', 780]], trails: [['line', 170, 18, 5], ['arc', 780, 230, 9]], slot: [1110, 60] },
  { id: 'b4', len: 1420, level: 5, tag: 'bob', obstacles: [['bob', 340], ['low', 700], ['bob', 1080]], trails: [['arc', 340, 230, 8], ['arc', 700, 160, 5], ['arc', 1080, 230, 8]], slot: [1350, 60] },
  // 從天而降
  { id: 'd1', len: 720, level: 2, tag: 'drop', obstacles: [['drop', 380]], trails: [['arc', 380, 160, 7]], slot: [650, 60] },
  { id: 'd2', len: 1160, level: 4, tag: 'drop', obstacles: [['drop', 340], ['drop', 760]], trails: [['arc', 340, 160, 7], ['arc', 760, 160, 7]], slot: [1090, 60] },
  { id: 'd3', len: 1200, level: 5, tag: 'drop', obstacles: [['drop', 320], ['drop', 375], ['hang', 800]], trails: [['arc', 347, 200, 9], ['line', 710, 18, 5]], slot: [1130, 60] },
  // 會動的敵人
  { id: 'w1', len: 700, level: 1, tag: 'foe', obstacles: [['walk', 380]], trails: [['arc', 380, 160, 7]], slot: [630, 60] },
  { id: 'w2', len: 1150, level: 2, tag: 'foe', obstacles: [['walk', 360], ['walk', 800]], trails: [['arc', 360, 160, 7], ['arc', 800, 160, 7]], slot: [1080, 60] },
  { id: 'w3', len: 1000, level: 2, tag: 'foe', obstacles: [['low', 240], ['walk', 660]], trails: [['arc', 240, 160, 7], ['arc', 660, 160, 7]], slot: [930, 60] },
  { id: 'w4', len: 1080, level: 3, tag: 'foe', pits: [[260, 130]], obstacles: [['walk', 740]], trails: [['arc', 325, 170, 7], ['arc', 740, 160, 7]], slot: [1010, 60] },
  { id: 'y1', len: 760, level: 2, tag: 'foe', obstacles: [['fly', 400]], trails: [['line', 290, 18, 6]], slot: [690, 60] },
  { id: 'y2', len: 1180, level: 3, tag: 'foe', obstacles: [['walk', 340], ['fly', 800]], trails: [['arc', 340, 160, 7], ['line', 690, 18, 6]], slot: [1110, 60] },
  { id: 'y3', len: 1380, level: 4, tag: 'foe', obstacles: [['fly', 340], ['fly', 700], ['walk', 1080]], trails: [['line', 240, 18, 5], ['line', 600, 18, 5], ['arc', 1080, 160, 7]], slot: [1310, 60] },
  { id: 'y4', len: 1060, level: 4, tag: 'foe', pits: [[260, 150]], obstacles: [['fly', 740]], trails: [['arc', 335, 180, 8], ['line', 630, 18, 6]], slot: [990, 60] },
  { id: 'y5', len: 1480, level: 5, tag: 'foe', obstacles: [['walk', 330], ['fly', 700], ['low', 960], ['walk', 1240]], trails: [['arc', 330, 160, 6], ['line', 610, 18, 5], ['arc', 1240, 160, 6]], slot: [1410, 60] },
  // 混合
  { id: 'm1', len: 1050, level: 2, tag: 'mix', obstacles: [['low', 260], ['hang', 700]], trails: [['arc', 260, 160, 7], ['line', 600, 18, 6]], slot: [980, 60] },
  { id: 'm2', len: 1050, level: 3, tag: 'mix', obstacles: [['hang', 260], ['low', 620]], trails: [['line', 160, 18, 5], ['arc', 620, 160, 7]], slot: [980, 60] },
  { id: 'm3', len: 1450, level: 4, tag: 'mix', obstacles: [['low', 240], ['hang', 620], ['tall', 1080]], trails: [['arc', 240, 160, 7], ['line', 530, 18, 5], ['arc', 1080, 250, 9]], slot: [1390, 60] },
  { id: 'm4', len: 1400, level: 5, tag: 'mix', obstacles: [['hang', 250], ['tall', 1060]], pits: [[540, 170]], trails: [['line', 160, 18, 5], ['arc', 625, 180, 8], ['arc', 1060, 250, 9]], slot: [1330, 60] },
  { id: 'm5', len: 1350, level: 5, tag: 'mix', obstacles: [['low', 240], ['low', 295], ['hang', 680], ['drop', 1060]], trails: [['arc', 267, 200, 9], ['line', 590, 18, 5], ['arc', 1060, 160, 7]], slot: [1290, 60] },
];

/** 軟糖間距（基礎速度下的 px） */
export const TRAIL_GAP = 44;

export function trailPoints([shape, x, h, n]: Trail): { x: number; h: number }[] {
  return Array.from({ length: n }, (_, i) => {
    if (shape === 'line') return { x: x + i * TRAIL_GAP, h };
    const u = n === 1 ? 0 : (i / (n - 1)) * 2 - 1;
    return { x: x + (u * (n - 1) * TRAIL_GAP) / 2, h: 40 + (h - 40) * (1 - u * u) };
  });
}
