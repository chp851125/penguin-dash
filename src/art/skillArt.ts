import type { PenguinId } from '../core/penguins';
import type { ArtDef } from './bake';
import { CAST_ART } from './cast';
import { C, ellipse, path, rect, star, type Pen } from './Pen';

/** 專屬點心：背後有淡淡的光，和地圖上的一般食物區分 */
const treat = (draw: (p: Pen) => void): ArtDef => ({
  w: 64, h: 68, ox: 32, oy: 34,
  draw: (p) => {
    p.fill(ellipse(0, 0, 58, 58), '#fff0b8', 0.75);
    draw(p);
    p.fill(star(20, -18, 4, 9, 3), C.white);
  },
});

/** 企鵝技能與搭檔做出來的點心；沒有列出的角色不會產生點心 */
export const SKILL_TREATS: Partial<Record<PenguinId, ArtDef>> = {
  bobo: treat((p) => {
    p.shape(ellipse(0, 0, 42, 42), '#9adcfb', 6);
    for (let i = 0; i < 3; i++) p.at(0, 0, (i * Math.PI) / 3, 1, () => p.line(path('M0-15V15M-5-11L0-6L5-11M-5 11L0 6L5 11'), 4, C.white));
  }),
  peach: treat((p) => {
    p.shape(path('M0 22C-28 16-26-18 0-12C26-18 28 16 0 22Z'), '#ffa99b', 6);
    p.line(path('M0-12Q-7 0-3 10'), 3, '#e8707c');
    p.shape(path('M1-12C6-28 20-28 25-20C18-10 8-8 1-12Z'), '#7ed36f', 5);
    p.shine(-10, -1, 8, 5);
  }),
  mint: treat((p) => {
    p.shape(path('M-13 0L-27-12V12ZM13 0L27-12V12Z'), '#d9fff3', 5);
    p.shape(ellipse(0, 0, 34, 34), C.white, 6);
    for (let i = 0; i < 4; i++) p.at(0, 0, (i * Math.PI) / 2, 1, () => p.line(path('M0-3Q9-6 7-14'), 5, C.mint));
  }),
  strawberry: treat((p) => {
    p.shape(path('M0 24C-30 8-24-15 0-11C24-15 30 8 0 24Z'), '#ff3f62', 6);
    [[-12, -1], [0, 5], [12, -1], [-7, 11], [7, 11]].forEach(([x, y]) => p.fill(ellipse(x, y, 3, 5), '#ffe08a'));
    p.shape(path('M0-8L-16-15L-6-18L0-26L6-18L16-15Z'), '#4cc46f', 5);
    p.shine(-10, -5, 8, 4);
  }),
  sea: treat((p) => {
    p.shape(path('M0-26L18-8L11 21H-11L-18-8Z'), '#7fdcff', 6);
    p.fill(path('M0-26L-7-7L-4 21H5L8-7Z'), '#d3f6ff');
    p.line(path('M-17-8H17'), 3, '#4fb6e6');
  }),
  caramel: treat((p) => {
    p.shape(rect(-19, -17, 38, 35, 9), '#e8983a', 6);
    p.fill(rect(-13, -11, 26, 10, 5), '#ffd08a');
    p.line(path('M-10 9H10'), 4, '#b8682a');
  }),
  cotton: treat((p) => {
    p.shape(rect(-24, -16, 48, 34, 5), '#fffaf4', 6);
    p.line(path('M-21-12L0 5L21-12'), 3.5, '#e6a3bf');
    p.fill(path('M0 13C-13 4-6-6 0 0C6-6 13 4 0 13Z'), C.pink);
  }),
  melon: treat((p) => {
    p.shape(rect(-19, -8, 38, 28, 5), '#6fd06a', 6);
    p.shape(rect(-22, -14, 44, 11, 4), '#4fb052', 5);
    p.fill(rect(-4, -13, 8, 32), '#ff5d70');
    p.shape(path('M0-15C-20-30-20-12 0-14C20-12 20-30 0-15Z'), '#ff5d70', 5);
  }),
  matcha: treat((p) => {
    p.shape(path('M0-26Q20-2 18 8Q14 23 0 23Q-14 23-18 8Q-20-2 0-26Z'), '#9ad65f', 6);
    p.line(path('M0 14V-4M0 5L-7-1M0 5L7-1'), 3.5, '#4f8f34');
    p.shine(-9, 2, 5, 11, 0.3);
  }),
  sakura: treat((p) => {
    const petal = 'M0 2C-15-5-14-22-5-25L0-20L5-25C14-22 15-5 0 2Z';
    for (const pass of [0, 1]) for (let i = 0; i < 5; i++) p.at(0, 2, (i * Math.PI * 2) / 5, 1, () => (pass ? p.fill(path(petal), '#ffb3d1') : p.line(path(petal), 6)));
    p.fill(ellipse(0, 2, 11, 11), '#ffe07a');
  }),
  popcorn: treat((p) => {
    const puffs = [[-12, 4], [12, 5], [0, -11], [-13, -9], [13, -8], [0, 10]] as const;
    puffs.forEach(([x, y]) => p.line(ellipse(x, y, 22, 22), 6));
    puffs.forEach(([x, y], i) => p.fill(ellipse(x, y, 23, 23), i % 2 ? '#fff3c4' : '#fffdf0'));
    p.fill(ellipse(0, 1, 13, 10), '#efb53a');
  }),
  cocoa: treat((p) => {
    p.shape(rect(-19, -17, 38, 36, 12), '#fffaf4', 6);
    p.fill(rect(-15, 9, 30, 8, 4), '#a5683f');
    p.fill(ellipse(-7, -2, 5, 7), C.ink);
    p.fill(ellipse(7, -2, 5, 7), C.ink);
    p.line(path('M-3 4Q0 7 3 4'), 2.5);
  }),
  star: treat((p) => {
    p.shape(star(0, 0, 5, 25, 13), '#ffe27a', 6);
    p.fill(star(0, 1, 5, 12, 6), '#fffbe0');
  }),
  rainbow: treat((p) => {
    const ball = ellipse(0, 0, 42, 42);
    p.shape(ball, '#ff8fb0', 6);
    p.clip(ball, () => {
      p.fill(rect(-24, -8, 48, 9), '#ffe15a');
      p.fill(rect(-24, 1, 48, 9), '#7fe0a8');
      p.fill(rect(-24, 10, 48, 14), '#7fc4ff');
    });
    p.shine(-9, -13, 12, 6);
  }),
  ...Object.fromEntries(Object.entries(CAST_ART).map(([id, { emblem }]) => [id, treat(emblem)])),
};

