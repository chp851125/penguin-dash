import { C, ellipse, path, rect, star, type Pen } from '../../Pen';
import { eyes, feast, flyer, form, hanging, mote, standing, treat, type Extra } from '../kit';

const W = C.white;
const palace = (p: Pen): void => {
  const tower = (x: number, w: number, h: number): void => {
    p.fill(rect(x - w / 2, -h, w, h + 20, 8), '#8fe0e6');
    p.fill(path(`M${x - w / 2 - 9} ${-h + 4}C${x - w / 2 - 6} ${-h - 38} ${x - 6} ${-h - 34} ${x} ${-h - 58}C${x + 6} ${-h - 34} ${x + w / 2 + 6} ${-h - 38} ${x + w / 2 + 9} ${-h + 4}Z`), '#ffb9cf');
    p.fill(ellipse(x, -h - 58, 11, 11), '#ffeaa8');
    p.fill(ellipse(x, -h + 30, 15, 20), '#fff6c9');
  };
  tower(-78, 40, 92);
  tower(78, 40, 100);
  p.fill(rect(-92, -62, 184, 82, 8), '#a6ecec');
  tower(0, 58, 138);
  p.fill(path('M-20 16V-22Q0-50 20-22V16Z'), '#4fb3cf');
};
const whale = (p: Pen): void => {
  p.fill(path('M-90-20C-90-78 40-88 74-40Q92-44 96-68Q104-50 122-54Q116-26 92-22C74 22-86 24-90-20Z'), '#6cb9e2');
  p.fill(path('M-86-12C-60 14 30 18 72-12C50 24-76 24-86-12Z'), '#d7f3fb');
  p.fill(ellipse(-52, -30, 8, 11), C.ink, 0.8);
  p.line(path('M-68-14Q-58-8-48-14'), 3, C.ink, 0.6);
  p.line(path('M-20-74Q-22-96-36-98M-20-74Q-18-96-4-98'), 5, W, 0.8);
};
const school = (p: Pen): void => ([[0, 0, '#ffd98a'], [36, -20, '#ffb9cf'], [44, 16, '#ffd98a'], [80, -4, '#ffb9cf']] as const).forEach(([x, y, color]) => {
  p.fill(path(`M${x - 15} ${y}Q${x - 2} ${y - 13} ${x + 9} ${y}L${x + 18} ${y - 8}V${y + 8}L${x + 9} ${y}Q${x - 2} ${y + 13} ${x - 15} ${y}Z`), color);
  p.fill(ellipse(x - 7, y - 1, 3.5, 4), C.ink);
});
const arch = (p: Pen): void => {
  const d = path('M-66 10C-80-120 76-128 66 10H38C48-82-46-78-38 10Z');
  p.fill(d, '#8c9be6');
  ([[-60, -36, '#ff9fb8'], [-34, -84, '#ffd98a'], [24, -92, '#ff9fb8'], [58, -46, '#a6f0dc']] as const).forEach(([x, y, color]) => p.fill(star(x, y, 6, 17, 10), color));
};
const chest = (p: Pen): void => {
  p.fill(rect(-32, -28, 64, 32, 4), '#c98a5c');
  p.fill(path('M-32-32Q-30-56 0-56Q30-56 32-32Z'), '#dba273');
  p.fill(ellipse(0, -32, 56, 13), '#ffe08a');
  p.fill(rect(-7, -28, 14, 14, 3), '#ffe08a');
};
const kelp = (p: Pen): void => ([[-18, 44, '#5fcfae'], [0, 66, '#7fe0bc'], [18, 50, '#5fcfae']] as const).forEach(([x, h, color]) => p.line(path(`M${x} 4Q${x - 12} ${-h * 0.35} ${x} ${-h * 0.6}Q${x + 10} ${-h * 0.8} ${x + 2} ${-h}`), 9, color));
const anemone = (p: Pen): void => {
  [-20, -10, 0, 10, 20].forEach((x) => { p.line(path(`M${x * 0.6} 0Q${x} -18 ${x * 1.5} ${-34 + Math.abs(x) * 0.4}`), 8, '#ffa9c6'); p.fill(ellipse(x * 1.5, -36 + Math.abs(x) * 0.4, 11, 11), '#ffe3ee'); });
  p.fill(path('M-20 4Q-18-14 0-14Q18-14 20 4Z'), '#f07fa6');
};

