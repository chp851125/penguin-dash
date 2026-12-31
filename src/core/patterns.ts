import { OBSTACLE_BOX, type ObstacleKind } from './obstacles';

export type Tag = 'jump' | 'slide' | 'tall' | 'stack' | 'pit' | 'platform' | 'bob' | 'drop' | 'mix' | 'foe' | 'gap' | 'swarm' | 'roll' | 'pop';

/** 軟糖排列：line 從 x 起一直線；arc 以 x 為中心的弧線，h 為弧頂高度 */
export type Trail = readonly ['line' | 'arc', x: number, h: number, n: number];

/** 關卡片段。x 與寬度是基礎速度下的距離，速度變快時等比拉長 */
export interface Pattern {
  id: string;
  len: number;
  /** 第 6 級只在速度到頂後出現 */
  level: 1 | 2 | 3 | 4 | 5 | 6;
  tag: Tag;
  /** 第三個數字是離地高度，用在平台上或高空 */
  obstacles?: readonly (readonly [ObstacleKind, x: number, up?: number])[];
  pits?: readonly (readonly [x: number, w: number])[];
  platforms?: readonly (readonly [x: number, h: number, w: number])[];
  trails?: readonly Trail[];
  /** 特殊道具可出現的位置 */
  slot?: readonly [x: number, h: number];
}

/** 軟糖間距（基礎速度下的 px） */
export const TRAIL_GAP = 44;

export const REST: Pattern = { id: 'rest', len: 340, level: 1, tag: 'jump', trails: [['line', 60, 26, 7]] };