/** 棉花糖波的大愛心 */
export const BIG_HEART: ArtDef = {
  w: 116, h: 108, ox: 58, oy: 52,
  draw: (p) => {
    p.shape(path('M0 44C-78-8-42-62 0-24C42-62 78-8 0 44Z'), '#ff7fb5', 9);
    p.shine(-25, -23, 20, 12);
    p.face(0, -4, 1.1);
  },
};

const ride = (h: number, draw: (p: Pen) => void, w = 190): ArtDef => ({ w, h, ox: w / 2, oy: 30, draw });

/** 發動技能時腳下踩的東西；原點在企鵝腳底 */
export const RIDES: Partial<Record<PenguinId, ArtDef>> = {
  grape: ride(66, (p) => {
    [-34, 34].forEach((x) => {
      p.shape(ellipse(x, 16, 23, 23), '#ffcf3a', 6);
      p.fill(ellipse(x, 16, 8, 8), C.ink);
    });
    p.shape(path('M-64-8Q-52 8-42 8H42Q54 8 66-8Q60 0 42-2H-42Q-58 0-64-8Z'), '#8f5cd8', 7);
  }),
  caramel: ride(80, (p) => {
    p.shape(ellipse(0, 12, 134, 34), '#e8a552', 8);
    p.fill(ellipse(0, 5, 116, 20), '#ffd592');
    p.shape(path('M-46 3Q0-12 46 3Q50 20 38 16Q30 8 22 14Q14 28 6 14Q-8 6-16 14Q-26 24-34 12Q-48 14-46 3Z'), '#b8622f', 4);
  }),
  sakura: ride(80, (p) => {
    p.shape(path('M-78 0Q-66 32-6 34Q60 34 84 4L66 2L70-14Q30 8-20 2Q-56-2-78 0Z'), '#ffb3d1', 8);
    p.line(path('M-60 10Q0 30 62 10'), 4, '#ef86b0');
  }),
  melon: ride(120, (p) => {
    const ball = ellipse(0, 36, 84, 78);
    p.shape(ball, '#74d46c', 8);
    p.clip(ball, () => [-30, -10, 12, 32].forEach((x) => p.line(path(`M${x * 0.3}-4L${x - 5} 18L${x + 5} 36L${x - 5} 54L${x * 0.3} 78`), 10, '#2f8f4a')));
    p.shine(-20, 14, 16, 8);
  }),
  star: ride(110, (p) => {
    p.shape(path('M-76-14C-68 62 68 62 78-14C50 22-46 22-76-14Z'), '#ffe07a', 8);
    [[-34, 20], [8, 32], [42, 18]].forEach(([x, y]) => p.fill(ellipse(x, y, 11, 8), '#f3c955'));
    p.shape(star(-74, -14, 5, 13, 6), '#fff6c2', 4);
  }),
  rainbow: ride(88, (p) => {
    const puffs = [[-52, 14, 40], [52, 14, 40], [-24, 8, 48], [24, 8, 48], [0, 20, 52]] as const;
    puffs.forEach(([x, y, r]) => p.line(ellipse(x, y, r, r * 0.86), 8));
    puffs.forEach(([x, y, r]) => p.fill(ellipse(x, y, r + 1, r * 0.86 + 1), C.white));
    (['#ff6f8b', '#ffc04a', '#6fdc9a', '#6fb8ff'] as const).forEach((c, i) => p.line(path(`M-50 ${10 + i * 6}Q0 ${22 + i * 6} 50 ${10 + i * 6}`), 6, c));
  }),
  ...Object.fromEntries(Object.entries(CAST_ART).flatMap(([id, art]) => (art.ride ? [[id, ride(110, art.ride, 240)]] : []))),
};
