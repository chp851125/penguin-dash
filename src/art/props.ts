import { C, ellipse, path, rect, star } from './Pen';
import type { ArtDef } from './bake';
import { BIG_HEART } from './skillArt';

// 障礙物：地面類原點在底部中央；懸掛類原點在本體中心
const pudding: ArtDef = {
  w: 110, h: 104, ox: 55, oy: 96,
  draw: (p) => {
    p.shape(path('M-44 0Q-38-54-29-62Q0-72 29-62Q38-54 44 0Q0 8-44 0Z'), '#ffd96b');
    p.shape(path('M-32-54Q-31-69 0-70Q31-69 32-54Q29-38 20-47Q9-31-2-45Q-15-31-20-46Q-29-38-32-54Z'), '#b8623c', 6);
    p.shine(-14, -62, 16, 5, -0.1);
    p.shape(ellipse(0, -77, 21, 21), C.pink, 6);
    p.shine(-4, -81, 6, 5);
    p.face(0, -23, 1, 'mad');
  },
};

const thornCandy: ArtDef = {
  w: 104, h: 104, ox: 52, oy: 92,
  draw: (p) => {
    p.shape(star(0, -42, 11, 44, 29), C.purple);
    p.fill(ellipse(0, -42, 50, 50), '#c5b0ff');
    p.shine(-13, -57, 14, 7);
    p.face(0, -42, 0.85, 'mad');
  },
};

const gummyStack: ArtDef = {
  w: 96, h: 178, ox: 48, oy: 170,
  draw: (p) => {
    (['#35cdb0', '#ffcf3a', '#ff5f8a'] as const).forEach((color, i) => {
      p.at((i - 1) * 3, -i * 50, (i - 1) * 0.05, 1, () => {
        p.shape(ellipse(-20, -50, 18, 18), color, 7);
        p.shape(ellipse(20, -50, 18, 18), color, 7);
        p.shape(path('M-34-6Q-40-52 0-54Q40-52 34-6Q30 2 0 2Q-30 2-34-6Z'), color);
        p.shine(-19, -42, 14, 7);
        p.face(0, -26, 0.9, i === 2 ? 'mad' : 'smile');
      });
    });
  },
};

const chocoTower: ArtDef = {
  w: 96, h: 182, ox: 48, oy: 174,
  draw: (p) => {
    const roll = rect(-30, -156, 60, 156, 12);
    p.shape(roll, '#d99556');
    p.clip(roll, () => {
      for (let y = -190; y < 20; y += 26) p.line(path(`M-40 ${y + 26}L40 ${y}`), 9, '#8a4a2c');
      p.fill(rect(-26, -156, 8, 156, 4), C.white, 0.35);
    });
    p.shape(ellipse(0, -158, 62, 20), '#fff4e2', 7);
    p.line(path('M-14-158Q-10-164 2-162Q14-160 8-155Q0-152-3-157'), 3.5, '#c98b57');
    p.fill(ellipse(0, -72, 58, 42), '#e9b078');
    p.face(0, -76, 1, 'mad');
  },
};

const lollipop: ArtDef = {
  w: 136, h: 400, ox: 68, oy: 330,
  draw: (p) => {
    p.shape(rect(-7, -350, 14, 310, 5), C.white, 7);
    for (let y = -338; y < -60; y += 34) p.line(path(`M-4 ${y + 9}L4 ${y}`), 5, '#ffb0c6');
    const ball = ellipse(0, 0, 114, 114);
    p.shape(ball, C.pink, 9);
    p.clip(ball, () => p.line(path('M0-44C40-44 44 30 4 40C-34 44-44 4-34-16'), 9, '#ffc3d4'));
    p.shine(-32, -34, 20, 10);
    p.face(0, 2, 1.25, 'dizzy');
  },
};

