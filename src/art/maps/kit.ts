import { GAME_HEIGHT, GAME_WIDTH } from '../../config';
import type { ObstacleKind } from '../../core/obstacles';
import type { ArtDef } from '../bake';
import { C, ellipse, path, rect, type Pen } from '../Pen';

export const TILE = 1280;
const GROUND_DEPTH = 116;
const GROUND_TILE = 320;

/** 障礙外觀：原點在底部中央；懸掛類（hang）原點在本體中心，lift 是中心到本體底部的距離 */
export interface Look { art: ArtDef; scale?: number; dy?: number; lift?: number }

export interface Layer {
  art: ArtDef;
  /** 相對鏡頭的捲動速度，越遠越小 */
  speed: number;
  alpha?: number;
  /** 固定在畫面上方的圖層（雲、燈串）給 top；其餘貼著地面 */
  top?: number;
}

export interface MapArt {
  sky: ArtDef;
  layers: Layer[];
  ground: ArtDef;
  /** 坑洞的上下顏色 */
  pit: [string, string];
  platform: { base: string; top: string; dot: string };
  looks: Record<ObstacleKind, Look[]>;
  /** 這張地圖專屬的吃的東西；沒有就用共用軟糖 */
  treats?: ArtDef[];
  bigTreat?: ArtDef;
  /** 飄在空中的小東西 */
  ambient?: ArtDef[];
}

/** 畫在可左右無縫重複的圖磚上：靠邊的東西會在另一側補畫 */
export function wrap(p: Pen, x: number, y: number, scale: number, draw: () => void): void {
  for (const dx of [-TILE, 0, TILE]) p.at(x + dx, y, 0, scale, draw);
}

type Spot = readonly [x: number, y: number, scale: number, draw: (p: Pen) => void];

/** 由一組圖案排成可重複的遠景；y 以地面為 0、向上為負 */
export const scenery = (h: number, spots: readonly Spot[]): ArtDef => ({
  w: TILE, h: h + 10, ox: 0, oy: h,
  draw: (p) => spots.forEach(([x, y, scale, draw]) => wrap(p, x, y, scale, () => draw(p))),
});

export const sky = (top: string, bottom: string, extra?: (p: Pen) => void): ArtDef => ({
  w: GAME_WIDTH, h: GAME_HEIGHT, ox: 0, oy: 0,
  draw: (p) => {
    const g = p.ctx.createLinearGradient(0, 0, 0, 440);
    g.addColorStop(0, top);
    g.addColorStop(1, bottom);
    p.fill(rect(0, 0, GAME_WIDTH, GAME_HEIGHT), g);
    extra?.(p);
  },
});

/** 散布在天空的小圓點：泡泡、雪花、星星 */
export const dots = (p: Pen, color: string, alpha: number, size = 1, count = 26): void => {
  for (let i = 0; i < count; i++) {
    const r = (5 + ((i * 7) % 5) * 4) * size;
    p.fill(ellipse((i * 167) % GAME_WIDTH, 40 + ((i * 97) % 350), r, r), color, alpha);
  }
};

/** 夜空的星星：位置打散，避免排成一條線 */
export const stars = (p: Pen, count = 60, color = '#fff6cf'): void => {
  for (let i = 0; i < count; i++) {
    const r = 2.5 + (i % 3) * 1.5;
    p.fill(ellipse(((i * 0.618034) % 1) * GAME_WIDTH, 10 + ((i * 0.754878) % 1) * 330, r, r), color, 0.8);
  }
};

export const cloud = (color: string = C.white, shade = '#e6f5ff', mood: 'smile' | 'sleep' | null = 'smile') => (p: Pen): void => {
  p.fill(rect(-80, -6, 160, 42, 21), color);
  p.fill(ellipse(-22, -6, 80, 76), color);
  p.fill(ellipse(32, 0, 60, 56), color);
  p.fill(rect(-70, 26, 140, 10, 5), shade);
  if (mood) p.face(0, 10, 0.7, mood);
};

/** 上方飄動的雲 */
export const clouds = (color?: string, shade?: string, alpha = 1): Layer => ({
  top: 0, speed: 0.06, alpha,
  art: {
    w: TILE, h: 240, ox: 0, oy: 0,
    draw: (p) => {
      wrap(p, 170, 150, 1, () => cloud(color, shade, 'sleep')(p));
      wrap(p, 560, 92, 0.72, () => cloud(color, shade)(p));
      wrap(p, 900, 160, 0.92, () => cloud(color, shade)(p));
      wrap(p, 1190, 84, 0.6, () => cloud(color, shade, 'sleep')(p));
    },
  },
});

