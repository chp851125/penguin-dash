import { C, ellipse, path, rect, star, type Pen } from '../../Pen';
import { eyes, feast, flyer, form, hanging, mote, standing, treat, type Extra } from '../kit';

/** 楓葉輪廓，高約 44 */
const LEAF = 'M0 22L3 8L16 11L13 4L24-4L18-7L20-17L10-13L7-9L6-22L0-28L-6-22L-7-9L-10-13L-20-17L-18-7L-24-4L-13 4L-16 11L-3 8Z';

const canyon = (body: string, stripe: string) => (p: Pen): void => {
  const rock = path('M-190 30L-168-96L-120-104L-104-168L36-176L60-118L132-110L176 30Z');
  p.fill(rock, body);
  p.clip(rock, () => [-150, -104, -58, -14].forEach((y, i) => p.fill(rect(-200, y, 400, i % 2 ? 10 : 18), stripe)));
};
const windmill = (p: Pen): void => {
  p.fill(path('M-28 6L-17-92H17L28 6Z'), '#fff0d6');
  p.fill(path('M-24-88Q0-128 24-88Z'), '#d97a50');
  p.fill(path('M-9 6V-16Q0-28 9-16V6Z'), '#b3683f');
  p.at(0, -92, 0.35, 1, () => { for (let i = 0; i < 4; i++) p.at(0, 0, (i * Math.PI) / 2, 1, () => { p.fill(rect(-3, -64, 5, 64, 2), '#b3683f'); p.fill(rect(2, -62, 15, 46, 3), '#fff8ea'); }); });
  p.fill(ellipse(0, -92, 13, 13), '#d97a50');
};
const barn = (p: Pen): void => {
  p.fill(path('M-58 6V-56L-38-88L0-104L38-88L58-56V6Z'), '#e58a66');
  p.fill(path('M-68-52L-42-94L0-112L42-94L68-52L58-50L36-84L0-100L-36-84L-58-50Z'), '#a8593c');
  p.fill(rect(-22, -44, 44, 50, 3), '#fff0d6');
  p.line(path('M-20-42L20 4M20-42L-20 4'), 4, '#e58a66');
  p.fill(ellipse(0, -72, 20, 20), '#ffe39a');
};
const poplar = (color: string, light: string) => (p: Pen): void => {
  p.fill(rect(-5, -24, 10, 30, 3), '#b98a63');
  p.fill(ellipse(0, -78, 50, 124), color);
  p.fill(ellipse(-9, -96, 16, 62, 0.1), light, 0.7);
};
const hay = (p: Pen): void => {
  p.fill(ellipse(0, -24, 56, 54), '#f0c063');
  p.line(path('M14-16C4-4-18-12-16-26C-14-40 8-42 12-28C14-18-2-16-4-24'), 4, '#cf9840');
};
const patch = (p: Pen): void => ([[-24, 1], [16, 1.35]] as const).forEach(([x, s]) => p.at(x, 2, 0, s, () => {
  p.fill(ellipse(-9, -13, 22, 26), '#f59a44');
  p.fill(ellipse(9, -13, 22, 26), '#f59a44');
  p.fill(ellipse(0, -13, 20, 28), '#ffb162');
  p.fill(rect(-2.5, -34, 5, 10, 2), '#7fae5c');
}));
const rail = (p: Pen): void => {
  [-38, 0, 38].forEach((x) => p.fill(rect(x - 5, -42, 10, 46, 3), '#d99b66'));
  [-34, -18].forEach((y) => p.fill(rect(-54, y, 108, 7, 3), '#efb983'));
};