const donut: ArtDef = {
  w: 150, h: 410, ox: 75, oy: 330,
  draw: (p) => {
    p.line(path('M0-350V-52'), 13);
    p.line(path('M0-350V-52'), 7, '#c98540');
    const ring = new Path2D();
    ring.addPath(ellipse(0, 0, 132, 122));
    p.shape(ring, '#eeb266', 9);
    const icing = path('M-58-2C-60-36-32-54 0-54C34-54 60-34 58 0C54 16 44 8 38 16C30 30 20 20 10 26C0 36-12 34-18 24C-28 16-34 28-44 18C-50 10-56 12-58-2Z');
    p.shape(icing, C.mint, 5);
    ([[-38, -26, C.yellow, 0.6], [-18, -42, C.pink, -0.4], [14, -42, C.white, 0.5], [38, -24, C.pink, -0.7], [46, 2, C.yellow, 0.4], [-46, 2, C.white, -0.3]] as const).forEach(
      ([x, y, color, r]) => p.at(x, y, r, 1, () => p.fill(rect(-6, -2.5, 12, 5, 2.5), color)),
    );
    p.fill(ellipse(0, -4, 62, 44), '#7fe6d2');
    p.face(0, -6, 1, 'mad');
  },
};

const icicle: ArtDef = {
  w: 176, h: 150, ox: 88, oy: 8,
  draw: (p) => {
    p.shape(path('M-80 0H80V26C76 48 66 48 62 30C56 60 44 86 36 122C26 88 22 62 12 40C4 74-6 96-14 116C-24 92-28 60-34 38C-42 62-48 76-56 90C-64 68-74 44-80 26Z'), '#d9f5ff');
    p.shine(-52, 14, 34, 8, 0);
    p.shine(28, 16, 26, 7, 0);
    p.face(0, 20, 0.8, 'mad');
  },
};

const biscuit: ArtDef = {
  w: 236, h: 64, ox: 118, oy: 12,
  draw: (p) => {
    const slab = rect(-108, 0, 216, 38, 14);
    p.shape(slab, '#e8ad66');
    p.clip(slab, () => p.fill(rect(-110, 0, 220, 11), '#f7cb8e'));
    for (let i = -4; i <= 4; i++) p.fill(ellipse(i * 23, 23, 7, 7), '#bd7a3c');
  },
};

// 道具：原點都在中心
const jelly = (color: string): ArtDef => ({
  w: 48, h: 48, ox: 24, oy: 24,
  draw: (p) => {
    p.shape(path('M-17 14Q-20-16 0-17Q20-16 17 14Q0 19-17 14Z'), color, 6);
    p.fill(ellipse(-6, 1, 4, 6), C.ink);
    p.fill(ellipse(6, 1, 4, 6), C.ink);
    p.shine(-7, -9, 8, 4);
  },
});

const bigJelly: ArtDef = {
  w: 84, h: 84, ox: 42, oy: 42,
  draw: (p) => {
    [-19, 19].forEach((x) => p.shape(ellipse(x, -22, 20, 20), C.pink, 7));
    p.shape(path('M-31 24Q-38-26 0-28Q38-26 31 24Q0 33-31 24Z'), C.pink, 7);
    p.shine(-16, -16, 15, 7);
    p.face(0, 2, 0.85);
  },
};

const coin: ArtDef = {
  w: 50, h: 50, ox: 25, oy: 25,
  draw: (p) => {
    p.shape(ellipse(0, 0, 40, 40), C.yellow, 6);
    p.line(ellipse(0, 0, 29, 29), 2.5, '#e8a21c');
    p.fill(star(0, 0, 5, 9.5, 4.6), '#fff3b8');
  },
};

const bigCoin: ArtDef = {
  w: 88, h: 88, ox: 44, oy: 44,
  draw: (p) => {
    p.shape(ellipse(0, 0, 74, 74), C.yellow, 8);
    p.line(ellipse(0, 0, 56, 56), 3.5, '#e8a21c');
    p.shape(star(0, 1, 5, 21, 10.5), '#fff3b8', 5);
    p.shine(-20, -24, 14, 7);
  },
};

const heartSoda: ArtDef = {
  w: 72, h: 88, ox: 36, oy: 46,
  draw: (p) => {
    p.line(path('M6-22L14-38H22'), 9);
    p.line(path('M6-22L14-38H22'), 4.5, C.mint);
    const cup = path('M-24-20H24L18 28Q17 34 10 34H-10Q-17 34-18 28Z');
    p.shape(cup, '#ffb3c8', 7);
    p.clip(cup, () => p.fill(rect(-30, -22, 60, 14), C.white));
    p.shape(rect(-28, -27, 56, 11, 5.5), C.white, 6);
    p.fill(path('M0 25C-22 9-11-7 0 3C11-7 22 9 0 25Z'), C.pink);
  },
};