/** 連綿的圓丘 */
export const hills = (back: string, front: string, extra: readonly Spot[] = []): Layer => ({
  speed: 0.14,
  art: scenery(220, [
    ...([[160, 1.05], [600, 0.9], [1010, 1.1]] as const).map(([x, s]) => [x, 60, s, (p: Pen) => p.fill(ellipse(0, 0, 460, 330), back)] as const),
    ...extra,
    ...([[0, 1], [390, 0.86], [820, 1.05]] as const).map(([x, s]) => [x, 74, s, (p: Pen) => p.fill(ellipse(0, 0, 500, 280), front)] as const),
  ]),
});

export interface GroundStyle {
  /** 表層與表層陰影 */
  top: string;
  shade: string;
  base: string;
  spot: string;
  /** 夾層兩色與底層 */
  bands: [string, string];
  deep: string;
  /** 表層下緣形狀：滴落、草叢、波浪、方磚 */
  edge: 'drip' | 'tuft' | 'wave' | 'brick';
}

const EDGE: Record<GroundStyle['edge'], (x: number) => string> = {
  drip: (x) => `Q${x - 20} 54 ${x - 40} 26Q${x - 60} 8 ${x - 80} 24`,
  tuft: (x) => `L${x - 14} 40L${x - 28} 24L${x - 42} 36L${x - 56} 22L${x - 68} 42L${x - 80} 24`,
  wave: (x) => `Q${x - 20} 40 ${x - 40} 28Q${x - 60} 16 ${x - 80} 24`,
  brick: (x) => `V30H${x - 40}V22H${x - 80}V24`,
};

export const ground = (s: GroundStyle): ArtDef => ({
  w: GROUND_TILE, h: GROUND_DEPTH, ox: 0, oy: 6,
  draw: (p) => {
    p.fill(rect(0, 0, GROUND_TILE, GROUND_DEPTH), s.base);
    for (let i = 0; i < 6; i++) p.fill(ellipse(28 + i * 53, 54 + (i % 2) * 8, 20, 8), s.spot, 0.7);
    p.fill(rect(-4, 72, GROUND_TILE + 8, 9), s.bands[0]);
    p.fill(rect(-4, 81, GROUND_TILE + 8, 6), s.bands[1]);
    p.fill(rect(-4, 87, GROUND_TILE + 8, 40), s.deep);
    let d = 'M-160 0H480V24';
    for (let x = 480; x > -160; x -= 80) d += EDGE[s.edge](x);
    p.line(path(`${d}Z`), 7);
    p.fill(path(`${d}Z`), s.top);
    p.line(path('M-10 10H330'), 6, s.shade);
  },
});

// ---- 障礙物共用畫法 ----

/** 懸掛物：繩子加本體；body 以本體中心為原點繪製 */
export const hanging = (cord: string, lift: number, body: (p: Pen) => void, half = 70): Look => ({
  lift,
  art: {
    w: half * 2 + 10, h: 330 + lift + 14, ox: half + 5, oy: 330,
    draw: (p) => {
      p.line(path('M0-350V-20'), 12);
      p.line(path('M0-350V-20'), 6, cord);
      body(p);
    },
  },
});

/** 站在地上的障礙 */
export const standing = (w: number, h: number, draw: (p: Pen) => void, scale = 1): Look => ({
  scale, dy: 2, art: { w: w + 24, h: h + 24, ox: w / 2 + 12, oy: h + 14, draw },
});

/** 會浮動的小圓球：直徑約 54，底部在原點 */
export const floater = (color: string, extra: (p: Pen) => void = () => {}): Look => ({
  art: {
    w: 110, h: 84, ox: 55, oy: 72,
    draw: (p) => {
      extra(p);
      p.shape(ellipse(0, -26, 52, 52), color, 7);
      p.shine(-11, -40, 13, 7);
      p.face(0, -26, 0.8, 'mad');
    },
  },
});

/** 小翅膀，搭配 floater 使用 */
export const wings = (color: string) => (p: Pen): void => {
  p.shape(ellipse(-31, -34, 28, 18, 0.5), color, 6);
  p.shape(ellipse(31, -34, 28, 18, -0.5), color, 6);
};
