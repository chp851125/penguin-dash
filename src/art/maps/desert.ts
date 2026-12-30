import { ellipse, path, rect, star, type Pen } from '../Pen';
import { clouds, dots, enrich, eyes, feast, floater, flyer, form, ground, hanging, hills, mote, scenery, sky, standing, treat, wings, type MapArt } from './kit';

const pyramid = (light: string, dark: string) => (p: Pen): void => {
  p.fill(path('M-150 30L0-150L150 30Z'), light);
  p.fill(path('M0-150L150 30H40Z'), dark);
  p.line(path('M-92-38H46M-58-80H26M-122-2H52'), 4, dark, 0.7);
};
const cactus = (color: string, light: string) => (p: Pen): void => {
  p.fill(path('M-15 4V-96Q-15-114 0-114Q15-114 15-96V4Z'), color);
  p.line(path('M-12-36H-28Q-38-36-38-48V-66M12-52H28Q38-52 38-64V-80'), 19, color);
  p.line(path('M-5-96V-6M6-92V-6'), 3, light);
  p.fill(star(0, -116, 6, 13, 7), '#ff9fc0');
  p.face(0, -66, 0.6, 'sleep');
};
const palm = (p: Pen): void => {
  p.line(path('M0 4Q-12-60 8-118'), 15, '#d9a066');
  p.line(path('M-7-20L5-22M-8-46L5-49M-5-72L8-76M1-96L13-100'), 3, '#b87d45');
  for (const [r, s] of [[-2.5, 1], [-1.9, 0.9], [-0.7, 0.95], [-0.1, 1], [0.6, 0.85], [2.6, 0.85]] as const) p.at(8, -118, r, s, () => p.fill(path('M0 0Q34-26 72 6Q36-6 0 0Z'), '#7fcf9a'));
  [-4, 14].forEach((x) => p.fill(ellipse(x, -108, 15, 15), '#c98a52'));
};
const tentCamp = (a: string) => (p: Pen): void => {
  const body = path('M-72 6L-54-54L0-92L54-54L72 6Z');
  p.fill(body, '#fff4e0');
  p.clip(body, () => [-50, 0, 50].forEach((x) => p.fill(path(`M0-92L${x - 14} 8H${x + 14}Z`), a)));
  p.fill(path('M-15 6Q-12-36 0-44Q12-36 15 6Z'), '#a8683f');
  p.fill(path('M0-114L24-105L0-96Z'), a);
  p.line(path('M0-114V-90'), 3, '#b87d45');
};
const pot = (color: string) => (p: Pen): void => {
  p.fill(path('M-12-46H12V-38Q28-30 24-10Q20 4 0 4Q-20 4-24-10Q-28-30-12-38Z'), color);
  p.line(path('M-23-18L-12-24L0-18L12-24L23-18'), 4, '#fff4e0');
};
const bones = (p: Pen): void => {
  p.line(path('M-34 0Q-38-34-14-38M-10 2Q-14-38 10-42M14 2Q10-34 34-36'), 7, '#fff8ea');
  p.line(path('M-44 1H42'), 7, '#fff8ea');
};