const magnet: ArtDef = {
  w: 78, h: 78, ox: 39, oy: 39,
  draw: (p) => p.at(0, 0, 0.35, 1, () => {
    const u = path('M-28 26V-4A28 28 0 0 1 28-4V26H11V-4A11 11 0 0 0-11-4V26Z');
    p.shape(u, C.pink, 7);
    p.clip(u, () => p.fill(rect(-30, 12, 60, 18), C.white));
    p.line(path('M-28 12H-11M11 12H28'), 3.5);
    p.shine(-19, -14, 7, 16, 0.5);
  }),
};

const bolt: ArtDef = {
  w: 72, h: 84, ox: 36, oy: 42,
  draw: (p) => {
    p.shape(path('M8-34L-24 6H-5L-10 34L25-9H5Z'), C.yellow, 8);
    p.line(path('M2-20L-10-5'), 4, '#fff3b8');
  },
};

const shield: ArtDef = {
  w: 84, h: 84, ox: 42, oy: 42,
  draw: (p) => {
    p.line(ellipse(0, 0, 68, 68), 6);
    p.fill(ellipse(0, 0, 68, 68), '#c8f3ff');
    p.fill(ellipse(4, 6, 50, 48), '#e9fbff');
    p.fill(star(3, 4, 5, 15, 7.5), '#6fc8f2');
    p.shine(-17, -19, 17, 8);
  },
};

const giantPuff: ArtDef = {
  w: 86, h: 84, ox: 43, oy: 44,
  draw: (p) => {
    p.shape(path('M-15 4H15L18 28Q0 36-18 28Z'), '#fff1dc', 7);
    const cap = path('M-35 6C-37-22-18-34 0-34C18-34 37-22 35 6Q0 17-35 6Z');
    p.shape(cap, C.orange, 7);
    p.clip(cap, () => ([[-18, -12, 15], [8, -22, 12], [22, -4, 15], [0, 2, 9]] as const).forEach(([x, y, r]) => p.fill(ellipse(x, y, r, r), '#fff1dc')));
    p.fill(ellipse(-6, 19, 4, 6), C.ink);
    p.fill(ellipse(6, 19, 4, 6), C.ink);
  },
};

/** 糖霜拉炮 */
const popper: ArtDef = {
  w: 84, h: 84, ox: 42, oy: 42,
  draw: (p) => {
    const cone = path('M-30 32L-8-14L14 8Z');
    p.shape(cone, '#8f7bf0', 7);
    p.clip(cone, () => [[-24, 16], [-12, 4]].forEach(([x, y]) => p.line(path(`M${x - 6} ${y - 8}L${x + 18} ${y + 16}`), 6, C.yellow)));
    p.shape(ellipse(4, -4, 34, 15), '#ffd6e4', 6);
    p.line(path('M10-14Q14-26 8-32M18-6Q28-10 33-4'), 5, C.pink);
    ([[22, -24, C.yellow], [32, -14, C.mint], [-4, -28, C.orange], [26, 10, C.pink]] as const).forEach(([x, y, c]) => p.shape(ellipse(x, y, 8, 8), c, 4));
  },
};

/** 金粉罐 */
const goldJar: ArtDef = {
  w: 76, h: 88, ox: 38, oy: 46,
  draw: (p) => {
    const jar = path('M-22-14H22Q28-6 27 8L24 28Q23 34 16 34H-16Q-23 34-24 28L-27 8Q-28-6-22-14Z');
    p.shape(jar, '#eafaff', 7);
    p.clip(jar, () => p.fill(path('M-32 2Q-16-6 0 2T32 2V40H-32Z'), '#ffc933'));
    p.shape(rect(-20, -27, 40, 13, 5), '#d99556', 6);
    p.fill(star(0, 17, 5, 11, 5.5), '#fff3b8');
    p.fill(star(18, -34, 4, 9, 3), '#ffc933');
    p.shine(-17, 0, 5, 12, 0.2);
  },
};

