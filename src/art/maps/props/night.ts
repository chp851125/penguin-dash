import { C, ellipse, path, rect, star, type Pen } from '../../Pen';
import { eyes, feast, flyer, form, hanging, mote, standing, treat, type Extra } from '../kit';

const W = C.white;
const ferris = (p: Pen): void => {
  p.line(path('M-52 20L0-120L52 20'), 9, '#6b59b8');
  p.line(ellipse(0, -120, 196, 196), 7, '#8d78dc');
  p.line(ellipse(0, -120, 120, 120), 4, '#7a67c8');
  for (let i = 0; i < 10; i++) {
    const t = (i / 10) * Math.PI * 2;
    const [x, y] = [Math.cos(t) * 98, -120 + Math.sin(t) * 98];
    p.line(path(`M0-120L${x} ${y}`), 3, '#7a67c8');
    p.fill(rect(x - 11, y - 4, 22, 20, 7), ['#ff8fae', '#ffd166', '#7fe0d0', '#c7a6ff'][i % 4]);
  }
  p.fill(star(0, -120, 5, 20, 10), '#ffe08a');
};
const firework = (a: string, b: string) => (p: Pen): void => {
  for (let i = 0; i < 12; i++) p.at(0, 0, (i * Math.PI) / 6, 1, () => {
    p.line(path(i % 2 ? 'M0-26V-48' : 'M0-22V-68'), 4, i % 2 ? b : a, 0.85);
    p.fill(ellipse(0, i % 2 ? -56 : -77, 7, 7), i % 2 ? b : a);
  });
};
const tent = (a: string, b: string) => (p: Pen): void => {
  const top = path('M-84-60Q-30-80 0-140Q30-80 84-60Z');
  p.fill(rect(-70, -64, 140, 70, 4), b);
  [-42, 14].forEach((x) => p.fill(rect(x, -64, 28, 70), a));
  p.fill(top, a);
  p.clip(top, () => p.fill(path('M0-140Q-6-80-28-58H28Q6-80 0-140Z'), b));
  for (let i = 0; i < 6; i++) p.fill(ellipse(-70 + i * 28, -58, 28, 20), i % 2 ? a : b);
  p.fill(path('M-18 6V-30Q0-54 18-30V6Z'), '#3d3178');
  p.fill(path('M0-162L26-152L0-142Z'), '#ffd166');
  p.line(path('M0-164V-138'), 4, '#ffe9b8');
};
const lampPost = (color: string) => (p: Pen): void => {
  p.fill(rect(-3.5, -72, 7, 76, 3), '#c9a6e6');
  p.fill(ellipse(0, -78, 58, 58), color, 0.22);
  p.fill(ellipse(0, -78, 32, 34), color);
  [-94, -65].forEach((y) => p.fill(rect(-9, y, 18, 5, 2), '#fff1dc'));
};
const flag = (color: string) => (p: Pen): void => {
  p.fill(rect(-20, -80, 5, 84, 2), '#c9a6e6');
  p.fill(path('M-15-78H20V-16L2-24L-15-16Z'), color);
  p.fill(star(3, -50, 5, 11, 5), '#fff6d6');
};
const crates = (p: Pen): void => {
  ([[-20, 0], [18, 0], [0, -30]] as const).forEach(([x, y], i) => {
    p.fill(rect(x - 17, y - 27, 34, 30, 3), i === 2 ? '#c98fd6' : '#a874c4');
    p.line(path(`M${x - 14} ${y - 12}H${x + 14}`), 3, '#8557a5');
  });
  [[-7, '#ff8fae'], [6, '#ffd166']].forEach(([x, color]) => p.fill(ellipse(x as number, -62, 15, 15), color as string));
};