export const jellyExtra: Extra = {
  treats: [
    // 小魚軟糖
    treat((p) => {
      form(p, 'M-21 0Q-8-19 9-4L21-14V14L9 4Q-8 19-21 0Z', '#ff9a4c');
      p.fill(path('M-4-9Q2 0-4 9Q4 6 5 0Q4-6-4-9Z'), W);
      p.fill(ellipse(-12, -2, 4.5, 5.5), C.ink);
      p.shine(-8, -8, 7, 3);
    }),
    // 珍珠貝
    treat((p) => {
      form(p, 'M-20-1Q-20-20 0-20Q20-20 20-1Z', '#c79bff');
      form(p, 'M-20 4Q-18 18 0 18Q18 18 20 4Z', '#c79bff');
      p.line(path('M-9-15L-6-4M0-17V-4M9-15L6-4'), 2.5, '#e6d0ff');
      p.shape(ellipse(0, 2, 16, 15), '#fffaf0', 4);
      p.shine(-3, -1, 5, 3);
    }),
    // 海星軟糖
    treat((p) => {
      p.shape(star(0, 1, 5, 24, 13), '#c3b0ff', 6);
      eyes(p, 0, 5);
      [[0, -14], [-14, -3], [14, -3]].forEach(([x, y]) => p.fill(ellipse(x, y, 4, 4), '#ffd6e2'));
    }),
    // 果凍杯
    treat((p) => {
      form(p, 'M-13-14Q0-20 13-14L18 15Q0 21-18 15Z', '#62e0c8');
      p.fill(ellipse(0, -14, 22, 7), '#c2f7ec');
      p.shine(-9, 0, 5, 14, 0.15);
      p.shape(ellipse(0, -19, 10, 10), '#ff5f7e', 4);
      eyes(p, 6);
    }),
    // 章魚軟糖
    treat((p) => {
      [-13, -4, 5, 14].forEach((x) => { p.line(path(`M${x} 6Q${x + 4} 13 ${x} 20`), 10); p.line(path(`M${x} 6Q${x + 4} 13 ${x} 20`), 5, '#ff7f8f'); });
      p.shape(ellipse(0, -5, 33, 31), '#ff7f8f');
      p.shine(-8, -13, 8, 5);
      eyes(p, -2);
      p.line(ellipse(0, 5, 5, 4), 2.5);
    }),
  ],
  // 寶箱果凍
  bigTreat: feast((p) => {
    p.shape(rect(-34, -2, 68, 34, 6), '#b8703f', 7);
    form(p, 'M-34-6Q-32-38 0-38Q32-38 34-6Z', '#d08a52', 7);
    ([[-20, -4, '#ff86a6'], [-4, -9, '#62e0c8'], [12, -5, '#ffd451'], [24, -3, '#c79bff']] as const).forEach(([x, y, c]) => p.shape(ellipse(x, y, 18, 16), c, 4));
    p.fill(rect(-34, 3, 68, 6), '#ffd451');
    [-26, 21].forEach((x) => p.fill(rect(x, -31, 6, 62), '#ffd451', 0.6));
    p.face(0, 18, 0.7);
  }),
  ambient: [18, 12, 8].map((d) => mote((p) => {
    p.fill(ellipse(0, 0, d, d), '#dffcff', 0.35);
    p.line(ellipse(0, 0, d, d), 1.8, W, 0.85);
    p.fill(ellipse(-d / 5, -d / 5, d / 4, d / 5), W);
  })),
  far: [[200, -30, 1, palace], [500, -190, 0.9, whale], [790, -40, 0.85, palace], [1080, -220, 1.05, whale]],
  mid: [[90, -150, 0.9, school], [300, -30, 1, arch], [520, -130, 0.8, school], [740, -34, 0.85, arch], [960, -170, 0.9, school], [1170, -30, 0.95, arch]],
  road: [[60, 4, 1, kelp], [200, 4, 0.9, anemone], [350, 4, 0.8, chest], [520, 4, 0.9, kelp], [680, 4, 0.9, anemone], [860, 4, 1, kelp], [1010, 4, 0.8, chest], [1170, 4, 0.9, anemone]],
  looks: {
    low: [
      // 大嘴蚌
      standing(92, 70, (p) => {
        form(p, 'M-40-22Q-36-66 0-66Q36-66 40-22Q30-30 20-22Q10-30 0-22Q-10-30-20-22Q-30-30-40-22Z', '#8f7bff', 8);
        form(p, 'M-40-14Q-30-22-20-14Q-10-22 0-14Q10-22 20-14Q30-22 40-14Q36 4 0 4Q-36 4-40-14Z', '#a999ff', 8);
        p.face(0, -42, 0.95, 'mad');
      }, 0.94),
      // 果凍寄居蟹
      standing(90, 68, (p) => {
        form(p, 'M-8-18Q-12-62 18-64Q44-54 36-10Z', '#62e0c8', 7);
        p.line(path('M4-24Q18-34 34-26M4-42Q18-52 32-44'), 4, '#2fb59c');
        p.shape(ellipse(-14, -20, 50, 38), '#ff8f6b', 7);
        p.shape(ellipse(-38, -30, 21, 19), '#ff8f6b', 6);
        p.face(-13, -21, 0.75, 'mad');
      }, 0.95),
    ],
    tall: [
      // 水晶柱
      standing(80, 152, (p) => {
        form(p, 'M-36 0V-54L-24-74L-10-54V0Z', '#8fe6f0', 7);
        form(p, 'M12 0V-70L25-92L36-70V0Z', '#c79bff', 7);
        form(p, 'M-20 0V-116L0-148L20-116V0Q0 7-20 0Z', '#ff9fc6', 8);
        p.line(path('M-8-112V-86'), 6, W, 0.8);
        p.face(0, -52, 0.8, 'mad');
      }, 0.96),
    ],
    hang: [
      // 倒掛章魚
      hanging('#ffb9cf', 54, (p) => {
        [-30, -10, 10, 30].forEach((x, i) => { const d = path(`M${x} 14Q${x + (i % 2 ? 12 : -12)} 32 ${x} 46`); p.line(d, 19); p.line(d, 10, '#ff8fa6'); });
        p.shape(ellipse(0, -8, 94, 74), '#ff7f98', 9);
        p.shine(-24, -28, 20, 9);
        p.face(0, -4, 1.1, 'mad');
      }),
    ],
    bob: [
      // 小海馬
      flyer((p) => {
        form(p, 'M-6-64Q24-66 22-42Q34-26 16-14Q6-8 12 0Q-6 4-8-10Q-20-26-6-38L-28-40Q-30-52-8-52Z', '#ffb06b', 7);
        form(p, 'M20-44L36-50L32-34L42-26L24-22Z', '#ffe08a', 5);
        p.fill(ellipse(-2, -50, 6, 8), C.ink);
        p.line(path('M-10-58L0-54'), 4);
      }),
      // 泡泡怪
      flyer((p) => {
        p.shape(ellipse(0, -28, 58, 58), '#9feaf5', 6);
        p.fill(ellipse(4, -24, 42, 42), '#d3f8fc');
        p.shine(-14, -42, 15, 8);
        p.face(0, -27, 0.85, 'mad');
      }),
    ],
    drop: [
      // 小寶箱
      standing(80, 68, (p) => {
        p.shape(rect(-33, -34, 66, 36, 5), '#b8703f');
        form(p, 'M-33-34Q-31-64 0-64Q31-64 33-34Z', '#d08a52', 8);
        p.fill(rect(-33, -38, 66, 7), '#ffd451');
        p.shape(rect(-8, -45, 16, 15, 4), '#ffd451', 5);
        p.face(0, -15, 0.85, 'mad');
      }, 0.95),
    ],
  },
};