/** 彩虹糖漿 */
const syrup: ArtDef = {
  w: 72, h: 90, ox: 36, oy: 47,
  draw: (p) => {
    const bottle = path('M-9-26H9V-14Q24-8 24 10V26Q24 34 16 34H-16Q-24 34-24 26V10Q-24-8-9-14Z');
    p.shape(bottle, C.white, 7);
    p.clip(bottle, () => [C.pink, C.orange, C.yellow, C.mint, '#6fc8f2'].forEach((c, i) => p.fill(rect(-28, -12 + i * 10, 56, 10.5), c)));
    p.shape(rect(-12, -36, 24, 11, 4), '#8f7bf0', 6);
    p.shape(ellipse(0, 11, 30, 26), C.white, 4);
    p.line(path('M-9 7L-2 15M-2 7L-9 15M4 7Q11 5 10 9Q9 12 4 15H11'), 3.5);
  },
};

const bonusStar: ArtDef = {
  w: 86, h: 86, ox: 43, oy: 44,
  draw: (p) => {
    p.shape(star(0, 0, 5, 36, 20), '#ffe27a', 8);
    p.face(0, 0, 0.72);
  },
};

const potion: ArtDef = {
  w: 56, h: 68, ox: 28, oy: 36,
  draw: (p) => {
    p.shape(path('M-7-20H7V-8Q20-2 18 12Q16 26 0 26Q-16 26-18 12Q-20-2-7-8Z'), '#eafaff', 6);
    p.clip(path('M-7-20H7V-8Q20-2 18 12Q16 26 0 26Q-16 26-18 12Q-20-2-7-8Z'), () => p.fill(rect(-22, 2, 44, 30), C.pink));
    p.shape(rect(-9, -28, 18, 9, 3), '#d99556', 5);
    p.fill(path('M0 20C-12 11-6 3 0 9C6 3 12 11 0 20Z'), C.white);
    p.shine(-9, -1, 5, 8, 0.3);
  },
};

/** 收集型技能的鑰匙 */
const rune: ArtDef = {
  w: 72, h: 80, ox: 36, oy: 40,
  draw: (p) => {
    p.fill(ellipse(0, 0, 66, 70), '#dff6ff', 0.75);
    p.shape(path('M-5-4H5V26H16V18H5V12H12V4H5V-4Z'), '#ffcf3a', 6);
    p.shape(ellipse(0, -14, 30, 28), '#ffcf3a', 6);
    p.shape(ellipse(0, -14, 11, 10), '#6fd8ff', 4);
    p.shine(-8, -21, 8, 5);
  },
};

/** 追逐型技能的金豬，朝右邊跑 */
const runaway: ArtDef = {
  w: 104, h: 90, ox: 52, oy: 46,
  draw: (p) => {
    p.line(path('M-36-4Q-50-10-44-18Q-38-22-40-12'), 5);
    [-20, -6, 14, 28].forEach((x) => p.shape(rect(x - 6, 18, 12, 18, 5), '#e8a21e', 6));
    p.shape(path('M10-24L16-40L28-26Z'), '#ffb52e', 6);
    p.shape(ellipse(0, 0, 76, 56), '#ffd24a', 7);
    p.fill(ellipse(-4, 12, 46, 20), '#ffe894');
    p.shape(ellipse(34, 4, 18, 22), '#ffb52e', 5);
    p.fill(ellipse(32, 4, 4, 8), C.ink);
    p.fill(ellipse(39, 4, 4, 8), C.ink);
    p.fill(ellipse(17, -7, 8, 11), C.ink);
    p.fill(ellipse(19, -10, 3, 4), C.white);
    p.line(path('M-14-20H2'), 5);
    p.shine(-20, -12, 14, 8);
  },
};

export const OBSTACLES = { pudding, thornCandy, gummyStack, chocoTower, lollipop, donut, icicle, biscuit };
export const ITEMS = {
  jellyPink: jelly(C.pink), jellyMint: jelly(C.mint), jellyPurple: jelly(C.purple), bigJelly,
  coin, bigCoin, potion, bigHeart: BIG_HEART, heartSoda, magnet, bolt, shield, giantPuff, popper, goldJar, syrup, bonusStar, rune, runaway,
};
export const PROPS: Record<keyof typeof OBSTACLES | keyof typeof ITEMS, ArtDef> = { ...OBSTACLES, ...ITEMS };
export type PropKey = keyof typeof PROPS;
