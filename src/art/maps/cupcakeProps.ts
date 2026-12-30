import type { ArtDef } from '../bake';
import { C, ellipse, path, rect, star, type Pen } from '../Pen';
import { ANGRY, hanging, standing, wings, type Look } from './kit';

// ---- 吃的東西：約 38x38，原點在中心 ----
const treat = (draw: (p: Pen) => void): ArtDef => ({ w: 60, h: 60, ox: 30, oy: 30, draw });
const eyes = (p: Pen, y = 2, gap = 6): void => {
  [-gap, gap].forEach((x) => p.fill(ellipse(x, y, 4, 5.5), C.ink));
};

const bear = (color: string, light: string): ArtDef => treat((p) => {
  [-11, 11].forEach((x) => p.shape(ellipse(x, -14, 12, 12), color, 5));
  [-12, 12].forEach((x) => p.shape(ellipse(x, 15, 13, 10), color, 5));
  p.shape(path('M-15-4C-15-20 15-20 15-4C15 0 14 3 13 6C17 18-17 18-13 6C-14 3-15 0-15-4Z'), color, 5);
  p.fill(ellipse(0, 9, 15, 11), light);
  p.fill(ellipse(0, -2, 10, 7), light);
  p.fill(ellipse(0, -4, 4, 3), C.ink);
  eyes(p, -8);
  p.shine(-8, -13, 6, 3);
});
const wrapped = treat((p) => {
  [-1, 1].forEach((s) => p.shape(path(`M${s * 11} 0L${s * 25}-11Q${s * 20} 0 ${s * 25} 11Z`), '#ffd34d', 5));
  const ball = ellipse(0, 0, 29, 27);
  p.shape(ball, '#ff6f97', 5);
  p.clip(ball, () => [-14, 0, 14].forEach((x) => p.line(path(`M${x}-18Q${x + 9} 0 ${x} 18`), 4.5, C.white)));
  p.shine(-6, -8, 7, 4);
});
const macaron = treat((p) => {
  p.shape(path('M-19-3Q-19-18 0-18Q19-18 19-3Z'), '#b79bff', 5);
  p.shape(path('M-19 5Q-19 17 0 17Q19 17 19 5Z'), '#b79bff', 5);
  p.shape(rect(-20, -4, 40, 9, 4.5), '#fff3dc', 4);
  p.shine(-8, -12, 10, 4, -0.2);
  eyes(p, -8);
});
const berry = treat((p) => {
  p.shape(path('M0 20C-24 6-20-13 0-10C20-13 24 6 0 20Z'), '#ff4f6d', 5);
  [[-9, -1], [0, 4], [9, -1], [-5, 9], [5, 9]].forEach(([x, y]) => p.fill(ellipse(x, y, 2.6, 4), '#ffe08a'));
  p.shape(path('M0-8L-13-15L-5-17L0-23L5-17L13-15Z'), '#54c878', 4);
});
const cup = treat((p) => {
  p.shape(path('M-14 2H14L10 19H-10Z'), '#6fcff5', 5);
  [-6, 0, 6].forEach((x) => p.line(path(`M${x} 6V16`), 2, '#c9f0ff'));
  p.shape(path('M-18 3C-22-8-12-11-10-12C-8-22 8-22 10-12C12-11 22-8 18 3Q0 8-18 3Z'), '#fff1f5', 5);
  p.fill(rect(-9, -5, 7, 3, 1.5), C.pink);
  p.fill(rect(4, -9, 7, 3, 1.5), C.mint);
  p.shape(ellipse(0, -20, 9, 9), '#ff4f6d', 4);
});

export const treats: ArtDef[] = [bear('#ff6b8f', '#ffc0d0'), wrapped, macaron, bear('#36cfae', '#b5f3e3'), berry, cup, bear('#ffb52e', '#ffe6a3')];

/** 大份：戴皇冠的三層鬆餅 */
export const bigTreat: ArtDef = {
  w: 96, h: 96, ox: 48, oy: 50,
  draw: (p) => {
    ['#d98f45', '#eeae62', '#f7c47c'].forEach((color, i) => p.shape(rect(-34 + i * 2, 12 - i * 14, 68 - i * 4, 17, 8.5), color, 6));
    p.fill(path('M-28-16H28Q30 0 22 0Q17-8 12-2V12Q7 18 3 10V-2Q-3-9-8 0Q-14 8-18-3Q-28 2-28-16Z'), '#a8562c');
    p.shape(path('M-15-20L-19-41L-8-32L0-45L8-32L19-41L15-20Z'), C.yellow, 5);
    p.fill(ellipse(0, -27, 7, 7), C.pink);
    p.face(0, 11, 0.62);
  },
};