/** 手排的片段。實際使用前會先由 tighten 縮短空檔 */
const DRAFTS: readonly Pattern[] = [
  // 跳
  { id: 'j1', len: 560, level: 1, tag: 'jump', obstacles: [['low', 280]], trails: [['arc', 280, 160, 7]], slot: [500, 60] },
  { id: 'j2', len: 900, level: 1, tag: 'jump', obstacles: [['low', 250], ['low', 640]], trails: [['arc', 250, 160, 7], ['arc', 640, 160, 7]], slot: [830, 60] },
  { id: 'j3', len: 640, level: 2, tag: 'jump', obstacles: [['low', 280], ['low', 335]], trails: [['arc', 307, 200, 9]], slot: [580, 60] },
  { id: 'j4', len: 1080, level: 2, tag: 'jump', obstacles: [['low', 220], ['low', 520], ['low', 820]], trails: [['arc', 220, 160, 5], ['arc', 520, 160, 5], ['arc', 820, 160, 5]], slot: [1010, 60] },
  { id: 'j5', len: 1120, level: 3, tag: 'jump', obstacles: [['low', 240], ['low', 295], ['low', 740], ['low', 795]], trails: [['arc', 267, 200, 9], ['arc', 767, 200, 9]], slot: [517, 120] },
  { id: 'j6', len: 1180, level: 5, tag: 'jump', obstacles: [['low', 230], ['low', 285], ['low', 560], ['low', 830], ['low', 885]], trails: [['arc', 257, 200, 7], ['arc', 560, 160, 5], ['arc', 857, 200, 7]], slot: [1110, 60] },
  { id: 'j7', len: 1350, level: 4, tag: 'jump', obstacles: [['low', 240], ['low', 490], ['low', 740], ['low', 990]], trails: [['arc', 240, 160, 5], ['arc', 490, 160, 5], ['arc', 740, 160, 5], ['arc', 990, 160, 5]], slot: [1130, 60] },
  { id: 'j8', len: 820, level: 4, tag: 'jump', obstacles: [['low', 300], ['low', 355], ['low', 410]], trails: [['arc', 355, 240, 10]], slot: [750, 60] },
  // 滑
  { id: 's1', len: 600, level: 1, tag: 'slide', obstacles: [['hang', 300]], trails: [['line', 160, 18, 7]], slot: [540, 60] },
  { id: 's2', len: 820, level: 2, tag: 'slide', obstacles: [['hang', 280], ['hang', 430], ['hang', 580]], trails: [['line', 160, 18, 12]], slot: [770, 60] },
  { id: 's3', len: 1000, level: 2, tag: 'slide', obstacles: [['hang', 260], ['hang', 700]], trails: [['line', 170, 18, 5], ['arc', 480, 120, 5], ['line', 610, 18, 5]], slot: [930, 60] },
  { id: 's4', len: 1180, level: 3, tag: 'slide', obstacles: [['hang', 240], ['hang', 380], ['hang', 520], ['hang', 660], ['hang', 800]], trails: [['line', 130, 18, 18]], slot: [1100, 80] },
  { id: 's5', len: 1300, level: 5, tag: 'slide', obstacles: [['hang', 230], ['low', 520], ['hang', 790], ['hang', 900], ['hang', 1010]], trails: [['line', 150, 18, 4], ['arc', 520, 160, 5], ['line', 740, 18, 7]], slot: [1230, 60] },
  { id: 's6', len: 1220, level: 4, tag: 'slide', obstacles: [['hang', 250], ['low', 500], ['hang', 750], ['low', 1000]], trails: [['line', 170, 18, 4], ['arc', 500, 160, 5], ['line', 670, 18, 4], ['arc', 1000, 160, 5]], slot: [1150, 60] },
  { id: 's7', len: 1240, level: 5, tag: 'slide', obstacles: [['hang', 240], ['hang', 350], ['tall', 680], ['hang', 1010]], trails: [['line', 170, 18, 6], ['arc', 680, 250, 8], ['line', 940, 18, 4]], slot: [1170, 60] },
  // 高障礙
  { id: 't1', len: 680, level: 2, tag: 'tall', obstacles: [['tall', 340]], trails: [['arc', 340, 250, 9]], slot: [620, 60] },
  { id: 't2', len: 1220, level: 3, tag: 'tall', obstacles: [['tall', 320], ['tall', 870]], trails: [['arc', 320, 250, 9], ['arc', 870, 250, 9]], slot: [570, 60] },
  { id: 't3', len: 1080, level: 3, tag: 'tall', obstacles: [['low', 240], ['tall', 700]], trails: [['arc', 240, 160, 7], ['arc', 700, 250, 9]], slot: [1020, 60] },
  { id: 't4', len: 900, level: 4, tag: 'tall', obstacles: [['tall', 360], ['tall', 425]], trails: [['arc', 392, 270, 11]], slot: [840, 60] },
  { id: 't5', len: 1420, level: 5, tag: 'tall', obstacles: [['tall', 300], ['low', 680], ['tall', 1060]], trails: [['arc', 300, 250, 8], ['arc', 680, 160, 5], ['arc', 1060, 250, 8]], slot: [1350, 60] },
  { id: 't6', len: 1000, level: 4, tag: 'tall', obstacles: [['tall', 320], ['hang', 660]], trails: [['arc', 320, 250, 9], ['line', 580, 18, 5]], slot: [930, 60] },
  { id: 't7', len: 1080, level: 5, tag: 'tall', obstacles: [['tall', 310]], pits: [[620, 190]], trails: [['arc', 310, 250, 9], ['arc', 715, 180, 7]], slot: [1010, 60] },
  // 斷層
  { id: 'p0', len: 640, level: 1, tag: 'pit', pits: [[270, 100]], trails: [['arc', 320, 160, 7]], slot: [570, 60] },
  { id: 'p1', len: 700, level: 2, tag: 'pit', pits: [[260, 165]], trails: [['arc', 342, 170, 7]], slot: [620, 60] },
  { id: 'p2', len: 1250, level: 3, tag: 'pit', pits: [[230, 165], [650, 190]], trails: [['arc', 295, 170, 7], ['arc', 740, 180, 8]], slot: [1040, 60] },
  { id: 'p3', len: 860, level: 3, tag: 'pit', pits: [[250, 320]], trails: [['arc', 400, 250, 10]], slot: [780, 60] },
  { id: 'p4', len: 1100, level: 4, tag: 'pit', pits: [[250, 165], [690, 165]], obstacles: [['low', 540]], trails: [['arc', 330, 170, 7], ['arc', 540, 160, 5], ['arc', 770, 170, 7]], slot: [1030, 60] },
  { id: 'p5', len: 1120, level: 4, tag: 'pit', pits: [[230, 155], [500, 155], [770, 155]], trails: [['arc', 305, 160, 5], ['arc', 575, 160, 5], ['arc', 845, 160, 5]], slot: [1050, 60] },
  { id: 'p6', len: 1000, level: 3, tag: 'pit', pits: [[250, 165]], obstacles: [['hang', 650]], trails: [['arc', 325, 170, 7], ['line', 590, 18, 5]], slot: [930, 60] },
  { id: 'p7', len: 1440, level: 5, tag: 'pit', pits: [[240, 180], [860, 185]], obstacles: [['hang', 630], ['low', 1230]], trails: [['arc', 320, 170, 6], ['line', 560, 18, 4], ['arc', 955, 170, 6]], slot: [1370, 60] },
  { id: 'p8', len: 1180, level: 5, tag: 'pit', pits: [[230, 170], [510, 170], [790, 170]], trails: [['arc', 315, 170, 5], ['arc', 595, 170, 5], ['arc', 875, 170, 5]], slot: [1110, 60] },
  { id: 'p9', len: 1080, level: 4, tag: 'pit', pits: [[250, 330]], obstacles: [['low', 830]], trails: [['arc', 415, 250, 10], ['arc', 830, 160, 5]], slot: [1010, 60] },
  { id: 'p10', len: 860, level: 3, tag: 'pit', pits: [[340, 150]], obstacles: [['low', 260]], trails: [['arc', 370, 240, 9]], slot: [790, 60] },
  { id: 'p11', len: 920, level: 4, tag: 'pit', pits: [[240, 170]], obstacles: [['hang', 580]], trails: [['arc', 325, 170, 7], ['line', 500, 18, 4]], slot: [850, 60] },
  { id: 'p12', len: 1240, level: 5, tag: 'pit', pits: [[240, 180], [560, 320]], trails: [['arc', 330, 170, 6], ['arc', 720, 250, 9]], slot: [1170, 60] },
  // 平台
  { id: 'f1', len: 900, level: 1, tag: 'platform', platforms: [[300, 110, 320]], trails: [['line', 330, 140, 6], ['line', 330, 26, 6]], slot: [590, 170] },
  { id: 'f2', len: 1250, level: 2, tag: 'platform', platforms: [[280, 100, 240], [640, 180, 300]], obstacles: [['low', 800]], trails: [['line', 300, 130, 5], ['line', 660, 210, 6]], slot: [900, 240] },
  { id: 'f3', len: 1200, level: 3, tag: 'platform', pits: [[280, 620]], platforms: [[250, 60, 220], [560, 110, 260]], trails: [['line', 270, 90, 4], ['line', 580, 140, 5]], slot: [780, 170] },
  { id: 'f4', len: 1580, level: 4, tag: 'platform', pits: [[260, 960]], platforms: [[230, 60, 210], [530, 120, 210], [840, 70, 250]], trails: [['line', 250, 90, 4], ['line', 550, 150, 4], ['line', 860, 100, 5]], slot: [1000, 130] },
  { id: 'f5', len: 1740, level: 5, tag: 'platform', pits: [[260, 620], [1090, 150]], platforms: [[230, 60, 220], [540, 120, 240]], obstacles: [['low', 1400]], trails: [['line', 250, 90, 4], ['line', 560, 150, 5], ['arc', 1165, 170, 6]], slot: [700, 180] },
  { id: 'f6', len: 1100, level: 3, tag: 'platform', platforms: [[280, 105, 480]], obstacles: [['low', 420], ['low', 475], ['low', 660]], trails: [['line', 310, 135, 9]], slot: [720, 170] },
  { id: 'f7', len: 1500, level: 5, tag: 'platform', pits: [[250, 960]], platforms: [[290, 60, 130], [560, 90, 130], [830, 60, 130], [1070, 40, 120]], trails: [['line', 300, 90, 3], ['line', 570, 120, 3], ['line', 840, 90, 3], ['line', 1080, 70, 3]], slot: [890, 150] },
  { id: 'f8', len: 1480, level: 4, tag: 'platform', pits: [[260, 660]], platforms: [[230, 70, 180], [540, 140, 180], [800, 60, 160]], obstacles: [['low', 1130]], trails: [['line', 250, 100, 3], ['line', 560, 170, 3], ['line', 810, 90, 3]], slot: [640, 210] },
  // 上下浮動
  { id: 'b1', len: 760, level: 2, tag: 'bob', obstacles: [['bob', 380]], trails: [['arc', 380, 230, 9]], slot: [690, 60] },
  { id: 'b2', len: 1240, level: 4, tag: 'bob', obstacles: [['bob', 360], ['bob', 880]], trails: [['arc', 360, 230, 9], ['arc', 880, 230, 9]], slot: [620, 60] },
  { id: 'b3', len: 1180, level: 4, tag: 'bob', obstacles: [['hang', 260], ['bob', 780]], trails: [['line', 170, 18, 5], ['arc', 780, 230, 9]], slot: [1110, 60] },
  { id: 'b4', len: 1420, level: 5, tag: 'bob', obstacles: [['bob', 340], ['low', 700], ['bob', 1080]], trails: [['arc', 340, 230, 8], ['arc', 700, 160, 5], ['arc', 1080, 230, 8]], slot: [1350, 60] },
  { id: 'b5', len: 1080, level: 5, tag: 'bob', obstacles: [['bob', 340], ['bob', 720]], pits: [[470, 120]], trails: [['arc', 340, 230, 7], ['arc', 720, 230, 7]], slot: [1010, 60] },
  // 從天而降
  { id: 'd1', len: 720, level: 2, tag: 'drop', obstacles: [['drop', 380]], trails: [['arc', 380, 160, 7]], slot: [650, 60] },
  { id: 'd2', len: 1160, level: 4, tag: 'drop', obstacles: [['drop', 340], ['drop', 760]], trails: [['arc', 340, 160, 7], ['arc', 760, 160, 7]], slot: [1090, 60] },
  { id: 'd3', len: 1200, level: 5, tag: 'drop', obstacles: [['drop', 320], ['drop', 375], ['hang', 800]], trails: [['arc', 347, 200, 9], ['line', 710, 18, 5]], slot: [1130, 60] },
  { id: 'd4', len: 1220, level: 4, tag: 'drop', obstacles: [['drop', 320], ['hang', 600], ['drop', 900]], trails: [['arc', 320, 160, 5], ['line', 520, 18, 4], ['arc', 900, 160, 6]], slot: [1150, 60] },
  { id: 'd5', len: 1100, level: 3, tag: 'drop', obstacles: [['drop', 340]], pits: [[650, 170]], trails: [['arc', 340, 160, 7], ['arc', 735, 170, 7]], slot: [1030, 60] },
  // 會動的敵人
  { id: 'w1', len: 700, level: 1, tag: 'foe', obstacles: [['walk', 380]], trails: [['arc', 380, 160, 7]], slot: [630, 60] },
  { id: 'w2', len: 1150, level: 2, tag: 'foe', obstacles: [['walk', 360], ['walk', 800]], trails: [['arc', 360, 160, 7], ['arc', 800, 160, 7]], slot: [1080, 60] },
  { id: 'w3', len: 1000, level: 2, tag: 'foe', obstacles: [['low', 240], ['walk', 660]], trails: [['arc', 240, 160, 7], ['arc', 660, 160, 7]], slot: [930, 60] },
  { id: 'w4', len: 1080, level: 3, tag: 'foe', pits: [[250, 160]], obstacles: [['walk', 740]], trails: [['arc', 325, 170, 7], ['arc', 740, 160, 7]], slot: [1010, 60] },
  { id: 'y1', len: 760, level: 2, tag: 'foe', obstacles: [['fly', 400]], trails: [['line', 290, 18, 6]], slot: [690, 60] },
  { id: 'y2', len: 1180, level: 3, tag: 'foe', obstacles: [['walk', 340], ['fly', 800]], trails: [['arc', 340, 160, 7], ['line', 690, 18, 6]], slot: [1110, 60] },
  { id: 'y3', len: 1380, level: 4, tag: 'foe', obstacles: [['fly', 340], ['fly', 700], ['walk', 1080]], trails: [['line', 240, 18, 5], ['line', 600, 18, 5], ['arc', 1080, 160, 7]], slot: [1310, 60] },
  { id: 'y4', len: 1060, level: 4, tag: 'foe', pits: [[250, 180]], obstacles: [['fly', 740]], trails: [['arc', 335, 180, 8], ['line', 630, 18, 6]], slot: [990, 60] },
  { id: 'y5', len: 1560, level: 5, tag: 'foe', obstacles: [['walk', 330], ['fly', 700], ['low', 960], ['walk', 1240]], trails: [['arc', 330, 160, 6], ['line', 610, 18, 5], ['arc', 1240, 160, 6]], slot: [1410, 60] },
  { id: 'w5', len: 1080, level: 4, tag: 'foe', obstacles: [['walk', 340], ['walk', 395], ['fly', 760]], trails: [['arc', 367, 200, 8], ['line', 670, 18, 5]], slot: [1010, 60] },
  { id: 'y6', len: 1360, level: 5, tag: 'foe', obstacles: [['fly', 330], ['low', 590], ['fly', 880]], pits: [[1010, 130]], trails: [['line', 240, 18, 4], ['arc', 590, 160, 5], ['line', 790, 18, 4]], slot: [1200, 60] },
  // 混合
  { id: 'm1', len: 1050, level: 2, tag: 'mix', obstacles: [['low', 260], ['hang', 700]], trails: [['arc', 260, 160, 7], ['line', 600, 18, 6]], slot: [980, 60] },
  { id: 'm2', len: 1050, level: 3, tag: 'mix', obstacles: [['hang', 260], ['low', 620]], trails: [['line', 160, 18, 5], ['arc', 620, 160, 7]], slot: [980, 60] },
  { id: 'm3', len: 1450, level: 4, tag: 'mix', obstacles: [['low', 240], ['hang', 620], ['tall', 1080]], trails: [['arc', 240, 160, 7], ['line', 530, 18, 5], ['arc', 1080, 250, 9]], slot: [1390, 60] },
  { id: 'm4', len: 1470, level: 5, tag: 'mix', obstacles: [['hang', 250], ['tall', 1060]], pits: [[540, 170]], trails: [['line', 160, 18, 5], ['arc', 625, 180, 8], ['arc', 1060, 250, 9]], slot: [1330, 60] },
  { id: 'm5', len: 1350, level: 5, tag: 'mix', obstacles: [['low', 240], ['low', 295], ['hang', 680], ['drop', 1060]], trails: [['arc', 267, 200, 9], ['line', 590, 18, 5], ['arc', 1060, 160, 7]], slot: [1290, 60] },
  { id: 'm6', len: 1080, level: 4, tag: 'mix', obstacles: [['low', 250], ['hang', 510], ['low', 780]], trails: [['arc', 250, 160, 5], ['line', 430, 18, 4], ['arc', 780, 160, 5]], slot: [1010, 60] },
  { id: 'm7', len: 1300, level: 5, tag: 'mix', obstacles: [['tall', 300], ['hang', 630]], pits: [[850, 190]], trails: [['arc', 300, 250, 8], ['line', 550, 18, 4], ['arc', 945, 180, 7]], slot: [1230, 60] },
  { id: 'm8', len: 1220, level: 4, tag: 'mix', obstacles: [['low', 560], ['hang', 850]], pits: [[240, 170]], trails: [['arc', 325, 170, 6], ['arc', 560, 160, 5], ['line', 770, 18, 4]], slot: [1150, 60] },
  // 窄縫：上下都有東西，只能輕輕跳一下，或在很短的空檔裡換動作
  { id: 'g1', len: 660, level: 1, tag: 'gap', obstacles: [['low', 320], ['ceil', 320]], trails: [['arc', 320, 150, 7]], slot: [590, 60] },
  { id: 'g2', len: 980, level: 2, tag: 'gap', obstacles: [['low', 280], ['ceil', 280], ['low', 650], ['ceil', 650]], trails: [['arc', 280, 150, 5], ['arc', 650, 150, 5]], slot: [900, 60] },
  { id: 'g3', len: 760, level: 3, tag: 'gap', obstacles: [['pop', 340], ['ceil', 340]], trails: [['arc', 340, 150, 7]], slot: [690, 60] },
  { id: 'g4', len: 1180, level: 4, tag: 'gap', obstacles: [['ceil', 250], ['low', 300], ['ceil', 350], ['hang', 620], ['low', 880], ['ceil', 880]], trails: [['arc', 300, 150, 5], ['line', 530, 18, 5], ['arc', 880, 150, 5]], slot: [1110, 60] },
  { id: 'g5', len: 1240, level: 4, tag: 'gap', obstacles: [['hang', 250], ['hang', 330], ['pop', 620], ['ceil', 620], ['hang', 900], ['hang', 980]], trails: [['line', 160, 18, 6], ['arc', 620, 150, 5], ['line', 810, 18, 6]], slot: [1170, 60] },
  { id: 'g6', len: 1260, level: 5, tag: 'gap', obstacles: [['ceil', 240], ['low', 290], ['ceil', 540], ['pop', 560], ['ceil', 810], ['low', 850], ['low', 905]], trails: [['arc', 290, 150, 5], ['arc', 560, 150, 5], ['arc', 877, 150, 5]], slot: [1190, 60] },
  { id: 'g7', len: 1080, level: 3, tag: 'gap', obstacles: [['ceil', 340], ['hang', 680]], pits: [[270, 150]], trails: [['arc', 345, 150, 6], ['line', 590, 18, 5]], slot: [1010, 60] },
  { id: 'g8', len: 1180, level: 5, tag: 'gap', obstacles: [['hang', 240], ['ceil', 545], ['hang', 800], ['hang', 870]], pits: [[470, 150]], trails: [['line', 150, 18, 5], ['arc', 545, 150, 5], ['line', 710, 18, 6]], slot: [1110, 60] },
  { id: 'g9', len: 1000, level: 4, tag: 'gap', obstacles: [['ceil', 290], ['low', 330], ['low', 385], ['ceil', 420], ['hang', 690]], trails: [['arc', 357, 150, 7], ['line', 600, 18, 5]], slot: [930, 60] },
  // 一陣亂飛：很快的東西成群飛來，高的只要不二段跳就碰不到
  { id: 'v1', len: 760, level: 1, tag: 'swarm', obstacles: [['dart', 380], ['arrow', 430, 190]], trails: [['arc', 380, 150, 6]], slot: [690, 60] },
  { id: 'v2', len: 900, level: 2, tag: 'swarm', obstacles: [['arrow', 360], ['arrow', 440], ['arrow', 520]], trails: [['line', 270, 18, 8]], slot: [830, 60] },
  { id: 'v3', len: 1000, level: 2, tag: 'swarm', obstacles: [['dart', 330], ['arrow', 380, 200], ['dart', 660], ['arrow', 720, 200]], trails: [['arc', 330, 150, 5], ['arc', 660, 150, 5]], slot: [930, 60] },
  { id: 'v4', len: 1180, level: 3, tag: 'swarm', obstacles: [['dart', 320], ['arrow', 360, 195], ['arrow', 600], ['arrow', 670], ['arrow', 700, 190], ['dart', 930]], trails: [['arc', 320, 150, 5], ['line', 520, 18, 6], ['arc', 930, 150, 5]], slot: [1110, 60] },
  { id: 'v5', len: 1220, level: 4, tag: 'swarm', obstacles: [['arrow', 320], ['arrow', 380], ['dart', 630], ['dart', 685], ['arrow', 650, 215], ['arrow', 950], ['arrow', 1010]], trails: [['line', 230, 18, 5], ['arc', 657, 150, 5], ['line', 860, 18, 5]], slot: [1150, 60] },
  { id: 'v6', len: 1360, level: 5, tag: 'swarm', obstacles: [['dart', 300], ['arrow', 330, 190], ['dart', 560], ['arrow', 600, 190], ['arrow', 820], ['arrow', 880], ['arrow', 940], ['dart', 1180]], trails: [['arc', 300, 150, 5], ['arc', 560, 150, 5], ['line', 740, 18, 6], ['arc', 1180, 150, 5]], slot: [1300, 60] },
  { id: 'v7', len: 1300, level: 5, tag: 'swarm', obstacles: [['arrow', 300], ['dart', 545], ['arrow', 800], ['dart', 1040], ['arrow', 420, 190], ['arrow', 560, 190], ['arrow', 680, 190], ['arrow', 920, 190], ['arrow', 1070, 190]], trails: [['line', 210, 18, 5], ['arc', 545, 150, 5], ['line', 710, 18, 5], ['arc', 1040, 150, 5]], slot: [1220, 60] },
  { id: 'v8', len: 1120, level: 3, tag: 'swarm', obstacles: [['dart', 330], ['dart', 385], ['arrow', 360, 215], ['arrow', 720], ['arrow', 800, 190]], trails: [['arc', 357, 150, 6], ['line', 630, 18, 5]], slot: [1050, 60] },
  { id: 'v9', len: 1240, level: 4, tag: 'swarm', obstacles: [['dart', 320], ['arrow', 360, 190], ['arrow', 950], ['arrow', 1010]], pits: [[590, 150]], trails: [['arc', 320, 150, 5], ['arc', 665, 160, 5], ['line', 870, 18, 5]], slot: [1170, 60] },
  // 滾過來的大球：太寬，抓準最高點，或直接二段跳
  { id: 'r1', len: 760, level: 1, tag: 'roll', obstacles: [['roll', 400]], trails: [['arc', 400, 200, 8]], slot: [690, 60] },
  { id: 'r2', len: 1240, level: 3, tag: 'roll', obstacles: [['roll', 360], ['roll', 840]], trails: [['arc', 360, 200, 7], ['arc', 840, 200, 7]], slot: [1170, 60] },
  { id: 'r3', len: 1160, level: 3, tag: 'roll', obstacles: [['roll', 360], ['hang', 760]], trails: [['arc', 360, 200, 7], ['line', 670, 18, 5]], slot: [1090, 60] },
  { id: 'r4', len: 1140, level: 4, tag: 'roll', obstacles: [['low', 240], ['roll', 640]], trails: [['arc', 240, 160, 5], ['arc', 640, 200, 7]], slot: [1070, 60] },
  { id: 'r5', len: 1200, level: 4, tag: 'roll', obstacles: [['roll', 360]], pits: [[720, 180]], trails: [['arc', 360, 200, 7], ['arc', 810, 180, 7]], slot: [1130, 60] },
  { id: 'r6', len: 1480, level: 5, tag: 'roll', obstacles: [['roll', 340], ['roll', 720], ['roll', 1100]], trails: [['arc', 340, 200, 6], ['arc', 720, 200, 6], ['arc', 1100, 200, 6]], slot: [1410, 60] },
  { id: 'r7', len: 1240, level: 5, tag: 'roll', obstacles: [['roll', 340], ['roll', 420], ['hang', 850]], trails: [['arc', 380, 250, 9], ['line', 760, 18, 5]], slot: [1170, 60] },
  // 從地上冒出來
  { id: 'u1', len: 700, level: 1, tag: 'pop', obstacles: [['pop', 360]], trails: [['arc', 360, 180, 7]], slot: [630, 60] },
  { id: 'u2', len: 1060, level: 2, tag: 'pop', obstacles: [['pop', 320], ['pop', 680]], trails: [['arc', 320, 180, 6], ['arc', 680, 180, 6]], slot: [990, 60] },
  { id: 'u3', len: 860, level: 3, tag: 'pop', obstacles: [['pop', 340], ['pop', 395], ['pop', 450]], trails: [['arc', 395, 240, 9]], slot: [790, 60] },
  { id: 'u4', len: 1160, level: 4, tag: 'pop', obstacles: [['pop', 310], ['hang', 580], ['pop', 860]], trails: [['arc', 310, 180, 5], ['line', 490, 18, 5], ['arc', 860, 180, 5]], slot: [1090, 60] },
  { id: 'u5', len: 1100, level: 3, tag: 'pop', obstacles: [['pop', 320]], pits: [[620, 170]], trails: [['arc', 320, 180, 6], ['arc', 705, 170, 6]], slot: [1030, 60] },
  { id: 'u6', len: 1280, level: 5, tag: 'pop', obstacles: [['pop', 300], ['pop', 355], ['pop', 640], ['pop', 920], ['pop', 975]], trails: [['arc', 327, 220, 6], ['arc', 640, 180, 5], ['arc', 947, 220, 6]], slot: [1210, 60] },
  { id: 'u7', len: 1240, level: 4, tag: 'pop', obstacles: [['hang', 250], ['pop', 540], ['pop', 595], ['hang', 900]], trails: [['line', 160, 18, 5], ['arc', 567, 220, 7], ['line', 810, 18, 5]], slot: [1170, 60] },
  // 平台上也有障礙
  { id: 'f9', len: 1180, level: 3, tag: 'platform', obstacles: [['low', 560, 100]], platforms: [[290, 100, 540]], trails: [['line', 310, 130, 4], ['arc', 560, 260, 5]], slot: [760, 170] },
  { id: 'f10', len: 1340, level: 4, tag: 'platform', obstacles: [['low', 480, 80], ['hang', 760, 80]], pits: [[270, 760]], platforms: [[240, 80, 780]], trails: [['arc', 480, 240, 5], ['line', 680, 98, 5]], slot: [1260, 60] },
  { id: 'f11', len: 1420, level: 5, tag: 'platform', obstacles: [['low', 420, 70], ['low', 870, 120]], pits: [[260, 860]], platforms: [[230, 70, 360], [690, 120, 400]], trails: [['arc', 420, 230, 5], ['arc', 870, 280, 5]], slot: [1350, 60] },
  // 兩層疊高：一定要二段跳
  { id: 'k1', len: 760, level: 2, tag: 'stack', obstacles: [['stack', 380]], trails: [['arc', 380, 285, 9]], slot: [690, 60] },
  { id: 'k2', len: 1100, level: 2, tag: 'stack', obstacles: [['low', 260], ['stack', 700]], trails: [['arc', 260, 160, 5], ['arc', 700, 285, 9]], slot: [1030, 60] },
  { id: 'k3', len: 1080, level: 3, tag: 'stack', obstacles: [['stack', 340], ['hang', 740]], trails: [['arc', 340, 285, 8], ['line', 660, 18, 5]], slot: [1010, 60] },
  { id: 'k4', len: 1220, level: 3, tag: 'stack', obstacles: [['stack', 340], ['stack', 840]], trails: [['arc', 340, 285, 8], ['arc', 840, 285, 8]], slot: [1150, 60] },
  { id: 'k5', len: 1100, level: 4, tag: 'stack', obstacles: [['stack', 740]], pits: [[250, 165]], trails: [['arc', 330, 170, 6], ['arc', 740, 285, 8]], slot: [1030, 60] },
  { id: 'k6', len: 1150, level: 4, tag: 'stack', obstacles: [['walk', 340], ['stack', 800]], trails: [['arc', 340, 160, 5], ['arc', 800, 285, 8]], slot: [1080, 60] },
  { id: 'k7', len: 1500, level: 5, tag: 'stack', obstacles: [['stack', 340], ['low', 720], ['stack', 1140]], trails: [['arc', 340, 285, 7], ['arc', 720, 160, 5], ['arc', 1140, 285, 7]], slot: [1430, 60] },
  { id: 'k8', len: 1400, level: 5, tag: 'stack', obstacles: [['hang', 250], ['stack', 640], ['hang', 1040], ['hang', 1130]], trails: [['line', 170, 18, 5], ['arc', 640, 285, 7], ['line', 960, 18, 6]], slot: [1330, 60] },
];

