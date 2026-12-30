import type { ArtDef } from './bake';
import { ellipse, path, rect, type Face, type Pen } from './Pen';

/** 搭檔都畫成約 60x60 的小糰子，原點在底部中央 */
export const PET_BOX = { w: 116, h: 108, ox: 58, oy: 96 } as const;

const RUN_FRAMES = 6;
/** 依步伐畫出每一格；step、lift 為 -1～1 的前後與上下擺動 */
export const runner = (draw: (p: Pen, step: number, lift: number) => void): ArtDef[] => Array.from({ length: RUN_FRAMES }, (_, i) => {
  const t = (i / RUN_FRAMES) * Math.PI * 2;
  return { ...PET_BOX, draw: (p) => draw(p, Math.sin(t), Math.cos(t)) };
});

export interface Buddy {
  /** 手腳顏色：後側、前側 */
  limb: [back: string, front: string];
  body: (p: Pen, step: number, lift: number) => void;
  /** 隨步伐晃動的頭飾，原點在頭頂 */
  top?: { y: number; draw: (p: Pen) => void };
  face: [x: number, y: number, scale: number, mood?: Face];
  /** 前手拿的東西 */
  hold?: (p: Pen) => void;
}

/** 代表物長出小手小腳，邊跑邊擺動 */
export const buddy = ({ limb: [back, front], body, top, face, hold }: Buddy): ArtDef[] => runner((p, step, lift) => {
  p.at(9, -9, step * 0.7, 1, () => p.shape(ellipse(3, 5, 18, 11), back, 5));
  p.at(-22, -30, 0.9 + step * 0.6, 1, () => p.shape(ellipse(-5, 3, 17, 10), back, 5));
  body(p, step, lift);
  p.at(-6, -8, -step * 0.7, 1, () => p.shape(ellipse(4, 5, 19, 12), front, 5));
  if (top) p.at(2, top.y, -0.08 - lift * 0.08, 1, () => top.draw(p));
  p.face(...face);
  p.at(28, -24, 0.2 + step * 0.25, 1, () => {
    hold?.(p);
    p.shape(ellipse(0, 1, 14, 10), front, 5);
  });
});

/** 一團圓球：先描全部外框再上色，看起來是一整朵 */
export const fluff = (p: Pen, puffs: readonly (readonly [x: number, y: number, r: number, color: string])[]): void => {
  puffs.forEach(([x, y, r]) => p.line(ellipse(x, y, r, r), 6));
  puffs.forEach(([x, y, r, color]) => p.fill(ellipse(x, y, r + 1, r + 1), color));
};

export const leaf = (p: Pen, color = '#6fcf62', vein = '#3f9a45'): void => {
  p.shape(path('M0 2C4-20 24-26 38-16C28 2 14 8 0 2Z'), color, 5);
  p.line(path('M7-3Q18-12 29-12'), 2.5, vein);
};

/** 以下是畫帽子與搭檔常用的簡寫 */
export const cut = (p: Pen, d: string, color: string, width = 9): void => p.shape(path(d), color, width);
export const ball = (p: Pen, x: number, y: number, w: number, h: number, color: string, width = 9): void => p.shape(ellipse(x, y, w, h), color, width);
export const box = (p: Pen, x: number, y: number, w: number, h: number, r: number, color: string, width = 9): void => p.shape(rect(x, y, w, h, r), color, width);
export const stroke = (p: Pen, d: string, width: number, color?: string): void => p.line(path(d), width, color);
/** 有外框的粗線：梗、天線、繩子 */
export const stem = (p: Pen, d: string, width: number, color: string): void => {
  p.line(path(d), width + 7);
  p.line(path(d), width, color);
};
export const spots = (p: Pen, at: readonly (readonly [number, number])[], w: number, h: number, color: string): void => at.forEach(([x, y]) => p.fill(ellipse(x, y, w, h), color));

/** 圓頂帽身；detail 會被裁在帽子裡 */
export const DOME = 'M-92-48C-100-112-54-144 0-144C54-144 100-112 92-48Z';
export const cap = (p: Pen, d: string, color: string, detail?: () => void): void => {
  const shape = path(d);
  p.shape(shape, color, 9);
  if (detail) p.clip(shape, detail);
};
/** 貼著額頭的帽沿 */
export const brim = (p: Pen, color: string, detail?: () => void): void => cap(p, 'M-100-44Q-99-72-80-72Q0-95 80-72Q99-72 100-44Q0-67-100-44Z', color, detail);
/** 圓滾滾的搭檔身體 */
export const blob = (p: Pen, color: string, detail?: () => void, w = 66, h = 60): void => {
  const shape = ellipse(2, -4 - h / 2, w, h);
  p.shape(shape, color, 6);
  if (detail) p.clip(shape, detail);
  p.shine(-15, -h + 7, 14, 6);
};