// ---- 障礙物 ----
const fork = standing(84, 84, (p) => {
  p.shape(path('M-9 0V-24Q-26-28-26-46V-72Q-22-80-18-72V-50H-13V-76Q-9-84-5-76V-50H5V-76Q9-84 13-76V-50H18V-72Q22-80 26-72V-46Q26-28 9-24V0Z'), '#c9d6f2', 7);
  p.line(path('M-21-68V-46M-9-72V-54'), 3, C.white);
  p.shape(path('M-38 2Q-34-14-20-10Q-12-20 0-13Q12-20 20-10Q34-14 38 2Z'), '#fff6ea', 6);
}, 0.86);

const berryMonster = standing(90, 80, (p) => {
  p.shape(path('M0 2C-46-2-46-58-22-60C-10-62 10-62 22-60C46-58 46-2 0 2Z'), '#ff4f6d');
  [[-26, -40], [26, -40], [-28, -20], [28, -20], [-12, -6], [12, -6], [0, -50]].forEach(([x, y]) => p.fill(ellipse(x, y, 5, 8), '#ffd76b'));
  p.shape(path('M0-52L-32-58L-18-66L-22-80L-6-70L0-84L6-70L22-80L18-66L32-58Z'), '#46bd6c', 6);
  p.line(path('M-24-38L-8-31M24-38L8-31'), 5);
  p.fill(ellipse(-13, -26, 9, 11), C.ink);
  p.fill(ellipse(13, -26, 9, 11), C.ink);
  p.shape(path('M-14-15Q0-22 14-15Q10-3 0-3Q-10-3-14-15Z'), '#8d1f3c', 4);
  p.fill(path('M-9-17L-5-10L-1-18M9-17L5-10L1-18'), C.white);
}, 0.82);

const cakeSlice = standing(100, 70, (p) => {
  const slice = path('M-42 0L-36-40Q10-62 42-40V0Q0 6-42 0Z');
  p.shape(slice, '#ffe1a8');
  p.clip(slice, () => {
    p.fill(rect(-50, -24, 100, 8), '#ff8fae');
    p.fill(path('M-50-60H50V-34Q42-26 34-34Q24-22 14-34Q4-24-6-34Q-16-22-26-33Q-36-26-50-34Z'), C.white);
  });
  p.shape(ellipse(4, -58, 20, 18), '#ff4f6d', 6);
  p.face(-2, -10, 0.72, 'mad');
}, 0.9);

const candle = standing(70, 172, (p) => {
  p.fill(ellipse(0, -146, 52, 58), '#ffe27a', 0.35);
  p.shape(path('M0-168C20-146 14-126 0-126C-14-126-20-146 0-168Z'), '#ff9a2e', 6);
  p.fill(path('M0-152C9-142 7-131 0-131C-7-131-9-142 0-152Z'), '#fff0a0');
  p.line(path('M0-126V-114'), 5);
  const wax = rect(-22, -116, 44, 118, 8);
  p.shape(wax, '#fff');
  p.clip(wax, () => { for (let y = -130; y < 10; y += 28) p.line(path(`M-30 ${y + 22}L30 ${y}`), 11, '#7ddcf5'); });
  p.shape(path('M-24-116H24V-100Q18-90 12-100Q6-82-1-98Q-8-88-13-98Q-20-88-24-100Z'), '#ffb3c8', 6);
  p.face(0, -56, 0.72, 'mad');
}, 0.86);

const macaronTower = standing(90, 150, (p) => {
  ['#8fdcf5', '#ffb0c8', '#c5adff', '#ffd97a'].forEach((color, i) => p.at([0, 5, -4, 2][i], -i * 34, [0, 0.06, -0.05, 0.03][i], 1, () => {
    p.shape(path('M-30-2Q-30 2-22 2H22Q30 2 30-11H-30Z'), color, 7);
    p.shape(path('M-30-18Q-28-34 0-34Q28-34 30-18Z'), color, 7);
    p.shape(rect(-32, -20, 64, 10, 5), '#fff6e4', 5);
    p.shine(-13, -28, 14, 5, -0.2);
  }));
  p.fill(ellipse(-9, -92, 7, 9), C.ink);
  p.fill(ellipse(9, -92, 7, 9), C.ink);
}, 0.92);