/** 要蹲下的障礙，以及各種要跳的障礙的引導線高度 */
const DUCK: readonly ObstacleKind[] = ['hang', 'fly', 'arrow'];
const HOP: Partial<Record<ObstacleKind, number>> = { tall: 250, bob: 230, stack: 285, roll: 200, pop: 180 };

/** 第 6 級片段：速度到頂後才出現，一段裡的障礙更多、動作換得更勤。點心引導線由障礙推算 */
function hard(id: string, tag: Tag, len: number, obstacles: NonNullable<Pattern['obstacles']>, { pits, platforms }: Pick<Pattern, 'pits' | 'platforms'> = {}): Pattern {
  const trails: Trail[] = [];
  const ground = obstacles.filter(([kind, , up]) => !up && kind !== 'ceil');
  for (let i = 0; i < ground.length; i++) {
    const [kind, from] = ground[i];
    const duck = DUCK.includes(kind);
    let to = from;
    // 靠得很近的同類障礙一次躲過
    while (i + 1 < ground.length && DUCK.includes(ground[i + 1][0]) === duck && ground[i + 1][1] - to < 100) to = ground[++i][1];
    if (duck) trails.push(['line', from - 80, 18, 4 + Math.round((to - from) / TRAIL_GAP)]);
    else {
      const capped = obstacles.some(([k, x]) => k === 'ceil' && Math.abs(x - from) < 100);
      trails.push(['arc', (from + to) / 2, capped ? 150 : Math.max(HOP[kind] ?? 160, to > from ? 220 : 0), 5]);
    }
  }
  if (!platforms) pits?.forEach(([x, w]) => trails.push(['arc', x + w / 2, w > 250 ? 250 : 170, 5]));
  platforms?.forEach(([x, h, w]) => trails.push(['line', x + 20, h + 30, Math.floor((w - 40) / TRAIL_GAP) + 1]));
  return { id, len, level: 6, tag, obstacles, pits, platforms, trails, slot: [len - 70, 60] };
}

