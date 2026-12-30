import { ellipse, path, rect, type Pen } from '../Pen';
import { clouds, dots, enrich, eyes, feast, floater, flyer, form, ground, hanging, hills, mote, scenery, sky, standing, treat, wings, type MapArt } from './kit';

const bamboo = (color: string, light: string) => (p: Pen): void => ([[-26, 190], [0, 226], [26, 176]] as const).forEach(([x, h], i) => {
  p.fill(rect(x - 7, -h, 14, h + 6, 5), i === 1 ? light : color);
  for (let y = 30; y < h; y += 38) p.line(path(`M${x - 7} ${-y}H${x + 7}`), 3, '#ffffff', 0.55);
  p.fill(path(`M${x + 6} ${-h + 30}Q${x + 30} ${-h + 10} ${x + 46} ${-h + 28}Q${x + 26} ${-h + 40} ${x + 6} ${-h + 30}Z`), light);
  p.fill(path(`M${x - 6} ${-h + 64}Q${x - 28} ${-h + 44} ${x - 44} ${-h + 62}Q${x - 26} ${-h + 76} ${x - 6} ${-h + 64}Z`), color);
});
const roofs = (wall: string, roof: string) => (p: Pen): void => {
  p.fill(rect(-62, -66, 124, 72, 4), wall);
  [[-46, -46], [-8, -46], [30, -46]].forEach(([x, y]) => { p.fill(rect(x, y, 22, 30, 3), '#ffe9a8'); p.line(path(`M${x + 11} ${y}V${y + 30}M${x} ${y + 15}H${x + 22}`), 2.5, '#b98a63'); });
  p.fill(path('M-86-62Q-58-72-48-102H48Q58-72 86-62Z'), roof);
  p.fill(rect(-36, -134, 72, 34, 3), wall);
  p.fill(path('M-54-128Q-34-136-26-156H26Q34-136 54-128Z'), roof);
};
const spring = (p: Pen): void => {
  p.fill(ellipse(0, -10, 150, 36), '#b5aebb');
  p.fill(ellipse(0, -14, 124, 24), '#a8ecec');
  [[-62, -8, 34], [-34, 0, 30], [0, 3, 32], [36, 0, 30], [62, -8, 32]].forEach(([x, y, r]) => p.fill(ellipse(x, y, r, 22), '#cfc8d4'));
  p.line(path('M-28-34Q-40-50-28-64T-28-92M4-38Q-8-56 4-70T4-100M34-34Q22-50 34-64T34-88'), 7, '#ffffff', 0.7);
};
const gate = (p: Pen): void => {
  p.fill(path('M-46 6L-40-96H-26L-30 6ZM46 6L40-96H26L30 6Z'), '#f2705c');
  p.fill(rect(-52, -82, 104, 11, 3), '#f2705c');
  p.fill(path('M-70-114Q0-98 70-114L64-94Q0-86-64-94Z'), '#d9503f');
};
const stone = (p: Pen): void => {
  p.fill(rect(-8, -34, 16, 38, 3), '#b5aebb');
  p.fill(rect(-18, -2, 36, 8, 3), '#a39cab');
  p.fill(rect(-14, -56, 28, 22, 4), '#cfc8d4');
  p.fill(rect(-7, -51, 14, 13, 3), '#ffe08a');
  p.fill(path('M-26-54Q0-60 0-74Q0-60 26-54Z'), '#a39cab');
};
const bucket = (p: Pen): void => {
  p.fill(path('M-24-30H24L20 4H-20Z'), '#e8b87a');
  p.fill(rect(-24, -18, 48, 6), '#b98a52');
  p.fill(ellipse(-4, -31, 20, 16), '#ffe15a');
  p.fill(rect(6, -40, 14, 18, 3), '#ffffff');
};

