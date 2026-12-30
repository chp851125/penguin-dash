import type { TreasureId } from '../core/treasures';
import type { ArtDef } from './bake';
import { C, ellipse, path, rect, star, type Pen } from './Pen';
import { ball, box, cut, spots, stem, stroke } from './petKit';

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
  backpack: icon((p) => {
    stem(p, 'M-13-34Q0-52 13-34', 5, '#c94e38');
    [-1, 1].forEach((s) => box(p, s * 34 - 9, 2, 18, 30, 7, '#c94e38', 7));
    cut(p, 'M-32 40Q-38-34 0-36Q38-34 32 40Q0 46-32 40Z', '#ff7f5f');
    box(p, -21, 8, 42, 28, 8, '#ffd3a8', 6);
    p.face(0, 20, 0.7);
    stroke(p, 'M-26-6Q0 2 26-6', 5, '#c94e38');
  }),
  helmet: icon((p) => {
    cut(p, 'M-42 22C-50-50 50-50 42 22L20 16Q0 8-20 16Z', '#fafcff');
    [[-24, -14, 24], [0, -26, 28], [24, -14, 24]].forEach(([x, y, r]) => p.fill(ellipse(x, y, r, r), '#e2efff'));
    stroke(p, 'M-30 20Q-20 42 0 42Q20 42 30 20', 6, '#ff7fb5');
    p.face(0, 2, 0.7);
  }),
  parachute: icon((p) => {
    stem(p, 'M0-26V30Q0 42 11 42Q21 42 21 32', 5, '#b8683c');
    cut(p, 'M-46 4C-44-50 44-50 46 4Q34-8 23 4Q12-8 0 4Q-12-8-23 4Q-34-8-46 4Z', '#5fc8f0');
    p.fill(path('M-23 2Q-20-32 0-38Q20-32 23 2Q12-8 0 2Q-12-8-23 2Z'), '#fff0a0');
    ball(p, 0, -42, 9, 9, C.pink, 5);
  }),
  skateboard: icon((p) => p.at(0, 0, -0.2, 1, () => {
    [-24, 24].forEach((x) => { ball(p, x, 20, 21, 21, C.yellow, 6); p.fill(ellipse(x, 20, 7, 7), C.ink); });
    cut(p, 'M-50-14Q-38 0-28 0H28Q38 0 50-14L54-4Q42 13 30 13H-30Q-42 13-54-4Z', C.mint, 7);
    p.fill(star(0, 6, 5, 6, 3), '#ffffff');
  })),
  sneakers: icon((p) => {
    cut(p, 'M-42-28L-14-32Q-4-8 20-4Q46 0 46 22H-42Z', '#ff5f8a');
    box(p, -47, 18, 98, 17, 8, '#ffffff', 7);
    stroke(p, 'M-10-20L6-28M0-10L16-18M12-3L26-12', 5, '#ffffff');
    p.fill(star(-25, -2, 5, 11, 5), C.yellow);
  }),
  wristband: icon((p) => {
    box(p, -17, -48, 34, 96, 12, '#6f8fec', 7);
    box(p, -29, -28, 58, 56, 15, '#3f4a80');
    box(p, -20, -19, 40, 38, 8, '#c8fff0', 4);
    p.fill(path('M0 13C-20-2-10-16 0-6C10-16 20-2 0 13Z'), C.pink);
  }),
  album: icon((p) => {
    box(p, -34, -42, 72, 84, 8, '#fff6e4', 7);
    box(p, -38, -44, 70, 84, 8, '#a98bff');
    p.fill(rect(-38, -44, 14, 84, 5), '#7f5fe0');
    ball(p, 6, -6, 34, 32, '#ffd96b', 6);
    p.face(6, -6, 0.6);
    stroke(p, 'M-10 26H22', 5, '#ffffff');
  }),
  piggy: icon((p) => {
    [-20, 18].forEach((x) => box(p, x - 8, 20, 16, 20, 5, '#f07fa0', 6));
    cut(p, 'M-30-22L-30-42L-10-32ZM12-32L32-42L32-22Z', '#f07fa0', 6);
    ball(p, 0, 0, 84, 66, '#ffa9c0');
    ball(p, 0, 8, 28, 20, '#ff86a6', 5);
    spots(p, [[-6, 8], [6, 8]], 5, 7, C.ink);
    spots(p, [[-22, -6], [22, -6]], 8, 10, C.ink);
    p.fill(rect(-11, -28, 22, 5, 2), C.ink);
    ball(p, 0, -39, 20, 20, C.yellow, 5);
  }),
  hourglass: icon((p) => {
    cut(p, 'M-26-36H26C26-12 6-8 6 0C6 8 26 12 26 36H-26C-26 12-6 8-6 0C-6-8-26-12-26-36Z', '#e2f8ff', 7);
    p.fill(path('M-20-20H20C14-8 4-6 2 0H-2C-4-6-14-8-20-20Z'), '#ff9cc4');
    p.fill(path('M-22 34C-18 18-6 16 0 10C6 16 18 18 22 34Z'), '#ff9cc4');
    box(p, -36, -47, 72, 13, 6, '#e0a052', 7);
    box(p, -36, 34, 72, 13, 6, '#e0a052', 7);
  }),
  starjar: icon((p) => {
    cut(p, 'M-24-28C-44-16-42 42-30 42H30C42 42 44-16 24-28Z', '#dff6ff');
    ([[-16, 26, C.yellow], [14, 28, C.pink], [0, 8, C.mint], [-20, 4, '#a98bff'], [20, 4, C.yellow]] as const).forEach(([x, y, c]) => p.shape(star(x, y, 5, 13, 7), c, 4));
    box(p, -28, -44, 56, 17, 7, '#c98a4e', 7);
    p.shine(-26, -10, 7, 18, 0.2);
  }),
  baton: icon((p) => p.at(0, 0, 0.7, 1, () => {
    box(p, -13, -48, 26, 96, 13, '#ff5f6e');
    p.fill(rect(-13, -24, 26, 13), '#ffffff');
    p.fill(rect(-13, 12, 26, 13), '#ffffff');
    p.shine(-5, -34, 6, 14, 0);
  })),
  pillow: icon((p) => {
    // U 形頸枕
    p.line(path('M-26 32C-46-52 46-52 26 32'), 41);
    p.line(path('M-26 32C-46-52 46-52 26 32'), 30, '#8fa8f0');
    stroke(p, 'M-30 18C-38-36 38-36 30 18', 5, '#c4d2ff');
    p.face(0, -28, 0.72, 'sleep');
  }),
  telescope: icon((p) => {
    stroke(p, 'M0 8L-24 46M0 8L24 46M0 8V46', 10);
    stroke(p, 'M0 8L-24 46M0 8L24 46M0 8V46', 4, '#c98a4e');
    p.at(0, -8, -0.45, 1, () => {
      box(p, -46, -9, 28, 18, 4, '#ffd24a', 6);
      box(p, -24, -13, 36, 26, 5, '#5f6fd0', 7);
      box(p, 8, -18, 36, 36, 6, '#7f8ff0', 7);
      box(p, 38, -20, 10, 40, 4, '#ffd24a', 6);
    });
    p.shape(star(-30, -36, 5, 11, 5), C.yellow, 4);
  }),
  crystal: icon((p) => {
    cut(p, 'M-28 24H28L36 44H-36Z', '#c98a4e', 7);
    ball(p, 0, -8, 76, 74, '#bfeeff');
    p.fill(ellipse(10, 6, 50, 38), '#e8fbff', 0.8);
    p.shine(-18, -28, 20, 11);
    p.face(0, -4, 0.85);
  }),
  magnetpin: icon((p) => {
    stroke(p, 'M-24 28V-6C-24-40 24-40 24-6V28', 31);
    p.ctx.lineCap = 'butt';
    stroke(p, 'M-24 28V-6C-24-40 24-40 24-6V28', 19, '#ff5f6e');
    stroke(p, 'M-24 16V30M24 16V30', 19, '#f2f5fa');
    p.ctx.lineCap = 'round';
    ball(p, 0, -31, 20, 20, C.yellow, 5);
    p.fill(star(0, -31, 5, 7, 3), '#ffffff');
  }),
  conductor: icon((p) => {
    p.at(4, 4, 0.75, 1, () => {
      stem(p, 'M0-46V22', 5, '#fffaf0');
      cut(p, 'M-9 18Q0 10 9 18L11 40Q0 50-11 40Z', '#b8683c', 7);
    });
    stem(p, 'M-28 14V-20L-8-26V6', 4, '#a98bff');
    ball(p, -33, 16, 15, 12, '#a98bff', 5);
    ball(p, -13, 8, 15, 12, '#a98bff', 5);
  }),
  tumbler: icon((p) => {
    cut(p, 'M0-46C24-46 26-24 28-12C52 10 34 44 0 44C-34 44-52 10-28-12C-26-24-24-46 0-46Z', '#5f7fd0');
    p.fill(ellipse(0, 16, 50, 46), '#fdfeff');
    p.fill(ellipse(0, -20, 40, 30), '#fdfeff');
    p.face(0, -21, 0.66);
    stroke(p, 'M-24-4Q0 6 24-4', 9, '#ff5f6e');
    p.shape(star(0, 18, 5, 10, 5), C.yellow, 4);
  }),
};