const HARD: readonly Pattern[] = [
  hard('j9', 'jump', 1210, [['low', 230], ['low', 285], ['low', 500], ['low', 555], ['low', 780], ['low', 835], ['low', 1050]]),
  hard('j10', 'jump', 1060, [['low', 240], ['low', 295], ['pop', 520], ['low', 760], ['low', 815], ['low', 870]]),
  hard('s8', 'slide', 1440, [['hang', 240], ['hang', 320], ['low', 540], ['hang', 760], ['hang', 840], ['low', 1060], ['hang', 1280]]),
  hard('s9', 'slide', 1490, [['hang', 240], ['hang', 330], ['pop', 620], ['hang', 900], ['hang', 990], ['dart', 1270], ['dart', 1325]]),
  hard('t8', 'tall', 1490, [['tall', 300], ['hang', 620], ['hang', 700], ['tall', 1000], ['low', 1270], ['low', 1325]]),
  hard('t9', 'tall', 1580, [['tall', 300], ['tall', 365], ['hang', 860], ['hang', 940], ['hang', 1020], ['tall', 1400]]),
  hard('p13', 'pit', 1520, [['hang', 600], ['hang', 680], ['hang', 1260], ['hang', 1340]], { pits: [[240, 170], [880, 180]] }),
  hard('p14', 'pit', 1500, [['low', 850], ['low', 905]], { pits: [[240, 165], [520, 165], [1090, 250]] }),
  hard('f12', 'platform', 1300, [['low', 420, 80], ['hang', 640, 80], ['low', 860, 80], ['low', 1130]], { pits: [[280, 640]], platforms: [[250, 80, 700]] }),
  hard('f13', 'platform', 1420, [['low', 400, 70], ['low', 790, 130]], { pits: [[260, 900]], platforms: [[230, 70, 300], [620, 130, 280], [970, 60, 260]] }),
  hard('b6', 'bob', 1280, [['bob', 330], ['hang', 660], ['hang', 740], ['hang', 820], ['bob', 1120]]),
  hard('b7', 'bob', 1400, [['bob', 330], ['low', 600], ['low', 655], ['hang', 890], ['hang', 970], ['bob', 1250]]),
  hard('d6', 'drop', 1220, [['drop', 320], ['drop', 375], ['hang', 650], ['hang', 730], ['drop', 1000], ['drop', 1055]]),
  hard('d7', 'drop', 1560, [['drop', 320], ['hang', 570], ['hang', 650], ['low', 880], ['drop', 1130], ['drop', 1185], ['hang', 1400]]),
  hard('w6', 'foe', 1420, [['walk', 330], ['walk', 385], ['fly', 670], ['walk', 930], ['walk', 985], ['fly', 1270]]),
  hard('w7', 'foe', 1340, [['walk', 330], ['walk', 385], ['low', 640], ['fly', 900], ['walk', 1160]]),
  hard('m9', 'mix', 1720, [['low', 240], ['low', 295], ['hang', 600], ['hang', 680], ['low', 1000], ['hang', 1310], ['pop', 1540]]),
  hard('m10', 'mix', 1700, [['tall', 300], ['hang', 620], ['hang', 700], ['drop', 1240], ['drop', 1295], ['hang', 1530]], { pits: [[870, 180]] }),
  hard('g10', 'gap', 1230, [['ceil', 240], ['low', 290], ['ceil', 340], ['hang', 570], ['ceil', 800], ['pop', 820], ['hang', 1060]]),
  hard('g11', 'gap', 1430, [['hang', 260], ['hang', 340], ['ceil', 660], ['low', 660], ['hang', 940], ['ceil', 1260], ['pop', 1260]]),
  hard('v10', 'swarm', 1340, [['dart', 300], ['arrow', 330, 190], ['arrow', 560], ['arrow', 630], ['dart', 860], ['arrow', 880, 215], ['dart', 915], ['arrow', 1160]]),
  hard('v11', 'swarm', 1540, [['arrow', 300], ['arrow', 370], ['dart', 600], ['arrow', 630, 190], ['arrow', 830], ['arrow', 890], ['arrow', 1380]], { pits: [[1040, 150]] }),
  hard('r8', 'roll', 1520, [['roll', 340], ['hang', 640], ['hang', 720], ['roll', 1020], ['low', 1300], ['low', 1355]]),
  hard('r9', 'roll', 1560, [['low', 240], ['roll', 560], ['roll', 640], ['hang', 1000], ['hang', 1080], ['roll', 1390]]),
  hard('u8', 'pop', 1320, [['pop', 300], ['pop', 355], ['hang', 600], ['pop', 860], ['pop', 915], ['hang', 1160]]),
  hard('u9', 'pop', 1460, [['pop', 300], ['pop', 355], ['pop', 940], ['pop', 995], ['low', 1240], ['low', 1295]], { pits: [[550, 170]] }),
  hard('k9', 'stack', 1760, [['stack', 340], ['hang', 720], ['hang', 800], ['stack', 1180], ['low', 1540], ['low', 1595]]),
  hard('k10', 'stack', 1740, [['low', 250], ['low', 305], ['stack', 690], ['stack', 1140], ['hang', 1500], ['hang', 1580]]),
];

