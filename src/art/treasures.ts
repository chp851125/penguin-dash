import type { TreasureId } from '../core/treasures';
import type { ArtDef } from './bake';
import { C, ellipse, path, rect, star, type Pen } from './Pen';

const icon = (draw: (p: Pen) => void): ArtDef => ({ w: 110, h: 110, ox: 55, oy: 55, draw });

export const TREASURE_ART: Record<TreasureId, ArtDef> = {
  feather: icon((p) => p.at(0, 0, 0.6, 1, () => {
    p.line(path('M0 42V-10'), 6);
    p.shape(path('M0 26C-26 12-26-26 0-44C26-26 26 12 0 26Z'), '#d9f4ff', 7);
    p.line(path('M0 24V-30M0 6L-12-6M0 6L12-6M0-10L-10-20M0-10L10-20'), 3.5, '#7fc4ea');
  })),
  charm: icon((p) => {
    p.line(path('M-16-44Q0-28 16-44'), 6, '#b8683c');
    p.shape(path('M0-30L30-18Q32 24 0 42Q-32 24-30-18Z'), '#f7a83e');
    p.fill(star(0, 2, 7, 18, 11), '#ffe3a6');
    p.face(0, 4, 0.6);
  }),
  spoon: icon((p) => p.at(0, 0, 0.65, 1, () => {
    p.shape(rect(-5, -6, 10, 52, 5), C.yellow, 7);
    p.shape(ellipse(0, -22, 40, 48), C.yellow, 7);
    p.fill(ellipse(0, -22, 26, 34), '#ffe690');
    p.shine(-6, -30, 8, 14, 0.2);
  })),
  honey: icon((p) => {
    p.shape(path('M-32-18Q-42 34-22 38H22Q42 34 32-18Z'), '#ffb937');
    p.shape(rect(-32, -34, 64, 18, 8), '#fff1dc', 7);
    p.fill(path('M-20-18Q-22 6-12 0Q-8 14 0 0Q8 6 8-18Z'), '#ffe08a');
    p.face(4, 16, 0.85);
  }),
  cookie: icon((p) => {
    p.shape(rect(-46, -5, 92, 10, 5), '#a9b1dd', 6);
    [-1, 1].forEach((s) => {
      p.shape(ellipse(s * 32, 0, 34, 58), '#d99a5b', 7);
      [[-4, -14], [5, 2], [-4, 16]].forEach(([x, y]) => p.fill(ellipse(s * 32 + x, y, 7, 7), '#8a4f2b'));
    });
  }),
  candy: icon((p) => {
    p.shape(path('M-26 0L-48-18V18Z'), C.mint, 6);
    p.shape(path('M26 0L48-18V18Z'), C.mint, 6);
    p.shape(ellipse(0, 0, 58, 54), C.pink);
    p.clip(ellipse(0, 0, 58, 54), () => p.line(path('M-24-30Q-8 0-24 30M10-30Q26 0 10 30'), 9, '#ffc3d4'));
    p.face(-2, 0, 0.8);
  }),
  clover: icon((p) => {
    p.shape(star(0, 0, 5, 46, 25), C.yellow);
    p.shine(-10, -24, 12, 6);
    p.face(0, 2, 0.9);
  }),
  warmer: icon((p) => {
    p.shape(rect(-34, -26, 68, 64, 16), '#ff7a5c');
    p.shape(rect(-26, -40, 52, 16, 8), '#ffd3c4', 6);
    p.fill(path('M0 14C-18 0-9-12 0-4C9-12 18 0 0 14Z'), '#fff1dc');
    p.line(path('M-16 26Q0 34 16 26'), 4, '#c94e38');
  }),
};