/** 13 竹林溫泉 */
export const onsenArt: MapArt = enrich({
  sky: sky('#9fd8d0', '#fff1e0', (p) => {
    p.fill(ellipse(230, 140, 104, 104), '#ffb3a0', 0.85);
    dots(p, '#ffffff', 0.35, 0.9, 14);
  }),
  layers: [
    clouds('#ffffff', '#e6f2ee', 0.95),
    hills('#bfe3cf', '#a8d6bb', [[320, -52, 0.8, roofs('#fff4e2', '#7f9fc0')], [880, -56, 0.9, roofs('#fff4e2', '#c98f7f')]]),
    { speed: 0.32, alpha: 0.85, art: scenery(250, [[90, 6, 1, bamboo('#8fcf8a', '#a8de9a')], [350, 6, 1.05, spring], [590, 6, 0.95, bamboo('#8fcf8a', '#a8de9a')], [810, 6, 1.05, gate], [1000, 6, 1, bamboo('#84c784', '#a0d894')], [1190, 6, 0.8, spring]]) },
  ],
  ground: ground({ top: '#e2c79a', shade: '#f8e6c0', base: '#9c8794', spot: '#84707e', bands: ['#a8ecec', '#6f5d6b'], deep: '#7f6b7a', edge: 'brick' }),
  pit: ['#6fb8bf', '#3f7f94'],
  platform: { base: '#a8d67f', top: '#d3f0a8', dot: '#6fa852' },
  looks: {
    low: [
      // 溫泉饅頭
      standing(86, 64, (p) => {
        form(p, 'M-38-6Q-40-54 0-54Q40-54 38-6Q0 4-38-6Z', '#c98a5c', 8);
        p.fill(ellipse(-14, -42, 22, 9, -0.3), '#e8b488');
        p.line(path('M-9-58Q-14-66-9-73M9-58Q4-66 9-73'), 4, '#ffffff');
        p.face(0, -22, 1.05, 'mad');
      }),
      // 木桶
      standing(84, 70, (p) => {
        form(p, 'M-36-52H36L29 0Q0 6-29 0Z', '#e8b87a', 8);
        p.fill(path('M-33-40H33L32-32H-32ZM-30-12H30L29-5H-29Z'), '#b98052');
        p.shape(ellipse(0, -52, 72, 16), '#a8ecec', 6);
        p.shape(ellipse(16, -58, 18, 14), '#ffe15a', 4);
        p.face(0, -24, 0.95, 'mad');
      }),
      // 竹筍
      standing(76, 74, (p) => {
        form(p, 'M-32 0Q-30-42 0-68Q30-42 32 0Q0 6-32 0Z', '#d9b06f', 8);
        p.shape(path('M-32 0Q-28-26 0-36Q-4-14-10 3Z'), '#b98a4e', 5);
        p.shape(path('M32 0Q28-26 0-36Q4-14 10 3Z'), '#c99a5c', 5);
        p.fill(path('M-6-60L0-72L6-60Z'), '#9fd87a');
        p.face(0, -26, 0.9, 'mad');
      }),
    ],
    tall: [
      // 竹子
      standing(74, 154, (p) => {
        [0, -50, -100].forEach((y, i) => { p.shape(rect(-23, y - 49, 46, 49, 9), i % 2 ? '#a4dc82' : '#8fce72', 7); p.fill(rect(-16, y - 42, 8, 34, 4), '#d6f5b8', 0.8); });
        form(p, 'M22-104Q44-126 50-106Q42-90 22-96Z', '#7fc26a', 5);
        form(p, 'M-22-58Q-44-78-50-58Q-42-44-22-50Z', '#7fc26a', 5);
        p.face(0, -74, 0.85, 'mad');
      }),
      // 狸貓石像
      standing(80, 150, (p) => {
        p.shape(ellipse(0, -42, 74, 84), '#b88a66', 8);
        p.fill(ellipse(0, -34, 50, 58), '#fbe6c8');
        p.shape(ellipse(0, -104, 60, 52), '#c89a74', 8);
        form(p, 'M-44-122Q0-168 44-122Q0-112-44-122Z', '#ffd98a', 7);
        [-13, 13].forEach((x) => p.fill(ellipse(x, -103, 21, 19, x / 30), '#8a5f45'));
        p.face(0, -100, 0.85, 'mad');
        p.line(path('M-6-30Q0-24 6-30'), 4, '#c99a74');
      }),
    ],
    hang: [
      // 溫泉暖簾燈籠
      hanging('#a8784e', 50, (p) => {
        p.shape(rect(-38, -42, 76, 84, 26), '#fff6e4', 9);
        p.line(path('M-36-20H36M-36 22H36'), 4, '#e8cfa8');
        [-50, 38].forEach((y) => p.shape(rect(-24, y, 48, 12, 4), '#d9503f', 6));
        p.line(path('M-10-34Q-14-28-10-22M0-36Q-4-29 0-22M10-34Q6-28 10-22'), 3.5, '#f2705c');
        p.face(0, 2, 1.1, 'mad');
      }),
      // 毛巾猴子
      hanging('#a8784e', 48, (p) => {
        [-42, 42].forEach((x) => p.shape(ellipse(x, 0, 24, 26), '#e0a884', 6));
        p.shape(ellipse(0, 0, 82, 78), '#a87456', 9);
        p.fill(ellipse(0, 9, 62, 50), '#ffc9ac');
        p.shape(rect(-26, -48, 52, 15, 5), '#ffffff', 6);
        p.face(0, 6, 1.1, 'dizzy');
      }),
    ],
    bob: [
      floater('#a8ecec', wings('#ffffff')),
      // 小鴨
      flyer((p) => {
        p.shape(ellipse(4, -20, 58, 38), '#ffe15a', 7);
        form(p, 'M22-28Q42-44 38-18Z', '#ffe15a', 6);
        p.shape(ellipse(-10, -44, 40, 38), '#ffe15a', 7);
        p.shape(ellipse(-32, -40, 17, 11), '#ff9a3c', 5);
        p.face(-9, -45, 0.6, 'mad');
      }),
    ],
    drop: [
      // 冷泉水滴石
      standing(72, 74, (p) => {
        p.shape(path('M-34-12L-26-46L-4-66L24-54L35-20L22 2H-22Z'), '#b5aebb');
        p.fill(path('M-22-44L-4-60L8-46Z'), '#e2dce8');
        p.fill(ellipse(14, -54, 18, 10, 0.4), '#8fcf7a');
        p.face(0, -26, 0.95, 'mad');
      }),
    ],
  },
}, {
  treats: [
    // 溫泉蛋
    treat((p) => { form(p, 'M0-21Q18-14 17 5Q15 19 0 19Q-15 19-17 5Q-18-14 0-21Z', '#fff4e4'); p.fill(ellipse(0, 7, 18, 14), '#ffb93c'); eyes(p, -6); }),
    // 三色糰子
    treat((p) => p.at(0, 0, 0.35, 1, () => { p.line(path('M0-24V27'), 6); p.line(path('M0-24V27'), 2.5, '#f0d3a0'); ['#ffb0c4', '#ffffff', '#b8e08a'].forEach((c, i) => p.shape(ellipse(0, -14 + i * 14, 19, 17), c, 4)); })),
    // 小饅頭
    treat((p) => { form(p, 'M-19 10Q-20-17 0-17Q20-17 19 10Q0 17-19 10Z', '#c98a5c'); p.shine(-7, -9, 9, 5); eyes(p, 3); }),
    // 咖啡牛奶
    treat((p) => { p.shape(path('M-7-18H7V-10Q13-6 13 0V19Q0 23-13 19V0Q-13-6-7-10Z'), '#d9a878'); p.fill(rect(-10, 2, 20, 10, 2), '#fff4e4'); p.shape(rect(-9, -23, 18, 8, 3), '#7f9fe0', 4); }),
    // 仙貝
    treat((p) => { p.shape(ellipse(0, 0, 38, 36), '#e0a45c'); p.shape(rect(-9, 0, 18, 18, 3), '#3f5f55', 4); eyes(p, -7); }),
  ],
  // 溫泉料理
  bigTreat: feast((p) => {
    p.shape(rect(-38, 14, 76, 18, 6), '#b9604a', 7);
    form(p, 'M-30-4H30Q28 18 0 18Q-28 18-30-4Z', '#7f9fc0', 6);
    p.shape(ellipse(0, -6, 60, 18), '#ffe9b0', 5);
    p.shape(ellipse(-12, -13, 22, 17), '#ffffff', 4);
    p.fill(ellipse(-12, -13, 10, 9), '#ffb93c');
    form(p, 'M4-10Q12-30 28-20Q26-6 10-6Z', '#ff9a7a', 4);
    p.face(0, 9, 0.65);
  }),
  ambient: [mote((p) => p.fill(path('M-10 2Q0-9 11-2Q2 8-10 2Z'), '#a8de9a')), mote((p) => p.fill(ellipse(0, 0, 20, 20), '#ffffff', 0.5)), mote((p) => p.fill(ellipse(0, 0, 11, 8, 0.5), '#ffc4d0'))],
  far: [[200, -10, 0.95, bamboo('#c9e8cc', '#d6f0d4')], [390, -10, 1.15, bamboo('#c9e8cc', '#d6f0d4')], [700, -10, 1, bamboo('#c9e8cc', '#d6f0d4')], [990, -10, 1.2, bamboo('#c9e8cc', '#d6f0d4')], [1170, -10, 0.9, bamboo('#c9e8cc', '#d6f0d4')]],
  mid: [[190, -30, 0.7, gate], [500, -30, 0.8, roofs('#fff4e2', '#a8bf8a')], [760, -26, 0.75, bamboo('#a8d8a4', '#bfe6b4')], [1060, -30, 0.7, roofs('#fff4e2', '#d99a8a')]],
  road: [[90, 4, 0.9, stone], [300, 4, 0.8, bucket], [520, 4, 0.9, stone], [740, 4, 0.8, bucket], [950, 4, 0.9, stone], [1150, 4, 0.8, bucket]],
  looks: {},
});
