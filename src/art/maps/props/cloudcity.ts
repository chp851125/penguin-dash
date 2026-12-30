import { C, ellipse, path, rect, star, type Pen } from '../../Pen';
import { cloud, eyes, feast, flyer, form, hanging, mote, standing, treat, wings, type Extra } from '../kit';

const W = C.white;
const floatIsle = (roof: string) => (p: Pen): void => {
  p.fill(path('M-96-20Q-60 26-20 62Q0 78 18 56Q60 20 96-20Z'), '#cdb7ee');
  p.fill(path('M-60-14Q-36 22-18 40Q-8 10 8 34Q26 12 50-14Z'), '#b9a0e4', 0.7);
  p.fill(ellipse(0, -20, 200, 42), '#c5f0d8');
  p.fill(rect(-34, -78, 40, 58, 4), '#fff6fb');
  p.fill(path('M-44-74L-14-116L16-74Z'), roof);
  p.fill(path('M-21-20V-38Q-14-48-7-38V-20Z'), '#d9b0d8');
  p.fill(rect(40, -52, 7, 32, 3), '#d9b48f');
  p.fill(ellipse(44, -66, 44, 42), '#a6e4c4');
  p.line(path('M70-14Q82 20 76 70'), 11, '#d6f0ff');
};
const bell = (p: Pen): void => {
  p.fill(rect(-34, -96, 68, 104, 5), '#fff6fb');
  p.fill(path('M-44-92L0-150L44-92Z'), '#ffb3cd');
  p.fill(path('M-20-40V-66Q0-92 20-66V-40Z'), '#c9b5f0');
  p.fill(path('M-13-46Q-11-68 0-68Q11-68 13-46Z'), '#ffd97a');
  p.fill(ellipse(0, -44, 7, 7), '#e8b04c');
  p.line(path('M-34-24H34M-34-8H34'), 3.5, '#ecd3e6');
  p.fill(ellipse(0, -152, 11, 11), '#ffd97a');
};
const airship = (p: Pen): void => {
  const hull = ellipse(0, -90, 176, 80);
  p.fill(path('M66-90L104-124V-56Z'), '#ff9fbb');
  p.fill(hull, '#ffe3ec');
  p.clip(hull, () => [-52, 0, 52].forEach((x) => p.fill(ellipse(x, -90, 24, 96), '#ffb9cf')));
  p.fill(rect(-32, -48, 64, 22, 9), '#d9b48f');
  [-16, 0, 16].forEach((x) => p.fill(ellipse(x, -38, 9, 9), '#fff6c9'));
};
const bloom = (color: string) => (p: Pen): void => {
  p.fill(ellipse(-16, -4, 42, 24), W);
  p.fill(ellipse(16, -4, 46, 28), W);
  ([[-14, 30], [12, 42]] as const).forEach(([x, h]) => {
    p.line(path(`M${x} 0V${-h}`), 4, '#a6dcc0');
    for (let i = 0; i < 5; i++) p.at(x, -h, (i * Math.PI * 2) / 5, 1, () => p.fill(ellipse(0, -8, 11, 13), color));
    p.fill(ellipse(x, -h, 9, 9), '#ffe08a');
  });
};
const goldGate = (p: Pen): void => {
  p.line(path('M-32 4V-36Q0-68 32-36V4M-16 4V-48M0 4V-54M16 4V-48'), 5, '#f2cf82');
  p.fill(star(0, -64, 5, 10, 5), '#ffe08a');
};
const pinwheel = (p: Pen): void => {
  p.fill(rect(-2.5, -50, 5, 54, 2), W);
  ['#ff9fbb', '#ffe08a', '#8fd3f5', '#c5adff'].forEach((color, i) => p.at(0, -52, (i * Math.PI) / 2, 1, () => p.fill(path('M0 0Q0-24 20-24Q18-6 0 0Z'), color)));
  p.fill(ellipse(0, -52, 8, 8), W);
};

