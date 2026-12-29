import { C, ellipse, path, rect, type Pen } from '../../Pen';
import { eyes, feast, flyer, form, hanging, mote, standing, treat, type Extra } from '../kit';

const W = C.white;
const mountain = (body: string, cap: string) => (p: Pen): void => {
  p.fill(path('M-190 40Q-90-40-44-150Q0-186 44-150Q90-40 190 40Z'), body);
  p.fill(path('M-60-118Q-40-172 0-172Q40-172 60-118Q48-88 34-112Q22-76 6-108Q-8-72-24-110Q-42-84-60-118Z'), cap);
};
const teaHouse = (p: Pen): void => {
  p.fill(rect(-48, -58, 96, 64, 4), '#fdf3dc');
  [-30, 4].forEach((x) => p.fill(rect(x, -44, 26, 34, 3), '#ffe3a1'));
  p.line(path('M-17-44V-10M17-44V-10'), 3, '#c79a63');
  p.fill(path('M-78-50Q-40-62-30-92H30Q40-62 78-50Q60-42 0-46Q-60-42-78-50Z'), '#7fae62');
  p.fill(path('M-46-90Q-20-98-14-116H14Q20-98 46-90Z'), '#6b9a52');
  p.fill(rect(-58, 0, 116, 8, 3), '#c79a63');
};
const gate = (p: Pen): void => {
  [-34, 34].forEach((x) => p.fill(rect(x - 6, -86, 12, 92, 4), '#f2907a'));
  p.fill(path('M-62-104Q0-88 62-104L56-86Q0-76-56-86Z'), '#e5735f');
  p.fill(rect(-44, -70, 88, 9, 3), '#f2907a');
};
const bamboo = (p: Pen): void => [-26, -4, 20].forEach((x, i) => {
  const h = 150 + ((i * 37) % 50);
  p.fill(rect(x, -h, 11, h + 8, 5), ['#a7d878', '#8fc868', '#b6e088'][i]);
  for (let y = 26; y < h; y += 32) p.line(path(`M${x} ${-y}H${x + 11}`), 3, '#6fae52');
  p.fill(path(`M${x + 8} ${-h + 30}Q${x + 40} ${-h + 4} ${x + 52} ${-h + 26}Q${x + 28} ${-h + 34} ${x + 8} ${-h + 30}Z`), '#7fbf5c');
});
const stoneLamp = (p: Pen): void => {
  p.fill(rect(-7, -34, 14, 38, 3), '#c3cbb8');
  p.fill(rect(-18, -54, 36, 22, 4), '#d3dac8');
  p.fill(rect(-8, -50, 16, 14, 3), '#ffe39a');
  p.fill(path('M-28-52Q0-62 0-76Q0-62 28-52Z'), '#aab59c');
};
const fern = (p: Pen): void => [-0.9, -0.4, 0, 0.4, 0.9].forEach((r) => p.at(0, 2, r, 1, () => p.fill(path('M0 0Q-11-24 0-46Q11-24 0 0Z'), r ? '#79bf6a' : '#93d47e')));
const shrooms = (p: Pen): void => ([[-16, 1, '#ff9b8a'], [12, 1.35, '#ffc86b']] as const).forEach(([x, s, color]) => p.at(x, 2, 0, s, () => {
  p.fill(rect(-5, -16, 10, 18, 4), '#fff1dc');
  p.fill(path('M-17-14Q-16-34 0-34Q16-34 17-14Q0-8-17-14Z'), color);
  p.fill(ellipse(-5, -24, 7, 6), W);
}));

const ball = (color: string, y: number) => (p: Pen): void => p.shape(ellipse(0, y, 19, 17), color, 4);