/** 12 砂糖沙漠 */
export const desertArt: MapArt = enrich({
  sky: sky('#ff9f7a', '#ffe9b0', (p) => {
    p.fill(ellipse(660, 190, 210, 210), '#fff1b8', 0.45);
    p.fill(ellipse(660, 190, 136, 136), '#fff6cf');
    dots(p, '#fff4d0', 0.4, 0.4, 20);
  }),
  layers: [
    clouds('#fff2dc', '#ffd9b0', 0.85),
    hills('#f7cf8f', '#f0bd74', [[330, -44, 0.8, palm], [1230, -48, 0.7, palm]]),
    { speed: 0.32, alpha: 0.85, art: scenery(230, [[120, 6, 1.05, cactus('#6fbf92', '#a4e0b8')], [390, 6, 1, tentCamp('#ff8a6b')], [640, 6, 1.1, palm], [860, 6, 0.9, cactus('#7fcf9a', '#b4ecc4')], [1110, 6, 1, tentCamp('#6fb8e0')]]) },
  ],
  ground: ground({ top: '#ffd98a', shade: '#fff0bf', base: '#e5a65c', spot: '#cf8d45', bands: ['#fff0bf', '#b87436'], deep: '#cf8d45', edge: 'wave' }),
  pit: ['#a8683a', '#6b3f28'],
  platform: { base: '#d98f52', top: '#ffe0a0', dot: '#a8623a' },
  looks: {
    low: [
      // 小仙人掌
      standing(78, 70, (p) => {
        p.line(path('M-22-20H-32V-38M22-26H33V-42'), 18);
        p.line(path('M-22-20H-32V-38M22-26H33V-42'), 10, '#5fbf83');
        p.shape(path('M-24 0V-36Q-24-60 0-60Q24-60 24-36V0Q0 5-24 0Z'), '#6fcf92', 8);
        p.shape(star(6, -61, 6, 12, 6), '#ff7fa8', 4);
        p.face(0, -27, 0.95, 'mad');
      }),
      // 聖甲蟲
      standing(88, 62, (p) => {
        p.line(path('M-28-8L-38 1M-10-4L-14 3M12-4L16 3M30-8L40 1'), 7);
        const shell = path('M-38-10Q-38-54 0-54Q38-54 38-10Q0 2-38-10Z');
        p.shape(shell, '#3fb3b8', 8);
        p.line(path('M4-52V-30'), 4);
        p.shine(-18, -40, 16, 8);
        p.fill(star(4, -46, 5, 7, 3.5), '#ffe27a');
        p.face(-3, -20, 0.92, 'mad');
      }),
      // 藏寶陶罐
      standing(76, 74, (p) => {
        form(p, 'M-14-62H14V-52Q38-42 32-16Q28 4 0 4Q-28 4-32-16Q-38-42-14-52Z', '#e8855a', 8);
        p.shape(rect(-20, -68, 40, 12, 5), '#f7b07f', 6);
        p.line(path('M-31-40L-20-46L-10-40L0-46L10-40L20-46L31-40'), 4, '#fff1d6');
        p.face(0, -18, 0.95, 'mad');
      }),
    ],
    tall: [
      // 方尖碑
      standing(70, 156, (p) => {
        form(p, 'M-26 0L-18-128L0-154L18-128L26 0Q0 5-26 0Z', '#f0b870', 8);
        p.fill(path('M-17-128L0-152L17-128Z'), '#ffe27a');
        p.line(path('M-8-104H8M-8-94H3M-10-40H10M-11-28H6'), 4, '#b87436');
        p.face(0, -68, 0.85, 'mad');
      }),
      // 眼鏡蛇
      standing(80, 150, (p) => {
        p.shape(ellipse(0, -14, 76, 32), '#c9a0ea', 8);
        p.shape(ellipse(0, -36, 58, 28), '#b688de', 8);
        form(p, 'M-13-42V-84Q-42-104-28-128Q-18-146 0-146Q18-146 28-128Q42-104 13-84V-42Z', '#c9a0ea', 8);
        p.line(path('M-9-66H9M-9-54H9M-16-88Q0-80 16-88'), 4, '#fff1a8');
        p.face(0, -114, 0.95, 'mad');
      }),
    ],
    hang: [
      // 神燈
      hanging('#d99a4a', 42, (p) => {
        p.line(path('M34-8Q62-28 54 4Q50 18 32 14'), 13);
        p.line(path('M34-8Q62-28 54 4Q50 18 32 14'), 6, '#ffc93d');
        form(p, 'M-64-12Q-42-2-30-18H30Q50 8 26 28Q0 42-26 28Q-46 16-64-12Z', '#ffc93d', 9);
        form(p, 'M-24-18Q-18-40 0-40Q18-40 24-18Z', '#ffdf80', 7);
        p.shape(ellipse(0, -43, 13, 13), '#ff6f7a', 5);
        p.face(0, 8, 1.05, 'mad');
      }, 76),
      // 沙漏
      hanging('#d99a4a', 52, (p) => {
        form(p, 'M-30-40H30Q30-14 9 0Q30 14 30 42H-30Q-30 14-9 0Q-30-14-30-40Z', '#dff5ff', 8);
        p.fill(path('M-20-22H20Q14-8 0-2Q-14-8-20-22Z'), '#ffcf6b');
        p.fill(path('M-25 38Q-20 14 0 10Q20 14 25 38Z'), '#ffcf6b');
        [-48, 38].forEach((y) => p.shape(rect(-38, y, 76, 13, 5), '#c97f4a', 6));
        p.face(0, 25, 0.8, 'dizzy');
      }),
    ],
    bob: [
      floater('#ffb05c', wings('#fff0c8')),
      // 飛毯
      flyer((p) => {
        form(p, 'M-48-14Q-24-34 0-18Q24-2 48-20L44-2Q22 14 0-2Q-24-16-46 4Z', '#a86fe0', 6);
        p.line(path('M-40-8Q-22-22 0-9Q22 4 40-8'), 4, '#ffd95a');
        p.shape(ellipse(0, -38, 42, 38), '#7fd0f0', 6);
        p.shape(path('M-20-50Q0-76 20-50Q0-42-20-50Z'), '#ff8fae', 5);
        p.face(0, -34, 0.68, 'mad');
      }),
    ],
    drop: [
      // 椰子
      standing(70, 66, (p) => {
        p.shape(ellipse(0, -30, 62, 60), '#a8693f');
        p.line(path('M-18-54L-12-44M0-59V-48M18-54L12-44'), 4, '#7a4628');
        p.fill(ellipse(0, -24, 44, 32), '#c98a58');
        p.face(0, -26, 0.9, 'mad');
      }),
    ],
  },
}, {
  treats: [
    // 椰棗
    treat((p) => { p.at(0, 0, 0.5, 1, () => p.shape(ellipse(0, 0, 26, 38), '#a85a3c')); p.shine(-6, -8, 7, 11, 0.5); eyes(p, 4); }),
    // 切片西瓜
    treat((p) => { form(p, 'M-21-10H21Q18 18 0 19Q-18 18-21-10Z', '#6fc86f'); p.fill(path('M-17-8H17Q14 12 0 13Q-14 12-17-8Z'), '#ff6f7a'); eyes(p, 1); }),
    // 仙人掌果
    treat((p) => { p.shape(ellipse(0, 2, 32, 34), '#ff5f9a'); form(p, 'M-9-14L-5-23L0-16L5-23L9-14Z', '#8fd36a', 4); eyes(p, 4); }),
    // 沙漠烤餅
    treat((p) => { p.shape(ellipse(0, 0, 40, 34), '#f0c070'); [[-8, -7], [6, -9], [0, 9]].forEach(([x, y]) => p.fill(ellipse(x, y, 7, 5), '#c98a3c')); eyes(p, 1); }),
    // 薄荷茶
    treat((p) => { form(p, 'M-13-13H13L9 19Q0 22-9 19Z', '#e0fff0'); p.fill(path('M-11-3H11L8 16Q0 19-8 16Z'), '#8fdc8a'); form(p, 'M-2-12Q-14-24-16-14Q-10-8-2-12ZM2-12Q12-26 16-15Q10-8 2-12Z', '#5fbf6a', 3); eyes(p, 7, 4); }),
  ],
  // 寶箱甜點
  bigTreat: feast((p) => {
    [[-18, -10, '#ff6f8f'], [0, -18, '#ffd95a'], [18, -10, '#7fd0f0']].forEach(([x, y, c]) => p.shape(ellipse(x as number, y as number, 26, 26), c as string, 5));
    p.shape(rect(-36, -4, 72, 38, 8), '#c97f4a', 7);
    p.fill(rect(-36, 2, 72, 7), '#ffd95a');
    p.face(0, 20, 0.85);
  }),
  ambient: ['#fff0bf', '#ffd98a'].map((color) => mote((p) => p.fill(ellipse(0, 0, 9, 9), color))),
  far: [[250, -10, 1, pyramid('#f7c98a', '#ecb270')], [480, -10, 0.65, pyramid('#f9d29a', '#f0bc80')], [930, -10, 1.1, pyramid('#f7c98a', '#ecb270')], [1160, -10, 0.6, pyramid('#f9d29a', '#f0bc80')]],
  mid: [[130, -36, 0.75, palm], [430, -34, 0.7, tentCamp('#ffb35c')], [720, -36, 0.8, palm], [960, -34, 0.7, cactus('#8fd3a8', '#c0eccc')], [1180, -36, 0.75, palm]],
  road: [[70, 4, 0.85, pot('#e8855a')], [260, 4, 0.85, bones], [460, 4, 0.8, pot('#d99a4a')], [650, 4, 0.45, cactus('#5fbf83', '#9fe0b4')], [850, 4, 0.85, bones], [1040, 4, 0.85, pot('#c97f9a')], [1200, 4, 0.42, cactus('#5fbf83', '#9fe0b4')]],
  looks: {},
});