const pipingBag = hanging('#ffb3c8', 56, (p) => {
  p.shape(path('M-46-50Q0-66 46-50L16 28H-16Z'), '#8fdcf5', 9);
  p.line(path('M-28-46L-9 24M28-46L9 24M0-54V24'), 3.5, '#c9f2ff');
  p.shape(path('M-15 28H15L9 46H-9Z'), '#d5dcf3', 6);
  p.shape(path('M-9 46H9Q8 60 0 64Q-8 60-9 46Z'), '#fff6ea', 5);
  p.shape(path('M-10-54Q-34-78-30-54Q-34-38-10-50ZM10-54Q34-78 30-54Q34-38 10-50Z'), C.pink, 6);
  p.face(0, -20, 1, 'mad');
});

const whisk = hanging('#d99556', 58, (p) => {
  p.shape(rect(-10, -74, 20, 44, 8), '#ff8f6b', 7);
  p.line(ellipse(0, 10, 84, 92), 12);
  p.line(ellipse(0, 10, 84, 92), 5, '#dbe4fa');
  p.line(ellipse(0, 10, 40, 92), 11);
  p.line(ellipse(0, 10, 40, 92), 5, '#dbe4fa');
  p.shape(path('M-38 26Q-22 12-8 24Q6 10 20 22Q34 14 38 28Q32 58 0 58Q-32 58-38 26Z'), '#fff6ea', 7);
  p.fill(ellipse(-9, 38, 7, 9), C.ink);
  p.fill(ellipse(9, 38, 7, 9), C.ink);
});

const flyingCup: Look = {
  art: {
    w: 120, h: 92, ox: 60, oy: 80,
    draw: (p) => {
      wings(C.white)(p);
      p.shape(path('M-22-24H22L16 0H-16Z'), '#7ddcf5', 7);
      p.shape(path('M-28-22C-32-38-18-42-16-44C-12-62 12-62 16-44C18-42 32-38 28-22Q0-14-28-22Z'), '#ffb3c8', 7);
      p.shape(ellipse(0, -60, 13, 13), '#ff4f6d', 5);
      p.face(0, -30, 0.7, 'mad');
    },
  },
};

const fallingDonut = standing(80, 72, (p) => {
  p.shape(ellipse(0, -31, 68, 62), '#eeb266');
  p.shape(path('M-32-32C-34-70 34-70 32-32C28-20 22-28 16-20C8-12 4-22-4-16C-12-10-18-22-24-20Q-30-22-32-32Z'), '#a8562c', 5);
  ([[-20, -46, C.yellow], [-2, -54, C.mint], [18, -46, C.pink], [24, -34, C.white]] as const).forEach(([x, y, color]) => p.at(x, y, x / 20, 1, () => p.fill(rect(-5, -2, 10, 4, 2), color)));
  p.fill(ellipse(0, -30, 40, 26), '#ffd9a0');
  p.face(0, -31, 0.75, 'mad');
});

const sugarStar = standing(80, 78, (p) => {
  p.shape(star(0, -34, 5, 40, 24), ANGRY);
  p.line(path('M-12-70L-18-88M10-72L14-92'), 5, '#ff9a8a');
  p.face(0, -32, 0.85, 'mad');
}, 0.92);

export const cakeLooks = { fork, berryMonster, cakeSlice, candle, macaronTower, pipingBag, whisk, flyingCup, fallingDonut, sugarStar };

/** 飄在空中的彩色糖針與花瓣 */
export const sprinkles: ArtDef[] = ['#ff8fae', '#ffd76b', '#7fe0d0', '#c5adff', '#ffffff'].map((color, i) => ({
  w: 24, h: 24, ox: 12, oy: 12,
  draw: (p) => (i % 2 ? p.fill(rect(-8, -3, 16, 6, 3), color) : p.fill(path('M0-9Q10-4 0 9Q-10-4 0-9Z'), color)),
}));
