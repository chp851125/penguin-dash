import { GAME_HEIGHT, GAME_WIDTH } from '../../config';
import type { ObstacleKind } from '../../core/obstacles';
import type { ArtDef } from '../bake';
import { C, ellipse, path, rect, type Pen } from '../Pen';

export const TILE = 1280;
/** 星形的障礙一律用這個紅色加生氣的臉，才不會和黃色的獎勵星星搞混 */
export const ANGRY = '#ff4d5e';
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

/** 每張地圖都有、只換配色與形狀的機關 */
export type HazardKind = 'ceil' | 'dart' | 'arrow' | 'roll' | 'pop' | 'stack';

export interface MapArt {
  sky: ArtDef;
  layers: Layer[];
  ground: ArtDef;
  /** 坑洞的上下顏色 */
  pit: [string, string];
  platform: { base: string; top: string; dot: string };
  /** 會動的敵人（walk、fly）放在 enemies.ts 或各自的地圖檔；飛來的、滾來的等共用造型在 hazards.ts */
  looks: Record<Exclude<ObstacleKind, 'walk' | 'fly' | HazardKind>, Look[]> & Partial<Record<'walk' | 'fly', Look[]>>;
  /** 這張地圖專屬的吃的東西；沒有就用共用軟糖 */
  treats?: ArtDef[];
  bigTreat?: ArtDef;
  /** 飄在空中的小東西 */
  ambient?: ArtDef[];
}

/** 併入敵人後的完整地圖 */
export interface FullMapArt extends Omit<MapArt, 'looks'> { looks: Record<ObstacleKind, Look[]> }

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
  // 四種深淺輪流，左右仍可無縫相接
  drip: (x) => `Q${x - 20} ${[54, 74, 42, 64][(((x / 80) % 4) + 4) % 4]} ${x - 40} 26Q${x - 60} 8 ${x - 80} 24`,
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
  scale, dy: 2, art: { w: w + 48, h: h + 38, ox: w / 2 + 24, oy: h + 22, draw },
});

/** 會浮動的小圓球：直徑約 54，底部在原點 */
export const floater = (color: string, extra: (p: Pen) => void = () => {}): Look => ({
  art: {
    w: 110, h: 92, ox: 55, oy: 76,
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

// ---- 每張地圖的專屬食物、障礙與加景 ----

/** 吃的東西：約 38x38，原點在中心 */
export const treat = (draw: (p: Pen) => void): ArtDef => ({ w: 60, h: 60, ox: 30, oy: 30, draw });
export const eyes = (p: Pen, y = 2, gap = 6, x = 0): void => {
  [-gap, gap].forEach((dx) => p.fill(ellipse(x + dx, y, 4, 5.5), C.ink));
};
/** 大份的食物：約 74x74，原點在中心 */
export const feast = (draw: (p: Pen) => void): ArtDef => ({ w: 96, h: 96, ox: 48, oy: 50, draw });
/** 飄在空中的小東西 */
export const mote = (draw: (p: Pen) => void): ArtDef => ({ w: 28, h: 28, ox: 14, oy: 14, draw });
/** 會飛的障礙：底部在原點，比 floater 自由 */
export const flyer = (draw: (p: Pen) => void): Look => ({ art: { w: 124, h: 96, ox: 62, oy: 82, draw } });
/** 路徑加外框、上色；d 是 SVG 路徑 */
export const form = (p: Pen, d: string, color: string, width = 5): void => p.shape(path(d), color, width);

export interface Extra {
  treats: ArtDef[];
  bigTreat: ArtDef;
  ambient: ArtDef[];
  /** 最遠、中間、路邊三層的加景 */
  far: Spot[];
  mid: Spot[];
  road: Spot[];
  looks: Partial<Record<ObstacleKind, Look[]>>;
}

/** 把專屬內容併進地圖 */
export function enrich(art: MapArt, x: Extra): MapArt {
  const layers = [...art.layers];
  const first = layers.findIndex((l) => l.top === undefined);
  layers.splice(first, 0, { speed: 0.09, alpha: 0.75, art: scenery(330, x.far) });
  const near = layers.findIndex((l) => l.top === undefined && l.speed >= 0.3);
  layers.splice(near, 0, { speed: 0.23, alpha: 0.85, art: scenery(260, x.mid) });
  layers.push({ speed: 0.62, alpha: 0.88, art: scenery(100, x.road) });
  const looks = Object.fromEntries((Object.keys(art.looks) as (keyof MapArt['looks'])[]).map((k) => [k, [...(art.looks[k] ?? []), ...(x.looks[k] ?? [])]])) as MapArt['looks'];
  return { ...art, layers, looks, treats: x.treats, bigTreat: x.bigTreat, ambient: x.ambient };
}

type Draw = (p: Pen) => void;
/** 把幾個圖案平均排成一整圈，大小略有變化 */
const row = (draws: readonly Draw[], { n, y = 4, s = 1, from = 90 }: { n: number; y?: number; s?: number; from?: number }): Spot[] =>
  Array.from({ length: n }, (_, i) => [from + (i * TILE) / n, y - (i % 2) * 5, s * (i % 2 ? 0.88 : 1), draws[i % draws.length]] as const);

export interface Theme {
  sky: ArtDef;
  /** 雲的顏色與陰影；null 是沒有雲 */
  clouds: [string, string] | null;
  hills: [back: string, front: string];
  /** 由遠到近的四層景物；road 是路邊的小東西 */
  far: Draw[];
  mid: Draw[];
  near: Draw[];
  road: Draw[];
  ground: GroundStyle;
  pit: [string, string];
  platform: [base: string, top: string, dot: string];
  looks: Record<Exclude<ObstacleKind, HazardKind>, Look[]>;
  treats: Draw[];
  big: Draw;
  motes: Draw[];
}

/** 用一份簡短的資料組出整張地圖（第 17 張起） */
export const theme = (t: Theme): MapArt => ({
  sky: t.sky,
  layers: [
    ...(t.clouds ? [clouds(...t.clouds)] : []),
    { speed: 0.09, alpha: 0.7, art: scenery(330, row(t.far, { n: 4, y: -60, from: 200 })) },
    hills(...t.hills),
    { speed: 0.23, alpha: 0.82, art: scenery(260, row(t.mid, { n: 5, y: -8, from: 60 })) },
    { speed: 0.34, alpha: 0.88, art: scenery(230, row(t.near, { n: 4, from: 170 })) },
    { speed: 0.62, alpha: 0.9, art: scenery(100, row(t.road, { n: 7, s: 0.8, from: 40 })) },
  ],
  ground: ground(t.ground),
  pit: t.pit,
  platform: { base: t.platform[0], top: t.platform[1], dot: t.platform[2] },
  looks: t.looks,
  treats: t.treats.map(treat),
  bigTreat: feast(t.big),
  ambient: t.motes.map(mote),
});
