import { C, ellipse, path, rect, star, type Pen } from '../../Pen';
import { eyes, feast, flyer, form, hanging, mote, standing, treat, wings, type Extra } from '../kit';

const W = C.white;
/** 六角雪花，半徑約 r */
const flake = (p: Pen, r: number, width: number, color: string): void => {
  for (let i = 0; i < 3; i++) p.at(0, 0, (i * Math.PI) / 3, r / 16, () => p.line(path('M0-16V16M-5-12L0-7L5-12M-5 12L0 7L5 12'), width, color));
};
const peak = (body: string, shade: string) => (p: Pen): void => {
  p.fill(path('M-190 30L-84-98L-58-76L0-196L62-92L92-112L190 30Z'), body);
  p.fill(path('M0-196L62-92L92-112L190 30H52L24-40L36-92Z'), shade);
  p.fill(path('M0-196L38-130L22-140L10-116L-6-138L-22-116L-34-126ZM-84-98L-66-83L-78-74L-92-66L-106-72Z'), W);
};
const cabin = (p: Pen): void => {
  p.fill(rect(-46, -52, 92, 58, 4), '#d9a37c');
  [-38, -24, -10].forEach((y) => p.line(path(`M-46 ${y}H46`), 2.5, '#bd8560'));
  [-28, 12].forEach((x) => p.fill(rect(x, -40, 20, 20, 3), '#ffe28a'));
  p.fill(rect(24, -112, 16, 34, 3), '#c98f8f');
  p.fill(path('M-64-48L0-102L64-48Q52-34 42-48Q32-32 20-48Q10-34 0-48Q-12-32-22-48Q-32-34-42-48Q-54-34-64-48Z'), W);
  p.fill(ellipse(38, -128, 18, 14), W, 0.7);
  p.fill(ellipse(50, -146, 26, 18), W, 0.5);
};
const litTree = (p: Pen): void => {
  p.fill(rect(-7, -20, 14, 26, 3), '#c49a80');
  [[0, 56], [-36, 45], [-70, 33]].forEach(([y, w]) => p.fill(path(`M${-w} ${y - 14}Q0 ${y} ${w} ${y - 14}L0 ${y - 76}Z`), '#79c4bb'));
  ([[-34, -22, '#ff8fae'], [0, -14, '#ffd76b'], [32, -24, '#8fd3f5'], [-22, -58, '#ffd76b'], [18, -54, '#ff8fae'], [0, -92, '#8fd3f5']] as const).forEach(([x, y, color]) => p.fill(ellipse(x, y, 11, 11), color));
  p.fill(star(0, -148, 5, 15, 7), '#ffe28a');
};
const giftPile = (p: Pen): void => ([[-22, 34, '#ff9fb4', W], [16, 42, '#8fb8f0', '#ffe28a']] as const).forEach(([x, s, color, bow]) => {
  p.fill(rect(x - s / 2, -s + 4, s, s, 4), color);
  p.fill(rect(x - 3, -s + 4, 6, s), bow);
  p.fill(path(`M${x} ${-s + 4}C${x - 16} ${-s - 12} ${x - 16} ${-s + 4} ${x} ${-s + 4}C${x + 16} ${-s + 4} ${x + 16} ${-s - 12} ${x} ${-s + 4}Z`), bow);
});
const snowFence = (p: Pen): void => {
  p.fill(rect(-54, -28, 108, 8, 3), '#c9a58d');
  [-42, -14, 14, 42].forEach((x) => {
    p.fill(rect(x - 6, -42, 12, 46, 3), '#d9b59d');
    p.fill(ellipse(x, -42, 17, 11), W);
  });
};
const berryBush = (p: Pen): void => {
  [[-22, -12, 34], [0, -20, 42], [22, -12, 34]].forEach(([x, y, d]) => p.fill(ellipse(x, y, d, d), '#8fd0c4'));
  p.fill(path('M-34-20Q-24-42 0-42Q24-42 34-20Q22-28 14-20Q4-30-6-20Q-18-28-34-20Z'), W);
  [[-18, -8], [2, -4], [20, -10]].forEach(([x, y]) => p.fill(ellipse(x, y, 8, 8), '#ff7f98'));
};