/** 暖身結束後第一個片段固定是它，先認識要跳兩次的障礙 */
export const FIRST_STACK = 'k1';

/** 開頭與結尾留多少空檔，依難度 1～6。越難接得越緊 */
const HEAD = [230, 200, 180, 165, 155, 150];
const TAIL = [190, 170, 150, 130, 115, 110];
/** 障礙之間的空檔超過 GAP 的部分只留下 KEEP */
const GAP = 170;
const KEEP = 0.35;
/** 雙層障礙要跳兩次，前後多留一點 */
const STACK_ROOM = 130;

/** 把障礙之間多餘的空檔縮短；障礙、斷層、平台本身的大小與相連的組合不變 */
function tighten(p: Pattern): Pattern {
  const spans = [
    ...(p.obstacles ?? []).map(([kind, x]) => {
      const half = OBSTACLE_BOX[kind].half + (kind === 'stack' ? STACK_ROOM : 0);
      return [x - half, x + half];
    }),
    ...(p.pits ?? []).map(([x, w]) => [x, x + w]),
    ...(p.platforms ?? []).map(([x, , w]) => [x, x + w]),
  ].sort((a, b) => a[0] - b[0]);
  // 每個轉折點：原本的位置與縮短後的位置
  const knots: [from: number, to: number][] = [[0, 0]];
  let end = 0;
  for (const [left, right] of spans) {
    const [, to] = knots[knots.length - 1];
    if (left > end) {
      const gap = left - end;
      knots.push([left, to + (end ? Math.min(gap, GAP + Math.max(0, gap - GAP) * KEEP) : Math.min(gap, HEAD[p.level - 1]))]);
    }
    if (right > end) {
      const [x, at] = knots[knots.length - 1];
      knots.push([right, at + right - x]);
      end = right;
    }
  }
  knots.push([p.len, knots[knots.length - 1][1] + Math.min(p.len - end, TAIL[p.level - 1])]);
  const move = (x: number): number => {
    const i = Math.max(1, knots.findIndex(([from]) => from >= x));
    const [[a, ta], [b, tb]] = [knots[i - 1], knots[i]];
    return Math.round(ta + ((x - a) / (b - a)) * (tb - ta));
  };
  return {
    ...p,
    len: move(p.len),
    obstacles: p.obstacles?.map(([kind, x, up]) => [kind, move(x), up]),
    pits: p.pits?.map(([x, w]) => [move(x), w]),
    platforms: p.platforms?.map(([x, h, w]) => [move(x), h, w]),
    // 直線以中點為準，整排一起移動
    trails: p.trails?.map(([shape, x, h, n]) => {
      const half = shape === 'line' ? ((n - 1) * TRAIL_GAP) / 2 : 0;
      return [shape, move(x + half) - half, h, n];
    }),
    slot: p.slot && [move(p.slot[0]), p.slot[1]],
  };
}

export function trailPoints([shape, x, h, n]: Trail): { x: number; h: number }[] {
  return Array.from({ length: n }, (_, i) => {
    if (shape === 'line') return { x: x + i * TRAIL_GAP, h };
    const u = n === 1 ? 0 : (i / (n - 1)) * 2 - 1;
    return { x: x + (u * (n - 1) * TRAIL_GAP) / 2, h: 40 + (h - 40) * (1 - u * u) };
  });
}

export const PATTERNS: readonly Pattern[] = [...DRAFTS, ...HARD].map(tighten);
