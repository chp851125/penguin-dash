import { C, ellipse, path, rect, star, type Pen } from '../../Pen';
import { eyes, feast, flyer, form, hanging, mote, standing, treat, type Extra } from '../kit';

const W = C.white;
const swirl = (a: string, b: string) => (p: Pen): void => {
  p.fill(ellipse(0, 0, 230, 110, -0.3), a, 0.35);
  p.fill(ellipse(0, 0, 150, 66, -0.3), b, 0.4);
  p.line(path('M-96 34C-60 60 60 30 50-8C40-34-34-24-30 2C-26 18 14 12 12-2'), 9, W, 0.35);
  p.fill(ellipse(0, 0, 28, 22), '#fff6cf', 0.9);
};
const bigPlanet = (color: string, light: string, ring: string) => (p: Pen): void => {
  const ball = ellipse(0, 0, 170, 170);
  p.fill(ball, color);
  p.clip(ball, () => {
    p.fill(ellipse(-26, -30, 150, 140), light, 0.4);
    [[30, 20, 34], [-40, 34, 22], [44, -30, 18]].forEach(([x, y, d]) => p.fill(ellipse(x, y, d, d * 0.8), light, 0.6));
  });
  p.line(path('M-124 36Q-10 74 128-40'), 13, ring);
};
const dome = (p: Pen): void => {
  p.fill(path('M-64 6Q-64-84 0-84Q64-84 64 6Z'), '#a9e4ff', 0.75);
  p.fill(rect(-30, -34, 26, 40, 4), '#ffb0d0');
  p.fill(path('M-36-32L-17-54L2-32Z'), '#ffe08a');
  p.fill(rect(17, -22, 6, 28), '#d8a8ff');
  p.fill(ellipse(20, -34, 32, 34), '#8ff0c8');
  p.line(path('M-46-24Q-40-60-14-70'), 6, W, 0.8);
  p.fill(rect(-74, 0, 148, 12, 6), '#8f80ea');
};
const dish = (p: Pen): void => {
  p.fill(path('M-22 6L-6-50H6L22 6Z'), '#8f80ea');
  p.at(0, -62, -0.6, 1, () => {
    p.fill(path('M-46-10Q0 46 46-10Z'), '#d8d0ff');
    p.fill(ellipse(0, -10, 92, 18), '#b8abf6');
    p.line(path('M0-10V-40'), 5, '#ffb0d0');
    p.fill(ellipse(0, -44, 13, 13), '#ffe08a');
  });
};
const tower = (p: Pen): void => {
  p.fill(path('M-20 6L-11-116H11L20 6Z'), '#9d8cf0');
  [-94, -66, -38].forEach((y) => p.fill(ellipse(0, y, 13, 13), '#ffe08a'));
  p.fill(ellipse(0, -120, 88, 26), '#ff9fd0');
  p.fill(path('M-30-124Q0-164 30-124Z'), '#a9e4ff');
};
const gems = (a: string, b: string) => (p: Pen): void => {
  p.fill(path('M-26 4L-32-22L-20-36L-9-22L-7 4Z'), a);
  p.fill(path('M28 4L34-26L22-40L10-24L8 4Z'), a);
  p.fill(path('M-13 4L-15-40L0-62L15-40L13 4Z'), b);
  p.line(path('M-5-38V-18'), 4, W, 0.7);
};
const flag = (p: Pen): void => {
  p.fill(ellipse(0, 0, 40, 13), '#c9a6f0');
  p.fill(rect(-2.5, -62, 5, 64, 2), W);
  p.fill(path('M2-60H36L28-48L36-36H2Z'), '#ffcf7a');
  p.fill(star(16, -48, 5, 7, 3.5), W);
};
const mushroom = (p: Pen): void => ([[-15, 0.9, '#8ff0c8'], [14, 1.25, '#ffb0d0']] as const).forEach(([x, s, color]) => p.at(x, 3, 0, s, () => {
  p.fill(rect(-4, -20, 8, 22, 3), '#e6dcff');
  p.fill(ellipse(0, -22, 46, 38), color, 0.25);
  p.fill(path('M-17-17Q-14-38 0-38Q14-38 17-17Q0-10-17-17Z'), color);
}));