export const snowExtra: Extra = {
  treats: [
    // 雪人餅乾
    treat((p) => {
      p.shape(ellipse(0, 9, 32, 27), '#fffaf4');
      p.shape(ellipse(0, -10, 24, 22), '#fffaf4');
      p.fill(rect(-11, -3, 22, 6, 3), '#ff6f8b');
      eyes(p, -12, 5);
      [7, 14].forEach((y) => p.fill(ellipse(0, y, 4, 4), '#6fb8ff'));
    }),
    // 拐杖糖
    treat((p) => p.at(-2, 0, 0.25, 1, () => {
      const cane = path('M-5 22V-8Q-5-19 5-19Q15-19 15-8V-4');
      p.line(cane, 15);
      p.line(cane, 9, W);
      p.ctx.save();
      p.ctx.setLineDash([6, 8]);
      p.ctx.lineCap = 'butt';
      p.line(cane, 9, '#ff5f7e');
      p.ctx.restore();
    })),
    // 熱可可
    treat((p) => {
      p.line(path('M14-4C27-6 27 13 13 11'), 9);
      p.line(path('M14-4C27-6 27 13 13 11'), 4, '#6fb8ff');
      form(p, 'M-17-9H16L13 19H-14Z', '#6fb8ff');
      p.shape(ellipse(0, -10, 34, 13), '#8a4f38', 4);
      p.shape(rect(-9, -19, 11, 10, 3), W, 3.5);
      p.shape(rect(2, -16, 10, 9, 3), '#ffd3df', 3.5);
      eyes(p, 5, 5);
    }),
    // 雪花糖
    treat((p) => {
      p.shape(star(0, 0, 6, 24, 17), '#a9e2ff');
      flake(p, 15, 3.5, W);
    }),
    // 草莓大福
    treat((p) => {
      form(p, 'M-9-12Q0-29 9-12Z', '#ff5f7e');
      form(p, 'M-21 9C-23-9-10-15-8-13Q0-5 8-13C10-15 23-9 21 9Q15 17 0 17Q-15 17-21 9Z', '#fff4f6');
      eyes(p, 3);
      [-12, 12].forEach((x) => p.fill(ellipse(x, 8, 5, 3), C.blush));
    }),
    // 藍色馬卡龍
    treat((p) => {
      form(p, 'M-19-3Q-19-18 0-18Q19-18 19-3Z', '#8fc7ff');
      form(p, 'M-19 5Q-19 17 0 17Q19 17 19 5Z', '#8fc7ff');
      p.shape(rect(-20, -4, 40, 9, 4.5), W, 4);
      p.shine(-8, -12, 10, 4, -0.2);
    }),
  ],
  // 聖誕樹幹蛋糕
  bigTreat: feast((p) => {
    p.shape(rect(-36, -16, 68, 44, 18), '#a5623f', 7);
    p.line(path('M-14-6H8M-18 6H2M-10 18H10'), 3.5, '#7d4329');
    form(p, 'M-37-4C-38-24 30-26 32-8Q26 4 18-6Q10 6 0-6Q-10 4-18-6Q-28 6-37-4Z', W, 5);
    p.shape(ellipse(24, 6, 34, 42), '#f3cf9c', 6);
    p.line(path('M30 12C24 22 12 10 18 0C24-8 34 0 27 7'), 3.5, '#a5623f');
    p.shape(ellipse(-14, -27, 16, 15), '#ff5f7e', 5);
    p.at(-28, -25, -0.7, 1, () => form(p, 'M0 6Q-9-3 0-13Q9-3 0 6Z', '#5fc878', 4));
    p.at(1, -25, 0.7, 1, () => form(p, 'M0 6Q-9-3 0-13Q9-3 0 6Z', '#5fc878', 4));
    eyes(p, 8, 7, -14);
  }),
  ambient: [11, 8, 5].map((r) => mote((p) => (r > 6 ? flake(p, r, 3, W) : p.fill(ellipse(0, 0, 10, 10), W)))),
  far: [[190, -10, 1.15, peak('#cfe0f7', '#b9d0f0')], [650, -10, 0.95, peak('#d8e6f9', '#c3d7f3')], [1080, -10, 1.2, peak('#cadcf6', '#b5cdef')]],
  mid: [[120, -46, 0.95, cabin], [320, -40, 0.85, litTree], [560, -42, 0.8, cabin], [720, -40, 0.95, litTree], [960, -48, 0.9, cabin], [1170, -38, 0.85, litTree]],
  road: [[60, 4, 0.9, snowFence], [220, 4, 0.85, giftPile], [370, 4, 0.9, berryBush], [560, 4, 0.9, snowFence], [730, 4, 0.9, berryBush], [890, 4, 0.8, giftPile], [1040, 4, 0.8, berryBush], [1180, 4, 0.9, snowFence]],
  looks: {
    low: [
      // 禮物盒怪
      standing(80, 76, (p) => {
        p.shape(rect(-32, -46, 64, 48, 6), '#ff6f8b');
        p.fill(rect(-7, -46, 14, 48), '#ffe28a');
        p.shape(rect(-37, -56, 74, 15, 5), '#ff93a8', 7);
        form(p, 'M0-56C-34-84-34-52 0-56C34-52 34-84 0-56Z', '#ffe28a', 6);
        p.fill(ellipse(0, -22, 46, 28), '#ff93a8');
        p.face(0, -23, 0.85, 'mad');
      }, 0.94),
      // 冰魚
      standing(92, 66, (p) => {
        p.shape(rect(-40, -56, 80, 58, 10), '#c5edff');
        form(p, 'M-28-28Q-8-48 14-30L28-42V-14L14-26Q-8-8-28-28Z', '#6fb8ff', 5);
        p.line(path('M-32-48H-16M-34-40V-30'), 5, W);
        p.fill(ellipse(-14, -30, 5, 6), C.ink);
      }, 0.94),
    ],
    tall: [
      // 拐杖糖柱
      standing(80, 154, (p) => {
        const cane = path('M-12 0V-108Q-12-138 12-138Q36-138 36-112');
        p.line(cane, 38);
        p.line(cane, 24, W);
        p.ctx.save();
        p.ctx.setLineDash([16, 22]);
        p.ctx.lineCap = 'butt';
        p.line(cane, 24, '#ff5f7e');
        p.ctx.restore();
        p.shape(ellipse(-12, -54, 46, 38), '#fffaf4', 6);
        p.face(-12, -55, 0.75, 'mad');
      }, 0.95),
      // 冰塊塔
      standing(76, 152, (p) => {
        [[-3, 0, 62], [3, -50, 56], [-2, -98, 50]].forEach(([x, y, w], i) => {
          p.shape(rect(x - w / 2, y - 47, w, 48, 9), ['#a9e2ff', '#c5edff', '#a9e2ff'][i], 7);
          p.line(path(`M${x - w / 2 + 10} ${y - 36}V${y - 22}`), 5, W, 0.9);
        });
        p.face(3, -74, 0.85, 'mad');
      }, 0.95),
    ],
    hang: [
      // 聖誕襪
      hanging('#ff93a8', 54, (p) => {
        form(p, 'M-22-34H22V8Q50 14 48 36Q44 52 20 50H-6Q-24 48-22 28Z', '#ff5f7e', 9);
        p.fill(path('M24 10Q48 16 46 34Q42 46 28 48Q20 30 24 10Z'), '#ffe28a');
        p.shape(rect(-30, -48, 60, 20, 10), W, 7);
        p.face(0, 2, 0.95, 'mad');
      }),
    ],
    bob: [
      // 雪花精靈
      flyer((p) => {
        p.shape(star(0, -28, 6, 35, 24), '#8fd8ff', 7);
        p.fill(ellipse(0, -27, 38, 34), '#dff5ff');
        p.face(0, -28, 0.8, 'mad');
      }),
      // 小雪鴞
      flyer((p) => {
        wings(W)(p);
        p.shape(ellipse(0, -26, 48, 52), W, 7);
        [[-9, -8], [0, -4], [9, -8]].forEach(([x, y]) => p.fill(ellipse(x, y, 6, 4), '#b9d0f0'));
        [-10, 10].forEach((x) => { p.fill(ellipse(x, -31, 18, 18), '#ffe28a'); p.fill(ellipse(x, -31, 8, 10), C.ink); });
        form(p, 'M-4-24H4L0-16Z', '#ffa032', 3);
      }),
    ],
    drop: [
      // 大雪球
      standing(74, 70, (p) => {
        p.shape(ellipse(0, -30, 66, 62), '#fbfdff');
        p.fill(ellipse(10, -12, 40, 18), '#cfe2f7');
        p.fill(ellipse(-16, -48, 14, 8, -0.5), '#dbeafb');
        p.face(0, -32, 0.95, 'mad');
      }),
    ],
  },
};
