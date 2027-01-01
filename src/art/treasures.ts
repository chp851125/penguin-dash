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
  spring: icon((p) => {
    box(p, -34, -42, 68, 16, 8, C.pink, 7);
    stem(p, 'M-22-22L22-12L-22 0L22 12L-22 22', 7, '#c9d2f0');
    box(p, -30, 26, 60, 15, 7, '#ff9cc4', 7);
    p.fill(star(0, -34, 5, 6, 3), C.white);
  }),
  cape: icon((p) => {
    cut(p, 'M-20-34H20C26 0 36 22 46 36Q34 30 24 42Q12 30 0 42Q-12 30-24 42Q-34 30-46 36C-36 22-26 0-20-34Z', '#7f8ff0');
    stroke(p, 'M-8-26Q-12 8-20 28M8-26Q12 8 20 28', 5, '#5f6fd0');
    box(p, -24, -44, 48, 15, 7, C.yellow, 6);
    ball(p, 0, -30, 15, 15, C.pink, 5);
  }),
  firstaid: icon((p) => {
    stem(p, 'M-16-26V-38H16V-26', 5, '#b9c3e6');
    box(p, -42, -28, 84, 66, 13, '#ffffff');
    p.fill(rect(-42, 24, 84, 9), '#ffd3dd');
    p.fill(rect(-7, -18, 14, 40, 4), '#ff5f6e');
    p.fill(rect(-20, -5, 40, 14, 4), '#ff5f6e');
  }),
  hardhat: icon((p) => {
    cut(p, 'M-36 16C-38-44 38-44 36 16Z', C.yellow);
    p.fill(path('M-8-30H8V12H-8Z'), '#fff0a8');
    box(p, -48, 10, 96, 16, 8, '#ffb02e', 7);
    p.shine(-22, -12, 9, 18, 0.4);
  }),
  kneepad: icon((p) => {
    box(p, -44, -26, 88, 13, 6, '#5f6fd0', 6);
    box(p, -44, 16, 88, 13, 6, '#5f6fd0', 6);
    cut(p, 'M-28-34Q0-46 28-34Q36 0 24 32Q0 44-24 32Q-36 0-28-34Z', C.mint);
    ball(p, 0, 0, 36, 42, '#d5fff4', 6);
    p.face(0, 0, 0.6);
  }),
  boots: icon((p) => {
    cut(p, 'M-26-42H10V0C26 0 44 6 44 28H-30Z', '#ff9a4a');
    box(p, -34, 22, 82, 17, 7, '#b8683c', 7);
    box(p, -31, -46, 46, 16, 7, '#ffe3a6', 6);
    p.fill(star(-8, -4, 5, 11, 5), C.yellow);
  }),
  lifebuoy: icon((p) => {
    p.line(ellipse(0, 0, 66, 66), 39);
    p.line(ellipse(0, 0, 66, 66), 25, '#ffffff');
    p.ctx.lineCap = 'butt';
    ['M-12-31A33 33 0 0 1 12-31', 'M31-12A33 33 0 0 1 31 12', 'M12 31A33 33 0 0 1-12 31', 'M-31 12A33 33 0 0 1-31-12'].forEach((d) => stroke(p, d, 25, '#ff6a5a'));
    p.ctx.lineCap = 'round';
  }),
  bracelet: icon((p) => {
    p.line(ellipse(0, 6, 68, 62), 20);
    p.line(ellipse(0, 6, 68, 62), 9, '#a98bff');
    ([[-32, 8], [32, 8], [-20, 32], [20, 32]] as const).forEach(([x, y]) => ball(p, x, y, 17, 17, '#8fe3ff', 5));
    ball(p, 0, -24, 42, 42, '#c8f3ff', 7);
    p.shine(-9, -34, 11, 7);
  }),
  shrink: icon((p) => {
    p.fill(ellipse(0, 4, 84, 78), '#c9b8ff', 0.5);
    cut(p, 'M-26 24C-38-40 38-40 26 24Q0 34-26 24Z', '#a98bff');
    p.face(0, 2, 0.8);
    stem(p, 'M-50-34L-36-22M50-34L36-22', 5, C.yellow);
    stem(p, 'M-50 40L-36 30M50 40L36 30', 5, C.yellow);
  }),
  softsole: icon((p) => p.at(0, 0, 0.35, 1, () => {
    cut(p, 'M-18-44C10-54 28-34 22-10C18 8 26 20 20 36C12 52-14 50-18 32C-22 12-30-6-30-22C-30-34-26-41-18-44Z', '#ffc98f');
    ([[-8, -28], [8, -22], [-10, -10], [6, -4], [0, 14], [4, 30], [-8, 28]] as const).forEach(([x, y]) => p.fill(ellipse(x, y, 9, 9), '#f09a52'));
  })),
  stopwatch: icon((p) => {
    box(p, -9, -50, 18, 16, 5, C.yellow, 6);
    ball(p, 0, 4, 78, 78, C.yellow);
    ball(p, 0, 4, 56, 56, '#ffffff', 5);
    stroke(p, 'M0 4V-14M0 4L13 11', 6);
    p.fill(ellipse(0, 4, 9, 9), C.pink);
  }),
  cannon: icon((p) => {
    p.at(4, -4, -0.55, 1, () => {
      box(p, -34, -19, 64, 38, 16, '#5f6fd0');
      box(p, 20, -24, 17, 48, 7, '#8fa0f5', 7);
    });
    ball(p, -12, 24, 36, 36, '#ffb35c', 7);
    p.fill(ellipse(-12, 24, 12, 12), C.ink);
    p.shape(star(38, -42, 5, 11, 5), C.yellow, 4);
    ball(p, 22, -46, 9, 9, C.pink, 4);
  }),
  lantern: icon((p) => {
    stem(p, 'M-20-26Q0-56 20-26', 5, '#c98a4e');
    box(p, -27, -32, 54, 14, 6, '#c98a4e', 7);
    box(p, -24, -18, 48, 46, 9, '#fff3c0', 7);
    p.fill(path('M0-12C14 2 11 20 0 20C-11 20-14 2 0-12Z'), '#ffa63a');
    p.fill(path('M0 2C6 8 5 17 0 17C-5 17-6 8 0 2Z'), '#fff0a0');
    box(p, -31, 26, 62, 14, 6, '#c98a4e', 7);
  }),
  bell: icon((p) => {
    ball(p, 0, 34, 20, 18, '#c98a4e', 6);
    cut(p, 'M-40 28C-26 16-32-36 0-38C32-36 26 16 40 28Z', C.yellow);
    p.fill(path('M-31 18Q0 26 31 18L36 24H-36Z'), '#ffb02e');
    ball(p, 0, -41, 15, 13, '#ff7fb5', 5);
    p.face(0, -2, 0.75);
  }),
  badge: icon((p) => {
    cut(p, 'M-22 6L-30 46L-13 38L-3 48V8ZM22 6L30 46L13 38L3 48V8Z', '#5fc8f0', 6);
    p.shape(star(0, -10, 12, 37, 31), C.pink);
    ball(p, 0, -10, 44, 44, '#fff6d8', 5);
    stroke(p, 'M-10-10L-2-2L12-18', 7, C.mint);
  }),
  climber: icon((p) => {
    cut(p, 'M-28 12C-30-44 30-44 28 12Z', '#6fcf8a');
    cut(p, 'M-50 16Q0-8 50 16Q0 34-50 16Z', '#4fae72', 7);
    stroke(p, 'M-26 4Q0-4 26 4', 7, '#ffcf5e');
    stem(p, 'M18-6Q34-30 30-48', 5, '#ff7f5f');
    p.fill(path('M-12-8L0-26L12-8Z'), '#eafff0');
  }),
  wallet: icon((p) => {
    ball(p, 14, -24, 32, 32, C.yellow, 6);
    cut(p, 'M-40-12Q0-26 40-12Q50 20 30 36H-30Q-50 20-40-12Z', '#ff8fb5');
    stroke(p, 'M-38-10Q0 4 38-10', 5, '#d9587f');
    ball(p, 0, -6, 17, 17, '#ffe08a', 5);
    p.face(0, 18, 0.7);
  }),
  ribbon: icon((p) => {
    stem(p, 'M10 10C36 0 52 14 38 24C24 34 30 44 48 42', 9, C.mint);
    stem(p, 'M4 16C18 26 14 42-2 46', 9, C.yellow);
    ball(p, -10, -8, 66, 66, C.pink);
    p.line(ellipse(-10, -8, 46, 46), 5, '#ffc3d4');
    ball(p, -10, -8, 24, 24, '#ffffff', 6);
  }),
  lunchbox: icon((p) => {
    box(p, -44, -20, 88, 56, 14, '#6f8fec');
    box(p, -35, -12, 70, 38, 9, '#ffffff', 4);
    ball(p, -14, 6, 34, 30, '#fffaf0', 4);
    p.fill(rect(-20, 8, 12, 13, 3), C.ink);
    ball(p, 18, -1, 20, 17, '#ffb35c', 4);
    ball(p, 19, 16, 20, 15, '#6fcf62', 4);
    stem(p, 'M-30-36L30-30', 5, '#ffcf5e');
  }),
  pouch: icon((p) => {
    stem(p, 'M-50-14Q0-34 50-14', 9, '#5f6fd0');
    cut(p, 'M-36-16Q0-26 36-16Q42 22 24 36H-24Q-42 22-36-16Z', '#35cdb0');
    cut(p, 'M-36-16Q0-26 36-16Q30 10 0 12Q-30 10-36-16Z', '#7ff0d8', 6);
    p.shape(star(0, 10, 5, 12, 6), C.yellow, 5);
  }),
  satchel: icon((p) => {
    p.at(-18, 34, 0, 1, () => { p.fill(path('M-12 0Q0 30 12 0Z'), '#ff8a3a'); p.fill(path('M-6 0Q0 17 6 0Z'), '#fff0a0'); });
    p.at(18, 34, 0, 1, () => { p.fill(path('M-12 0Q0 30 12 0Z'), '#ff8a3a'); p.fill(path('M-6 0Q0 17 6 0Z'), '#fff0a0'); });
    [-18, 18].forEach((x) => box(p, x - 12, -30, 24, 64, 11, '#c9d2f0', 7));
    box(p, -24, -40, 48, 62, 13, '#ff5f6e');
    box(p, -15, -6, 30, 20, 6, '#ffd3d8', 5);
    p.shape(star(0, -22, 5, 10, 5), C.yellow, 4);
  }),
};