export const matchaExtra: Extra = {
  treats: [
    // 三色糰子
    treat((p) => p.at(0, 0, 0.35, 1, () => {
      p.line(path('M0-24V25'), 7);
      p.line(path('M0-24V25'), 3, '#d9a860');
      ball('#ffb3cb', -14)(p);
      ball('#fffaf0', 0)(p);
      ball('#a9d96c', 14)(p);
    })),
    // 銅鑼燒
    treat((p) => {
      form(p, 'M-20 3Q-20 16 0 16Q20 16 20 3Z', '#c98245');
      p.shape(rect(-19, -3, 38, 8, 4), '#7a3b32', 4);
      form(p, 'M-20-3Q-18-18 0-18Q18-18 20-3Z', '#d99550');
      p.shine(-7, -12, 12, 4, -0.2);
      eyes(p, -8);
    }),
    // 抹茶捲
    treat((p) => {
      p.shape(ellipse(0, 0, 38, 36), '#9acb5a');
      p.line(path('M12 9C2 18-14 10-12-3C-10-13 6-14 8-3C9 4-1 6-3 0'), 5, '#fffbe8');
      p.fill(ellipse(9, -11, 6, 4), W, 0.7);
    }),
    // 大福
    treat((p) => {
      form(p, 'M-20 10C-22-10-10-17 0-17C10-17 22-10 20 10Q14 16 0 16Q-14 16-20 10Z', '#d8efb4');
      p.shine(-8, -9, 11, 5);
      eyes(p, 1);
      [-11, 11].forEach((x) => p.fill(ellipse(x, 6, 5, 3), C.blush));
    }),
    // 抹茶甜筒
    treat((p) => {
      form(p, 'M-11 2H11L0 24Z', '#eab46c');
      p.shape(ellipse(0, -7, 29, 26), '#a5d56a');
      form(p, 'M-15-3Q-10 6-5 0Q0 8 5 0Q10 6 15-3Z', '#a5d56a', 3);
      p.shine(-6, -14, 8, 4);
      p.fill(ellipse(7, -11, 5, 5), '#8d4a3a');
    }),
  ],
  // 抹茶聖代
  bigTreat: feast((p) => {
    form(p, 'M-26-8H26L14 32H-14Z', '#e4f8ea', 7);
    p.fill(path('M-21 4H21L16 18H-16Z'), '#9acb5a');
    p.fill(path('M-15 20H15L12 29H-12Z'), '#7a3b32');
    p.shape(ellipse(-12, -17, 28, 26), '#a5d56a', 6);
    p.shape(ellipse(12, -17, 28, 26), '#fff6e4', 6);
    p.shape(ellipse(0, -31, 24, 22), '#ffc3d3', 6);
    p.at(24, -30, 0.5, 1, () => p.shape(rect(-3, -15, 7, 30, 3), '#d99550', 4));
    p.face(0, 2, 0.6);
  }),
  ambient: ['#8fce62', '#b9e283', '#ffe9a6'].map((color) => mote((p) => {
    p.fill(path('M0-10Q10-1 0 10Q-10-1 0-10Z'), color);
    p.line(path('M0-6V7'), 1.5, W, 0.7);
  })),
  far: [[180, -20, 1.2, mountain('#b9dcc0', '#fbfdf0')], [610, -10, 0.9, mountain('#c7e4c4', '#eef7da')], [1010, -24, 1.35, mountain('#b4d8bf', '#fbfdf0')]],
  mid: [[110, -44, 0.9, teaHouse], [330, -30, 1, bamboo], [560, -40, 0.9, gate], [780, -34, 0.9, bamboo], [990, -42, 0.8, teaHouse], [1180, -30, 1.05, bamboo]],
  road: [[50, 4, 0.9, fern], [190, 4, 0.8, stoneLamp], [330, 4, 0.8, shrooms], [520, 4, 1, fern], [680, 4, 0.8, shrooms], [840, 4, 0.8, stoneLamp], [980, 4, 0.9, fern], [1130, 4, 0.9, shrooms]],
  looks: {
    low: [
      // 竹筍
      standing(74, 72, (p) => {
        form(p, 'M-30 2Q-28-40 0-70Q28-40 30 2Q0 8-30 2Z', '#e3c07c', 8);
        p.line(path('M-26-14Q-10-24 0-44Q10-24 26-14M-14-38Q-4-46 0-60'), 5, '#b98a4c');
        p.face(0, -14, 0.9, 'mad');
      }),
      // 毛毛蟲
      standing(100, 60, (p) => {
        [[-32, -14, 26], [-14, -16, 30], [6, -16, 32]].forEach(([x, y, d], i) => p.shape(ellipse(x, y, d, d), i % 2 ? '#c5ea7e' : '#93cf57', 7));
        p.line(path('M18-46L12-58M32-46L40-58'), 5);
        p.shape(ellipse(25, -28, 40, 40), '#c5ea7e', 7);
        p.face(26, -28, 0.7, 'mad');
      }),
    ],
    tall: [
      // 竹子
      standing(70, 156, (p) => {
        p.at(20, -112, 0.8, 1, () => form(p, 'M0 0Q-13-18 0-38Q13-18 0 0Z', '#8fd467', 6));
        p.at(-20, -80, -0.9, 1, () => form(p, 'M0 0Q-13-18 0-38Q13-18 0 0Z', '#8fd467', 6));
        [0, 1, 2, 3].forEach((i) => p.shape(rect(-19 + i, -38 - i * 37, 38 - i * 2, 38, 8), i % 2 ? '#8ccf5e' : '#a5de74', 7));
        p.shine(-9, -130, 6, 16, 0);
        p.face(0, -54, 0.8, 'mad');
      }),
    ],
    hang: [
      // 茶包
      hanging('#e9dcc0', 48, (p) => {
        form(p, 'M-24-42H24L44-20V40Q44 46 36 46H-36Q-44 46-44 40V-20Z', '#fff8e6', 9);
        p.fill(path('M-36 10H36V38H-36Z'), '#8fbf5a');
        p.fill(path('M-24-42H24L30-34H-30Z'), '#e0d3b4');
        p.face(0, -8, 1.1, 'mad');
      }),
    ],
    bob: [
      // 瓢蟲
      flyer((p) => {
        [-1, 1].forEach((s) => p.shape(ellipse(s * 30, -44, 34, 18, s * -0.5), '#e9fbff', 6));
        p.shape(ellipse(0, -26, 54, 50), '#ff6a5e', 7);
        p.line(path('M0-50V-36'), 4);
        [[-16, -40], [16, -40], [-20, -16], [20, -16]].forEach(([x, y]) => p.fill(ellipse(x, y, 10, 10), C.ink));
        p.fill(ellipse(0, -22, 34, 24), '#fff1dc');
        p.face(0, -23, 0.66, 'mad');
      }),
    ],
    drop: [
      // 栗子大福
      standing(74, 68, (p) => {
        form(p, 'M0-62Q34-46 34-20Q30 4 0 4Q-30 4-34-20Q-34-46 0-62Z', '#a8653c', 8);
        p.fill(path('M-31-12Q0-26 31-12Q26 2 0 2Q-26 2-31-12Z'), '#f0cf96');
        p.face(0, -26, 0.9, 'mad');
      }),
    ],
  },
};
