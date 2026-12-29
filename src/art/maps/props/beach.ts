import { C, ellipse, path, rect, star, type Pen } from '../../Pen';
import { eyes, feast, flyer, form, hanging, mote, standing, treat, wings, type Extra } from '../kit';

const W = C.white;
const island = (p: Pen): void => {
  p.fill(ellipse(0, 6, 300, 70), '#ffe9b8');
  p.fill(path('M-104 0Q-76-74-26-66Q8-124 52-70Q92-66 108 0Z'), '#8fd9b0');
  p.fill(path('M-20-62Q8-112 42-66Q24-52 8-64Q-6-50-20-62Z'), '#b6ecc8');
};
const lighthouse = (p: Pen): void => {
  const body = path('M-24 6L-15-116H15L24 6Z');
  p.fill(body, '#fffaf0');
  p.clip(body, () => [-100, -56, -12].forEach((y) => p.fill(rect(-30, y, 60, 22), '#ff9aa6')));
  p.fill(rect(-22, -124, 44, 9, 3), '#6bbfd8');
  p.fill(rect(-13, -146, 26, 24, 4), '#ffe58a');
  p.fill(path('M-20-144Q0-172 20-144Z'), '#ff9aa6');
};
const sandCastle = (p: Pen): void => {
  p.fill(rect(-54, -42, 108, 48, 4), '#f3d190');
  [[-44, 62], [44, 62], [0, 88]].forEach(([x, h]) => {
    p.fill(rect(x - 17, -h, 34, h + 4, 3), '#f7dca4');
    [-13, 0, 13].forEach((d) => p.fill(rect(x + d - 4, -h - 9, 8, 12, 2), '#f7dca4'));
  });
  p.fill(path('M-13 6V-14Q0-32 13-14V6Z'), '#d3a55c');
  p.line(path('M0-96V-124'), 4, '#c98b57');
  p.fill(path('M2-124L28-115L2-106Z'), '#ff9aa6');
};
const hut = (p: Pen): void => {
  [-46, 46].forEach((x) => p.fill(rect(x - 4, -84, 8, 90, 3), '#d9a672'));
  p.fill(rect(-54, -42, 108, 48, 5), '#7fd0e0');
  p.fill(rect(-60, -48, 120, 10, 4), '#fff3d6');
  p.fill(path('M-74-78Q-30-94 0-126Q30-94 74-78Q56-68 44-78Q30-66 15-78Q0-66-15-78Q-30-66-44-78Q-58-68-74-78Z'), '#e9bf7a');
};
const shells = (p: Pen): void => {
  p.fill(path('M-6 4L-26-18Q-22-36-6-36Q10-36 14-18Z'), '#ffc3cf');
  p.line(path('M-6 0V-32M-9-2L-18-26M-3-2L6-26'), 2.5, '#f19db0');
  p.fill(star(32, -8, 5, 15, 8), '#ffc26b');
};
const bucket = (p: Pen): void => {
  p.fill(path('M-22-36H22L16 4H-16Z'), '#ff9aa6');
  p.fill(rect(-25, -42, 50, 9, 4), '#fff3d6');
  p.line(path('M-20-40Q0-70 20-40'), 4, '#fff3d6');
  p.at(34, 0, 0.35, 1, () => { p.fill(rect(-3, -48, 6, 32, 3), '#ffe08a'); p.fill(path('M-9-18H9V-2Q0 8-9-2Z'), '#6bbfd8'); });
};
const grass = (p: Pen): void => [-0.7, -0.3, 0.1, 0.5].forEach((r) => p.at(r * 14, 4, r, 1, () => p.fill(path('M-5 0Q-3-28 4-50Q6-24 5 0Z'), '#8fd9a4')));