export const galaxyExtra: Extra = {
  treats: [
    // 星星軟糖
    treat((p) => {
      p.shape(star(0, 1, 5, 24, 14), '#6fe8d0', 6);
      p.fill(star(0, 1, 5, 13, 8), '#c9fff2');
      eyes(p, 1, 5);
    }),
    // 行星糖
    treat((p) => {
      p.shape(ellipse(0, 0, 32, 32), '#ff8fc6');
      p.clip(ellipse(0, 0, 32, 32), () => [-8, 4].forEach((y) => p.fill(rect(-20, y, 40, 5), '#ffc3e0')));
      p.line(path('M-24 8Q0 17 24-8'), 9);
      p.line(path('M-24 8Q0 17 24-8'), 4, '#ffe08a');
      eyes(p, -3);
    }),
    // 火箭冰棒
    treat((p) => {
      p.shape(rect(-4, 13, 8, 13, 3), '#eec287', 4);
      form(p, 'M-13-4L-20 15H20L13-4Z', '#6f8bff');
      const body = path('M-12 15V-8Q-10-20 0-26Q10-20 12-8V15Z');
      p.shape(body, W);
      p.clip(body, () => { p.fill(rect(-14, -28, 28, 16), '#ff6f8b'); p.fill(rect(-14, 5, 28, 12), '#6fd8f0'); });
      p.shape(ellipse(0, -4, 11, 11), '#ffe08a', 3.5);
    }),
    // 流星糖
    treat((p) => {
      ['#ff8fb5', '#ffe08a', '#7fe8c8'].forEach((color, i) => p.line(path(`M${-1 + i * 4} ${-3 + i * 5}L${-22 + i * 5} ${-19 + i * 4}`), 6, color));
      p.shape(star(7, 6, 5, 18, 10), '#8fd0ff');
      eyes(p, 6, 4.5, 7);
    }),
    // 銀河棒棒糖
    treat((p) => {
      p.line(path('M0 10V27'), 7);
      p.line(path('M0 10V27'), 3, W);
      p.shape(ellipse(0, -5, 36, 36), '#6a5fe0');
      p.line(path('M10 3C0 11-13 1-9-10C-4-20 11-16 9-6C7 1-3 0-2-6'), 4.5, '#c5b0ff');
      [[-10, 4], [11, -14], [4, 7]].forEach(([x, y]) => p.fill(ellipse(x, y, 3.5, 3.5), '#fff6c0'));
    }),
    // 月亮餅
    treat((p) => {
      form(p, 'M9-21A21 21 0 1 0 21 9A17 17 0 0 1 9-21Z', '#ffd97a');
      [[-10, 1], [-2, 12]].forEach(([x, y]) => p.fill(ellipse(x, y, 5, 4), '#e8ab3c'));
      p.fill(star(12, -6, 5, 6, 3), W);
    }),
  ],
  // 飛碟布丁
  bigTreat: feast((p) => {
    form(p, 'M-19-8Q-18-36 0-36Q18-36 19-8Z', '#ffe9a8', 6);
    p.fill(path('M-14-24Q-9-34 0-34Q9-34 14-24Q8-17 4-23Q0-13-4-23Q-9-17-14-24Z'), '#c9762c');
    form(p, 'M-38 7Q-34-14 0-14Q34-14 38 7Q28 22 0 22Q-28 22-38 7Z', '#a08af5', 7);
    ['#ff8fb5', '#ffe08a', '#7fe8c8', '#ffe08a', '#ff8fb5'].forEach((color, i) => p.fill(ellipse(-26 + i * 13, 13 - Math.abs(i - 2) * 1.5, 8, 7), color));
    p.line(path('M-16 24L-21 34M16 24L21 34'), 5);
    p.face(0, -1, 0.7);
  }),
  ambient: ['#fff6c0', '#ffc3e0', '#b8f0ff'].map((color) => mote((p) => {
    p.fill(ellipse(0, 0, 22, 22), color, 0.18);
    p.fill(star(0, 0, 4, 11, 3), color);
  })),
  far: [[160, -230, 0.9, swirl('#ff8fc6', '#c59bff')], [470, -190, 0.9, bigPlanet('#7f6fe0', '#b3a6ff', '#ffcf7a')], [800, -250, 0.8, swirl('#6fc8f0', '#8ff0c8')], [1080, -180, 1.05, bigPlanet('#d07fc8', '#ffb8e4', '#9fe8ff')]],
  mid: [[100, -20, 0.95, dome], [300, -20, 0.95, dish], [500, -20, 0.95, tower], [720, -20, 0.85, dome], [930, -20, 0.95, tower], [1140, -20, 0.95, dish]],
  road: [[60, 4, 0.9, gems('#8f80ea', '#b8abff')], [210, 4, 0.95, mushroom], [360, 4, 0.9, flag], [530, 4, 0.9, gems('#5fc9d6', '#a4f0ee')], [690, 4, 0.95, mushroom], [850, 4, 0.9, gems('#e08ac8', '#ffc0e6')], [1010, 4, 0.9, flag], [1160, 4, 0.95, mushroom]],
  looks: {
    low: [
      // 小機器人
      standing(82, 78, (p) => {
        p.line(path('M0-58V-70'), 6);
        p.shape(ellipse(0, -73, 12, 12), '#ff6f8b', 5);
        [-1, 1].forEach((s) => p.shape(ellipse(s * 19, -4, 22, 14), '#8f80ea', 6));
        p.shape(rect(-33, -58, 66, 50, 12), '#c9d6f5');
        p.shape(rect(-25, -50, 50, 32, 8), '#3a3584', 5);
        [-11, 11].forEach((x) => p.fill(rect(x - 4, -40, 8, 10, 2), '#7ff0e0'));
        p.line(path('M-18-46L-7-42M18-46L7-42'), 3.5, '#7ff0e0');
        p.line(path('M-6-25L0-28L6-25'), 3, '#7ff0e0');
      }, 0.9),
      // 月球車
      standing(96, 66, (p) => {
        p.line(path('M20-42V-62'), 6);
        p.shape(ellipse(20, -62, 24, 11, -0.4), '#ffb0d0', 5);
        p.shape(rect(-36, -46, 72, 32, 9), '#ffcf7a');
        [-26, 0, 26].forEach((x) => { p.shape(ellipse(x, -9, 22, 22), '#6a5fc8', 6); p.fill(ellipse(x, -9, 8, 8), '#c9b8ff'); });
        p.face(-4, -34, 0.75, 'mad');
      }, 0.92),
    ],
    tall: [
      // 天線塔
      standing(76, 154, (p) => {
        form(p, 'M-28 0L-11-96H11L28 0Q0 7-28 0Z', '#a08af5', 8);
        p.line(path('M-20-22L16-46M20-22L-16-46'), 4.5, '#c9b8ff');
        p.line(path('M0-124V-146'), 7);
        p.shape(ellipse(0, -148, 13, 13), '#ff6f8b', 5);
        p.shape(ellipse(0, -106, 58, 46), '#ffe08a', 7);
        p.face(0, -106, 0.95, 'mad');
      }, 0.95),
      // 冰淇淋火箭
      standing(74, 154, (p) => {
        form(p, 'M-20-36L-36 0H-14ZM20-36L36 0H14Z', '#ff8fb5', 7);
        form(p, 'M-21-2Q-32-94 0-148Q32-94 21-2Z', '#fffaff', 8);
        p.fill(path('M-13-118Q-6-136 0-146Q6-136 13-118Q0-110-13-118Z'), '#ff8fb5');
        p.shape(ellipse(0, -88, 24, 24), '#8fd0ff', 5);
        p.face(0, -40, 0.8, 'mad');
      }, 0.95),
    ],
    hang: [
      // 人造衛星
      hanging('#c9b8ff', 48, (p) => {
        [-1, 1].forEach((s) => { p.shape(rect(s > 0 ? 36 : -68, -20, 32, 40, 4), '#5fb8f0', 7); p.line(path(`M${s * 52}-18V18M${s * 38} 0H${s * 66}`), 3, '#b8e6ff'); });
        p.shape(rect(-38, -42, 76, 82, 18), '#ffe9f4', 9);
        p.fill(rect(-28, 24, 56, 7, 3), '#ffcf7a');
        p.face(0, -4, 1.1, 'mad');
      }, 74),
    ],
    bob: [
      // 太空幽靈
      flyer((p) => {
        form(p, 'M-27-4V-32C-27-66 27-66 27-32V-4Q18-15 9-3Q0-15-9-3Q-18-15-27-4Z', '#8ff0dc', 7);
        p.shape(rect(-21, -46, 42, 28, 13), '#3a3584', 5);
        [-8, 8].forEach((x) => p.fill(ellipse(x, -32, 8, 10), '#fff6c0'));
        p.line(path('M-15-42L-5-38M15-42L5-38'), 3, '#fff6c0');
      }),
      // 迷你飛碟
      flyer((p) => {
        p.shape(ellipse(0, -36, 38, 36), '#c8f6ff', 6);
        eyes(p, -38, 7);
        form(p, 'M-42-22Q-34-36 0-36Q34-36 42-22Q32-6 0-6Q-32-6-42-22Z', '#ff8fd0', 7);
        [-22, 0, 22].forEach((x) => p.fill(ellipse(x, -17, 8, 6), '#ffe39a'));
      }),
    ],
    drop: [
      // 太空艙
      standing(78, 80, (p) => {
        p.shape(ellipse(0, -5, 52, 14), '#ff9a4c', 6);
        form(p, 'M-34-10L-18-62Q0-74 18-62L34-10Q0 0-34-10Z', '#e6ecff', 8);
        p.fill(path('M-22-50L-18-62Q0-74 18-62L22-50Z'), '#ff6f8b');
        p.face(0, -30, 0.9, 'mad');
      }, 0.95),
    ],
  },
};