export const nightExtra: Extra = {
  treats: [
    // 蘋果糖
    treat((p) => {
      p.line(path('M0 8V26'), 7);
      p.line(path('M0 8V26'), 3, '#f0d3a0');
      p.shape(ellipse(0, -5, 34, 33), '#ff4f5f');
      p.fill(ellipse(0, 6, 24, 9), '#ffb547');
      p.shine(-8, -13, 9, 6);
    }),
    // 章魚燒
    treat((p) => {
      p.shape(ellipse(0, 1, 36, 34), '#e9a94e');
      form(p, 'M-17-4C-15-19 15-19 17-4Q12 6 8-1Q3 8-2 0Q-8 8-11 0Q-15 3-17-4Z', '#8d4a2a', 4);
      [[-7, -10], [3, -12], [9, -6]].forEach(([x, y]) => p.fill(rect(x - 3, y, 7, 3, 1), '#9be36f'));
      eyes(p, 9);
    }),
    // 鯛魚燒
    treat((p) => {
      form(p, 'M-22 0Q-10-18 9-8L22-16V15L9 8Q-10 18-22 0Z', '#eeb055');
      p.line(path('M-4-7Q1 0-4 7M4-6Q9 0 4 6'), 2.5, '#b8762c');
      p.fill(ellipse(-13, -2, 4.5, 5.5), C.ink);
    }),
    // 星星棉花糖
    treat((p) => {
      p.line(path('M0 8V26'), 7);
      p.line(path('M0 8V26'), 3, W);
      p.shape(star(0, -5, 5, 24, 16), '#c7a6ff', 6);
      p.fill(ellipse(-6, -10, 12, 9), '#ffc6e2');
      eyes(p, -3);
    }),
    // 彈珠汽水
    treat((p) => {
      form(p, 'M-6-14L-7-6Q-4-3-10 3V18Q-10 22-6 22H6Q10 22 10 18V3Q4-3 7-6L6-14Z', '#8ff0e0');
      p.shape(rect(-7, -23, 14, 10, 3), '#ff7fa5', 4);
      p.fill(ellipse(0, -4, 7, 7), '#6f7bff');
      p.fill(rect(-7, 7, 14, 9, 2), W);
    }),
    // 糖葫蘆
    treat((p) => p.at(0, 0, 0.35, 1, () => {
      p.line(path('M0-24V26'), 6);
      p.line(path('M0-24V26'), 2.5, '#f0d3a0');
      ['#ff5566', '#ffa53c', '#8fdc6a'].forEach((color, i) => { p.shape(ellipse(0, -14 + i * 14, 18, 17), color, 4); p.shine(-4, -18 + i * 14, 5, 3); });
    })),
  ],
  // 夜市大碗冰
  bigTreat: feast((p) => {
    form(p, 'M-34 4H34Q30 33 0 33Q-30 33-34 4Z', '#ff7fa5', 7);
    form(p, 'M-34 4Q-30-34 0-36Q30-34 34 4Q0 13-34 4Z', '#f3f0ff', 6);
    p.fill(path('M-28-8Q-20-34 0-34Q20-34 28-8Q20 2 14-9Q7 4 0-9Q-8 4-14-9Q-21 2-28-8Z'), '#ffb547');
    ([[-18, -8, '#ff5566'], [18, -6, '#8fdc6a']] as const).forEach(([x, y, c]) => p.shape(ellipse(x, y, 14, 14), c, 4));
    p.shape(star(0, -36, 5, 13, 6.5), '#ffe08a', 5);
    p.face(0, 17, 0.75);
  }),
  ambient: ['#ffe08a', '#ffb0d0', '#a8f0e4'].map((color) => mote((p) => {
    p.fill(ellipse(0, 0, 24, 24), color, 0.25);
    p.fill(ellipse(0, 0, 9, 9), color);
  })),
  far: [[230, -20, 1, ferris], [510, -240, 0.7, firework('#ff8fae', '#ffd9e4')], [760, -10, 0.72, ferris], [960, -226, 0.85, firework('#7fe0d0', '#ffe08a')], [1140, -20, 0.95, ferris]],
  mid: [[360, -14, 0.95, tent('#ff8fae', '#fff1dc')], [760, -14, 0.85, tent('#7fd0e8', '#fff1dc')], [1170, -14, 0.95, tent('#c7a6ff', '#fff1dc')]],
  road: [[70, 4, 0.9, lampPost('#ffc65c')], [220, 4, 0.9, crates], [350, 4, 0.85, flag('#ff7fa5')], [520, 4, 0.9, lampPost('#ff9fb8')], [690, 4, 0.85, flag('#6fcfe0')], [850, 4, 0.9, crates], [990, 4, 0.9, lampPost('#ffc65c')], [1160, 4, 0.85, flag('#ffb547')]],
  looks: {
    low: [
      // 太鼓
      standing(88, 72, (p) => {
        p.line(path('M-26-4L-34 2M26-4L34 2'), 9);
        p.shape(ellipse(0, -31, 74, 62), '#e5484f');
        p.shape(ellipse(0, -31, 54, 47), '#fff3dc', 6);
        [[-32, -31], [32, -31], [0, -58], [0, -4]].forEach(([x, y]) => p.fill(ellipse(x, y, 6, 6), '#ffd166'));
        p.face(0, -31, 1, 'mad');
      }, 0.92),
      // 招財罐子
      standing(78, 72, (p) => {
        form(p, 'M-26-40L-20-62L-6-50H6L20-62L26-40Q36-20 28 0Q0 8-28 0Q-36-20-26-40Z', '#fffaf0', 8);
        p.fill(path('M-22-44L-18-54L-10-48ZM22-44L18-54L10-48Z'), '#ff8fae');
        p.shape(rect(-20, -13, 40, 8, 4), '#e5484f', 4);
        p.shape(ellipse(0, -6, 13, 13), '#ffd166', 4);
        p.face(0, -29, 0.85, 'mad');
      }),
    ],
    tall: [
      // 霓虹招牌
      standing(74, 154, (p) => {
        p.shape(rect(-6, -40, 12, 42, 3), '#8d78dc', 7);
        p.shape(rect(-29, -148, 58, 112, 12), '#3d3178', 8);
        p.line(rect(-21, -140, 42, 96, 8), 4, '#ff8fd0');
        p.fill(star(0, -120, 5, 13, 6), '#ffe08a');
        p.fill(ellipse(0, -80, 42, 34), '#ff8fd0');
        p.face(0, -81, 0.8, 'mad');
        [-21, 0, 21].forEach((x) => p.fill(ellipse(x * 0.7, -53, 6, 6), '#7fe0d0'));
      }, 0.94),
    ],
    hang: [
      // 風鈴
      hanging('#c9a6e6', 60, (p) => {
        p.line(path('M0 10V44'), 5);
        p.shape(rect(-10, 34, 20, 28, 3), '#ffd166', 6);
        form(p, 'M-46 14C-52-52 52-52 46 14Q24 6 0 14Q-24 22-46 14Z', '#8fe6f0', 9);
        p.shine(-22, -20, 18, 9);
        [[-28, 2], [28, -2]].forEach(([x, y]) => p.fill(ellipse(x, y, 11, 7), '#ff8fae'));
        p.face(0, -12, 1.05, 'mad');
      }),
    ],
    bob: [
      // 金魚
      flyer((p) => {
        form(p, 'M20-28Q44-56 48-34Q40-28 48-14Q42 2 20-20Z', '#ffb06b', 6);
        p.shape(ellipse(-4, -26, 56, 46), '#ff6a4c', 7);
        p.fill(ellipse(-6, -12, 34, 16), '#ffe0c0');
        form(p, 'M-8-48Q4-66 14-48Z', '#ffb06b', 5);
        p.face(-8, -29, 0.8, 'mad');
      }),
      // 小幽靈
      flyer((p) => {
        form(p, 'M-26-4V-32C-26-64 26-64 26-32V-4Q18-14 10-3Q0-14-9-3Q-18-14-26-4Z', '#f3f0ff', 7);
        p.shape(path('M-22-46L0-62L22-46Z'), '#ff7fa5', 5);
        p.face(0, -30, 0.85, 'mad');
      }),
    ],
    drop: [
      // 煙火筒
      standing(66, 84, (p) => {
        p.shape(path('M-24-52L0-82L24-52Z'), '#ffd166', 7);
        const tube = rect(-20, -54, 40, 54, 5);
        p.shape(tube, '#ff6a7c');
        p.clip(tube, () => p.fill(rect(-30, -48, 60, 7), '#fff1dc'));
        p.fill(ellipse(0, -20, 34, 28), '#ffd6dc');
        p.face(0, -21, 0.7, 'mad');
      }, 0.95),
    ],
  },
};