export const cloudcityExtra: Extra = {
  treats: [
    // 雲朵馬林糖
    treat((p) => {
      form(p, 'M-16 14C-26 12-24-3-14-3C-14-13-5-11-3-22C8-19 5-9 13-4C25-3 25 12 16 14Z', '#fff6fb');
      p.line(path('M-10-1Q0 5 11-2'), 3, '#f0d0e6');
      eyes(p, 7);
    }),
    // 天使甜甜圈
    treat((p) => {
      [-1, 1].forEach((s) => p.shape(ellipse(s * 21, -4, 15, 10, s * -0.5), W, 4));
      p.shape(ellipse(0, 1, 33, 31), '#ffb3cd');
      p.shape(ellipse(0, 1, 9, 9), '#ffe9f2', 4);
      ([[-9, -6, C.yellow], [6, -9, W], [10, 5, '#8fd3f5'], [-8, 9, W]] as const).forEach(([x, y, c]) => p.fill(rect(x - 3, y - 1, 6, 3, 1.5), c));
    }),
    // 泡芙
    treat((p) => {
      form(p, 'M-19 6Q-18 18 0 18Q18 18 19 6Z', '#eeb96c');
      form(p, 'M-20 5C-24-5-10-6-9-3C-6-10 6-10 9-3C10-6 24-5 20 5Q0 12-20 5Z', '#fffaf0', 4);
      form(p, 'M-17-2Q-15-19 0-19Q15-19 17-2Q0 4-17-2Z', '#f5c982');
      p.fill(ellipse(0, -15, 15, 5), W, 0.8);
      eyes(p, 12);
    }),
    // 星星糖
    treat((p) => {
      p.shape(star(0, 1, 5, 23, 14), '#a9dcff', 6);
      eyes(p, 1);
      [-11, 11].forEach((x) => p.fill(ellipse(x, 6, 5, 3), C.blush));
    }),
    // 彩虹棉花糖
    treat((p) => {
      p.shape(rect(-20, -13, 40, 27, 12), '#ffd0e0');
      p.clip(rect(-20, -13, 40, 27, 12), () => { p.fill(rect(-8, -16, 9, 34), '#fff2b0'); p.fill(rect(1, -16, 9, 34), '#bff0dc'); p.fill(rect(10, -16, 14, 34), '#c5dcff'); });
      p.shine(-10, -7, 11, 4, 0);
    }),
    // 羽毛酥
    treat((p) => p.at(0, 0, 0.6, 1, () => {
      form(p, 'M0 18C-16 8-14-14 0-24C14-14 16 8 0 18Z', '#c5b0ff');
      p.line(path('M0 24V-14M0 6L-8-1M0 6L8-1M0-4L-6-10M0-4L6-10'), 3, '#fff6fb');
    })),
  ],
  // 彩虹千層
  bigTreat: feast((p) => {
    p.shape(ellipse(0, 28, 76, 15), W, 6);
    form(p, 'M-30 24L-26-16Q4-34 32-16V24Q0 31-30 24Z', '#fffaf4', 7);
    ['#ffb3cd', '#ffe08a', '#a9ecd0', '#a9d0ff'].forEach((color, i) => p.fill(rect(-27, -9 + i * 8, 56, 6, 2), color));
    form(p, 'M-28-14C-32-28-12-32-8-28C-4-40 16-38 16-28C28-32 38-20 32-13Q0-3-28-14Z', W, 5);
    p.shape(star(3, -37, 5, 12, 6), '#ffdf6e', 5);
    eyes(p, 9, 8);
  }),
  ambient: ['#ffffff', '#ffe3ee', '#e3d9ff'].map((color) => mote((p) => {
    p.fill(path('M0 11C-9 4-8-7 1-12C8-6 8 5 0 11Z'), color);
    p.line(path('M0 12L1-7'), 1.5, '#c9b5f0');
  })),
  far: [[210, -150, 0.95, floatIsle('#ff9fbb')], [620, -200, 0.7, floatIsle('#a99bf0')], [1000, -140, 1.05, floatIsle('#8fcdf0')]],
  mid: [[100, -30, 0.95, bell], [380, -90, 0.8, airship], [660, -30, 0.85, bell], [960, -110, 0.7, airship], [1180, -30, 0.95, bell], ...[40, 260, 560, 780, 1080].map((x) => [x, -14, 1.1, cloud('#fff6fc', '#efe0f6', null)] as const)],
  road: [[60, 4, 0.9, bloom('#ffb3cd')], [220, 4, 0.9, goldGate], [370, 4, 0.9, pinwheel], [540, 4, 0.9, bloom('#c5b0ff')], [710, 4, 0.9, pinwheel], [870, 4, 0.9, goldGate], [1030, 4, 0.9, bloom('#a9d8ff')], [1190, 4, 0.85, pinwheel]],
  looks: {
    low: [
      // 鬧鐘
      standing(80, 78, (p) => {
        p.line(path('M-20-6L-28 2M20-6L28 2'), 8);
        [-1, 1].forEach((s) => p.shape(ellipse(s * 21, -62, 24, 20, s * 0.6), '#ffd84f', 6));
        p.shape(ellipse(0, -32, 64, 62), '#8fc7ff');
        p.shape(ellipse(0, -32, 47, 45), '#fffaf4', 5);
        p.face(0, -32, 0.85, 'mad');
      }, 0.92),
      // 刺蝟毛線球
      standing(80, 66, (p) => {
        p.shape(ellipse(0, -29, 68, 60), '#c5b0ff');
        p.line(path('M-28-40Q0-60 26-42M-32-26Q-10-48 8-54M20-6Q34-20 30-36'), 4, '#9f86e8');
        p.line(path('M26-8Q42 2 44-12'), 5);
        p.fill(ellipse(-2, -25, 46, 32), '#e3d9ff');
        p.face(-2, -26, 0.9, 'mad');
      }),
    ],
    tall: [
      // 白色神殿柱
      standing(76, 152, (p) => {
        p.shape(rect(-32, -16, 64, 18, 5), '#fff6fb', 7);
        const column = rect(-23, -126, 46, 112, 4);
        p.shape(column, '#fffaff');
        p.clip(column, () => [-13, 0, 13].forEach((x) => p.line(path(`M${x}-130V0`), 5, '#ead9f4')));
        p.shape(rect(-33, -146, 66, 22, 9), '#ffd97a', 7);
        p.fill(ellipse(0, -72, 42, 34), '#fffaff');
        p.face(0, -73, 0.9, 'mad');
      }, 0.96),
    ],
    hang: [
      // 風箏
      hanging('#d9b48f', 58, (p) => {
        p.line(path('M0 50Q14 58 4 64'), 6);
        const kite = path('M0-56L50-8L0 52L-50-8Z');
        p.shape(kite, '#ff9fbb', 9);
        p.clip(kite, () => { p.fill(path('M0-70V-8H60Z'), '#ffe08a'); p.fill(path('M0-8V60L-60-8Z'), '#8fd3f5'); });
        p.fill(ellipse(0, -6, 58, 42), '#fffaf4');
        p.face(0, -7, 1, 'mad');
      }),
    ],
    bob: [
      // 小藍鳥
      flyer((p) => {
        wings('#c9e8ff')(p);
        p.shape(ellipse(0, -27, 52, 50), '#7fc4ff', 7);
        p.fill(ellipse(0, -14, 32, 20), W);
        p.line(path('M0-51Q-4-62-12-62M2-51Q4-64 12-64'), 5);
        [-10, 10].forEach((x) => p.fill(ellipse(x, -31, 7, 9), C.ink));
        p.line(path('M-18-42L-6-37M18-42L6-37'), 4);
        form(p, 'M-6-25H6L0-16Z', '#ffa032', 4);
      }),
      // 飛天信封
      flyer((p) => {
        wings(W)(p);
        p.shape(rect(-28, -48, 56, 42, 5), '#fff3e4', 7);
        p.line(path('M-26-45L0-26L26-45'), 5, '#e8a8bd');
        p.face(0, -20, 0.65, 'mad');
      }),
    ],
    drop: [
      // 大鐘
      standing(78, 78, (p) => {
        p.shape(ellipse(0, -4, 18, 14), '#e8a21c', 6);
        form(p, 'M-36-8Q-38-18-28-24Q-28-66 0-68Q28-66 28-24Q38-18 36-8Q0 0-36-8Z', '#ffd84f', 8);
        p.shine(-14, -50, 9, 16, 0.3);
        p.face(0, -28, 0.9, 'mad');
      }, 0.95),
    ],
  },
};