export const mapleExtra: Extra = {
  treats: [
    // 楓葉餅乾
    treat((p) => {
      p.at(0, 2, 0, 0.86, () => p.shape(path(LEAF), '#f2a04c', 6));
      p.line(path('M0 12V-14M0 0L-10-7M0 0L10-7'), 2.5, '#fff0d0');
    }),
    // 小鬆餅
    treat((p) => {
      p.shape(rect(-20, 6, 40, 12, 6), '#dc9a50');
      p.shape(rect(-19, -4, 38, 12, 6), '#efb566');
      form(p, 'M-18-4Q-18-13 0-13Q18-13 18-4Q14 6 9-1Q4 9-1 0Q-8 6-11-2Q-16 2-18-4Z', '#b0602c', 4);
      p.shape(rect(-6, -19, 13, 10, 3), '#fff0a0', 4);
    }),
    // 肉桂捲
    treat((p) => {
      p.shape(ellipse(0, 0, 38, 36), '#e2a35c');
      p.line(path('M14 5C8 18-15 14-14-2C-13-15 9-15 9-1C9 8-5 8-5-1'), 4.5, '#9c5a2c');
      p.line(path('M-13-11Q-7-6-9 1M4-15Q8-8 5-3'), 4, '#fffaf0');
    }),
    // 焦糖蘋果
    treat((p) => {
      p.line(path('M0-8V-25'), 7);
      p.line(path('M0-8V-25'), 3, '#f0d3a0');
      form(p, 'M0-9C14-17 23-5 18 8C13 21 4 20 0 17C-4 20-13 21-18 8C-23-5-14-17 0-9Z', '#e8503c');
      p.fill(path('M-15-8C-8-13-4-9 0-8C4-9 8-13 15-8Q14 0 9-2Q6 5 1-1Q-5 5-8-2Q-13 1-15-8Z'), '#c9762c');
      eyes(p, 8);
    }),
    // 栗子
    treat((p) => {
      form(p, 'M0-20Q21-9 19 6Q16 18 0 18Q-16 18-19 6Q-21-9 0-20Z', '#a35a34');
      p.fill(path('M-17 7Q0 0 17 7Q14 16 0 16Q-14 16-17 7Z'), '#efc890');
      p.shine(-7, -6, 6, 9, 0.5);
    }),
    // 南瓜派
    treat((p) => {
      form(p, 'M-19-8L4 20L22-8Z', '#f59a3c');
      form(p, 'M-22-8Q-22-18-14-16Q-10-22-4-17Q2-22 7-17Q13-22 17-16Q25-17 24-8Z', '#dc9a50');
      p.fill(ellipse(3, -4, 14, 9), '#fffaf0');
    }),
  ],
  // 大鬆餅塔
  bigTreat: feast((p) => {
    ['#cf8842', '#e2a052', '#cf8842', '#efb566'].forEach((color, i) => p.shape(rect(-34 + (i % 2) * 3, 20 - i * 12, 66, 14, 7), color, 6));
    form(p, 'M-28-16Q-28-26 0-26Q30-26 30-16V6Q25 14 21 4V-6Q15-12 11-2V16Q5 23 1 12V-4Q-6-10-10-2Q-16 8-20-3Q-28-2-28-16Z', '#a8552a', 4);
    p.shape(rect(-11, -37, 23, 15, 4), '#fff0a0', 5);
    p.at(24, -32, 0.4, 0.62, () => p.shape(path(LEAF), '#f2603f', 7));
    p.face(0, 13, 0.6);
  }),
  ambient: ['#f2603f', '#ffab3e', '#ffd070'].map((color) => mote((p) => p.at(0, 1, 0, 0.45, () => p.fill(path(LEAF), color)))),
  far: [[210, -20, 1.15, canyon('#f0b48c', '#f7cba6')], [690, -10, 0.95, canyon('#f3bd96', '#fad6b4')], [1110, -20, 1.1, canyon('#edac84', '#f7cba6')]],
  mid: [[100, -46, 0.95, windmill], [270, -34, 0.9, poplar('#f2a24c', '#ffd28c')], [440, -44, 0.9, barn], [640, -36, 1, poplar('#e87a4c', '#ffb48c')], [820, -48, 0.8, windmill], [980, -34, 0.95, poplar('#f7c050', '#ffe6a0')], [1160, -42, 0.8, barn]],
  road: [[60, 4, 0.9, hay], [210, 4, 0.9, rail], [370, 4, 0.85, patch], [560, 4, 0.8, hay], [710, 4, 0.9, patch], [880, 4, 0.9, rail], [1030, 4, 0.8, patch], [1180, 4, 0.95, hay]],
  looks: {
    low: [
      // 蘋果怪
      standing(82, 76, (p) => {
        form(p, 'M0-52C24-68 44-44 36-18C28 8 8 6 0 2C-8 6-28 8-36-18C-44-44-24-68 0-52Z', '#e8503c', 8);
        p.line(path('M0-52Q0-66 8-74'), 7);
        form(p, 'M6-62C14-78 30-76 36-68C28-58 16-56 6-62Z', '#8fce5c', 5);
        p.shine(-20, -42, 9, 14, 0.5);
        p.face(0, -24, 1, 'mad');
      }, 0.92),
      // 乾草捲
      standing(82, 70, (p) => {
        p.shape(ellipse(0, -30, 70, 64), '#f0bb58');
        p.line(path('M-26-46Q0-62 26-46M-28-12Q0 2 28-12'), 5, '#c98e34');
        p.fill(ellipse(0, -30, 48, 36), '#ffdc96');
        p.face(0, -31, 0.95, 'mad');
      }, 0.94),
    ],
    tall: [
      // 蜂蜜罐塔
      standing(74, 154, (p) => {
        [[0, 60, '#ffb52e'], [-50, 54, '#ffc95c'], [-97, 46, '#ffb52e']].forEach(([y, w, color], i) => {
          const [top, width] = [y as number, w as number];
          p.shape(rect(-width / 2, top - 44, width, 44, 12), color as string, 7);
          p.shape(rect(-width / 2 + 3, top - 53, width - 6, 13, 5), '#fff1dc', 6);
          if (i) p.fill(rect(-13, top - 31, 26, 17, 4), '#fff1dc');
        });
        p.face(0, -23, 0.85, 'mad');
      }, 0.96),
    ],
    hang: [
      // 椒鹽捲餅
      hanging('#8f5a34', 48, (p) => {
        const knot = path('M-10 34C-60 40-66-34-24-34C10-34 14 6 26 34M10 34C60 40 66-34 24-34C-10-34-14 6-26 34');
        p.line(knot, 32);
        p.line(knot, 19, '#c97a3c');
        [[-46, -6], [-28, -32], [28, -32], [46, -6], [0, -2], [-30, 32], [30, 32]].forEach(([x, y]) => p.fill(ellipse(x, y, 5, 4), '#fff6e4'));
        p.shape(ellipse(0, 4, 48, 40), '#e2a05a', 6);
        p.face(0, 3, 0.85, 'mad');
      }),
    ],
    bob: [
      // 貓頭鷹
      flyer((p) => {
        [-1, 1].forEach((s) => form(p, `M${s * 18}-32Q${s * 50}-54 ${s * 48}-24Q${s * 34}-12 ${s * 18}-16Z`, '#a8653c', 6));
        form(p, 'M-24-48L-15-62L0-54L15-62L24-48V-18Q22 0 0 0Q-22 0-24-18Z', '#c98350', 7);
        p.fill(ellipse(0, -10, 28, 16), '#ffe3b8');
        [-10, 10].forEach((x) => { p.shape(ellipse(x, -34, 21, 21), '#fffaf0', 4); p.fill(ellipse(x, -34, 9, 10), C.ink); });
        form(p, 'M-4-27H4L0-19Z', '#ffa032', 3);
      }),
    ],
    drop: [
      // 刺栗子
      standing(78, 74, (p) => {
        p.shape(star(0, -32, 16, 38, 29), '#a9b84c', 7);
        p.shape(ellipse(0, -28, 40, 34), '#a35a34', 5);
        p.face(0, -30, 0.78, 'mad');
      }, 0.95),
    ],
  },
};