export const beachExtra: Extra = {
  treats: [
    // 冰棒
    treat((p) => {
      p.shape(rect(-4, 10, 8, 16, 4), '#eec287', 4);
      const pop = rect(-13, -24, 26, 38, 12);
      p.shape(pop, '#ff86a6');
      p.clip(pop, () => { p.fill(rect(-15, -10, 30, 12), '#fff2b0'); p.fill(rect(-15, 2, 30, 14), '#74d8ec'); });
      p.shine(-6, -15, 5, 10, 0.2);
    }),
    // 西瓜片
    treat((p) => {
      form(p, 'M-23-8H23Q19 18 0 18Q-19 18-23-8Z', '#4fb868');
      p.fill(path('M-18-6H18Q14 11 0 11Q-14 11-18-6Z'), '#ff5d74');
      [[-8, 0], [8, 0], [0, 5]].forEach(([x, y]) => p.fill(ellipse(x, y, 3.5, 5), C.ink));
    }),
    // 刨冰
    treat((p) => {
      form(p, 'M-18 4H18Q16 20 0 20Q-16 20-18 4Z', '#fffaf0');
      form(p, 'M-19 4Q-16-20 0-20Q16-20 19 4Q0 9-19 4Z', '#a9ecfa');
      p.fill(path('M-13-7Q-8-20 0-20Q8-20 13-7Q8-2 4-8Q0 0-4-8Q-9-2-13-7Z'), '#ff86a6');
      eyes(p, 12);
    }),
    // 鳳梨
    treat((p) => {
      form(p, 'M0-8L-11-21L-3-18L0-27L3-18L11-21Z', '#5fc878');
      const body = ellipse(0, 5, 29, 35);
      p.shape(body, '#ffcc48');
      p.clip(body, () => p.line(path('M-18-6L10 24M-8-14L20 14M18-6L-10 24M8-14L-20 14'), 2, '#e8a02c'));
      eyes(p, 4);
    }),
    // 貝殼瑪德蓮
    treat((p) => {
      form(p, 'M-6 17L-20-4Q-18-19 0-19Q18-19 20-4L6 17Z', '#ffc987');
      p.line(path('M0 13V-14M-4 12L-12-10M4 12L12-10'), 3, '#e59b4c');
      p.shine(-9, -11, 7, 4);
    }),
    // 汽水糖
    treat((p) => {
      p.shape(ellipse(0, 0, 36, 36), '#7fdcf2');
      p.fill(ellipse(0, 0, 25, 25), '#c5f4fb');
      [[-5, 5, 6], [5, -3, 8], [-6, -7, 4], [7, 8, 4]].forEach(([x, y, d]) => p.fill(ellipse(x, y, d, d), W));
    }),
  ],
  // 椰子特調
  bigTreat: feast((p) => {
    p.line(path('M10-16L20-42H31'), 9);
    p.line(path('M10-16L20-42H31'), 4, '#ff86a6');
    form(p, 'M-32-10Q-32 32 0 32Q32 32 32-10Z', '#a26a40', 7);
    p.shape(ellipse(0, -11, 64, 21), '#fffaf0', 6);
    p.fill(ellipse(0, -11, 46, 11), '#a9ecfa');
    p.at(-20, -21, -0.3, 1, () => {
      p.shape(path('M-16 0A16 16 0 0 1 16 0Z'), '#ff86a6', 5);
      p.line(path('M0 0V16'), 3.5);
    });
    p.face(0, 11, 0.8);
  }),
  ambient: [[11, '#ffffff'], [16, '#dff8ff'], [8, '#c9f2ff']].map(([d, color]) => mote((p) => {
    p.fill(ellipse(0, 0, d as number, d as number), color as string, 0.55);
    p.line(ellipse(0, 0, d as number, d as number), 1.6, W, 0.9);
    p.fill(ellipse(-(d as number) / 5, -(d as number) / 5, 3, 3), W);
  })),
  far: [[220, -108, 0.75, island], [700, -108, 0.55, island], [1070, -108, 0.85, island]],
  mid: [[90, -18, 1.05, lighthouse], [340, -6, 0.9, sandCastle], [600, -4, 0.95, hut], [830, -18, 0.85, lighthouse], [1080, -6, 1, sandCastle]],
  road: [[70, 4, 0.9, shells], [220, 4, 0.9, grass], [370, 4, 0.85, bucket], [560, 4, 0.8, shells], [700, 4, 1, grass], [900, 4, 0.9, bucket], [1040, 4, 0.9, grass], [1180, 4, 0.8, shells]],
  looks: {
    low: [
      // 沙堡怪
      standing(84, 74, (p) => {
        form(p, 'M-38 2L-34-46H-24V-38H-14V-46H-6L0-68L6-46H14V-38H24V-46H34L38 2Q0 8-38 2Z', '#f7cf83', 8);
        p.line(path('M0-66V-80'), 5);
        form(p, 'M1-82L20-75L1-68Z', '#ff6f91', 4);
        p.face(0, -20, 1, 'mad');
      }, 0.94),
      // 海膽
      standing(86, 66, (p) => {
        p.shape(star(0, -28, 13, 40, 26), '#5a4fa8', 7);
        p.fill(ellipse(0, -26, 44, 38), '#7c70cc');
        p.face(0, -27, 0.9, 'mad');
      }, 0.92),
    ],
    tall: [
      // 衝浪板
      standing(66, 154, (p) => {
        const board = path('M0-152C28-122 30-44 18 0Q0 8-18 0C-30-44-28-122 0-152Z');
        p.shape(board, '#5fd0ea');
        p.clip(board, () => {
          p.fill(rect(-5, -160, 10, 170), '#fffaf0');
          p.fill(path('M-40-110L40-134V-112L-40-88Z'), '#ffcf3a');
          p.fill(path('M-40-84L40-108V-96L-40-72Z'), '#ff6f91');
        });
        p.shine(-12, -112, 7, 26, 0.1);
        p.fill(ellipse(0, -40, 40, 34), '#fffaf0');
        p.face(0, -42, 0.8, 'mad');
      }, 0.94),
    ],
    hang: [
      // 鳳梨
      hanging('#8fcf7c', 56, (p) => {
        form(p, 'M0-30L-34-62L-13-54L0-78L13-54L34-62Z', '#5fc878', 7);
        const body = ellipse(0, 10, 82, 92);
        p.shape(body, '#ffc93e', 9);
        p.clip(body, () => p.line(path('M-60-10L20 70M-40-40L50 50M60-10L-20 70M40-40L-50 50'), 5, '#eba027'));
        p.fill(ellipse(0, 12, 58, 40), '#ffe49a');
        p.face(0, 10, 1, 'mad');
      }),
    ],
    bob: [
      // 河豚
      flyer((p) => {
        p.shape(star(0, -26, 14, 34, 27), '#ffcf5c', 6);
        form(p, 'M26-28L46-42V-14Z', '#ff9f43', 6);
        p.fill(ellipse(0, -14, 42, 22), '#fff6de');
        p.face(-3, -28, 0.85, 'mad');
      }),
      // 飛魚
      flyer((p) => {
        wings('#c9f4ff')(p);
        form(p, 'M-32-26Q-12-52 22-32L42-46V-8L22-22Q-12-2-32-26Z', '#4fb6e6', 7);
        p.fill(path('M-26-22Q-8-8 18-21Q-6-14-26-22Z'), W);
        eyes(p, -30, 6, -12);
      }),
    ],
    drop: [
      // 小西瓜
      standing(74, 70, (p) => {
        const ball = ellipse(0, -30, 66, 62);
        p.shape(ball, '#66cc6c');
        p.clip(ball, () => [-24, -6, 14, 32].forEach((x) => p.line(path(`M${x}-64L${x - 7}-44L${x + 6}-28L${x - 6}-12L${x} 6`), 8, '#2f8f4a')));
        p.fill(ellipse(0, -28, 46, 30), '#c5f2ae');
        p.face(0, -29, 0.85, 'mad');
      }),
    ],
  },
};
