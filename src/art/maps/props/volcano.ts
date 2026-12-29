import { ellipse, path, rect, star, type Pen } from '../../Pen';
import { eyes, feast, flyer, form, hanging, mote, standing, treat, type Extra } from '../kit';

const cone = (body: string, lava: string) => (p: Pen): void => {
  p.fill(ellipse(-10, -226, 90, 50), '#f0b0a4', 0.55);
  p.fill(ellipse(30, -252, 70, 44), '#f0b0a4', 0.4);
  p.fill(path('M-200 40Q-90-40-50-190H50Q90-40 200 40Z'), body);
  p.fill(path('M-50-190Q0-176 50-190Q58-160 66-138Q52-104 40-140Q34-40 18-92Q8-60-4-130Q-16-20-30-100Q-44-128-62-146Q-54-170-50-190Z'), lava);
};
const lavaFall = (p: Pen): void => {
  p.fill(path('M-70 10L-62-110Q-30-130 0-122Q34-132 62-108L70 10Z'), '#94544c');
  p.fill(path('M-24-118Q0-126 26-118L34 10H-34Z'), '#ff9a5c');
  p.line(path('M-10-112V4M12-108V-20'), 6, '#ffd48a');
  p.fill(ellipse(0, 6, 96, 20), '#ffc07a');
};
const bridge = (p: Pen): void => {
  [-62, 62].forEach((x) => p.fill(rect(x - 9, -86, 18, 96, 4), '#8a5045'));
  p.line(path('M-62-76Q0-34 62-76M-62-36Q0-10 62-36'), 5, '#c98a72');
  for (let i = -4; i <= 4; i++) p.fill(rect(i * 13 - 5, -28 + (16 - i * i) * 0.9, 10, 11, 2), '#d9a07c');
};
const chocoTree = (p: Pen): void => {
  p.line(path('M0 8Q-6-40 2-74M0-38L-26-62M2-52L26-78'), 11, '#7a4238');
  [[-30, -70, 36], [2, -92, 46], [32, -86, 36]].forEach(([x, y, d]) => p.fill(ellipse(x, y, d, d * 0.8), '#c26a58'));
  [[-32, -62], [6, -84], [30, -78]].forEach(([x, y]) => p.fill(ellipse(x, y, 9, 13), '#ffb06b'));
};
const vent = (p: Pen): void => {
  p.fill(path('M-30 4L-13-28H13L30 4Z'), '#8a5045');
  p.fill(ellipse(0, -28, 27, 8), '#ffb25c');
  p.fill(ellipse(-3, -46, 18, 15), '#ffd9c2', 0.6);
  p.fill(ellipse(8, -62, 24, 18), '#ffd9c2', 0.4);
};
const torch = (p: Pen): void => {
  p.fill(rect(-4.5, -44, 9, 48, 3), '#8a5045');
  p.fill(path('M-13-48H13L8-34H-8Z'), '#c98a72');
  p.fill(path('M0-84C20-64 14-46 0-46C-14-46-20-64 0-84Z'), '#ff8a4c');
  p.fill(path('M0-68C9-58 7-49 0-49C-7-49-9-58 0-68Z'), '#ffe08a');
};
const rocks = (p: Pen): void => {
  p.fill(path('M-36 4L-30-20L-12-28L0-8L2 4Z'), '#a5665a');
  p.fill(path('M-8 4L2-34L22-40L38-14L40 4Z'), '#8a5045');
  p.line(path('M14-34L10-20L20-10'), 3.5, '#ff9a5c');
};

export const volcanoExtra: Extra = {
  treats: [
    // 松露巧克力
    treat((p) => {
      form(p, 'M-18 6H18L13 20H-13Z', '#ffb547');
      p.shape(ellipse(0, -3, 34, 30), '#7a4030');
      p.line(path('M-13-7Q-6-16 0-7Q6-16 13-7'), 3.5, '#ffd9a8');
      eyes(p, 3);
    }),
    // 草莓沾巧克力
    treat((p) => {
      form(p, 'M0 22C-25 7-21-14 0-11C21-14 25 7 0 22Z', '#ff4f6d');
      p.fill(path('M0 20C-20 8-21 1-18-3Q-12 5-7-1Q-1 8 4-1Q11 6 18-3C21 1 20 8 0 20Z'), '#6b382c');
      form(p, 'M0-9L-14-16L-5-18L0-25L5-18L14-16Z', '#54c878', 4);
    }),
    // 巧克力磚
    treat((p) => p.at(0, 0, 0.15, 1, () => {
      p.shape(rect(-17, -21, 34, 42, 4), '#8a4c36');
      [[-14, -18], [1, -18], [-14, -5], [1, -5]].forEach(([x, y]) => p.fill(rect(x, y, 13, 11, 2), '#a9644a'));
      form(p, 'M-18 7L-9 3L0 8L9 3L18 7V22H-18Z', '#ff8a4c', 4);
    })),
    // 熔岩蛋糕
    treat((p) => {
      form(p, 'M-17-10Q0-16 17-10L20 16Q0 21-20 16Z', '#7a4030');
      form(p, 'M-13-11Q0-17 13-11Q13 6 7 3Q4 14-1 4Q-7 8-13-11Z', '#ff9a3c', 3.5);
      [-7, 5].forEach((x) => p.fill(ellipse(x, 11, 4, 5), '#2c2f63'));
      p.shine(-5, -10, 8, 3, 0);
    }),
    // 夾心餅乾
    treat((p) => {
      p.shape(rect(-19, 5, 38, 11, 5), '#7a4030');
      p.shape(rect(-18, -3, 36, 10, 5), '#ffd9a8', 4);
      p.shape(rect(-19, -13, 38, 12, 5), '#7a4030');
      [-10, 0, 10].forEach((x) => p.fill(ellipse(x, -7, 3, 3), '#c4795f'));
    }),
  ],
  // 火山蛋糕
  bigTreat: feast((p) => {
    p.shape(ellipse(0, 29, 78, 16), '#fff1dc', 6);
    form(p, 'M-32 26L-15-20H15L32 26Q0 34-32 26Z', '#8a4c36', 7);
    form(p, 'M-15-20Q0-27 15-20L20-4Q14 6 10-5Q7 16 0 2Q-5 12-9-4Q-14 4-20-4Z', '#ff8a3c', 5);
    p.shape(star(0, -31, 5, 14, 7), '#ffe08a', 5);
    p.face(0, 15, 0.75);
  }),
  ambient: [['#ffb25c', 9], ['#ff7a4c', 7], ['#ffe08a', 5]].map(([color, d]) => mote((p) => {
    p.fill(ellipse(0, 0, (d as number) * 2, (d as number) * 2), color as string, 0.25);
    p.fill(ellipse(0, 0, d as number, d as number), color as string);
  })),
  far: [[260, -20, 1, cone('#8f4c56', '#ff9a6c')], [700, -20, 0.75, cone('#9c5a60', '#ffb07c')], [1100, -20, 1.05, cone('#8f4c56', '#ff9a6c')]],
  mid: [[110, -30, 0.95, lavaFall], [320, -24, 0.9, chocoTree], [540, -30, 0.9, bridge], [760, -30, 0.85, lavaFall], [950, -24, 1, chocoTree], [1160, -30, 0.95, bridge]],
  road: [[60, 4, 0.9, torch], [200, 4, 0.9, rocks], [360, 4, 0.9, vent], [530, 4, 0.9, torch], [690, 4, 0.8, rocks], [850, 4, 0.9, vent], [1010, 4, 0.9, torch], [1160, 4, 0.95, rocks]],
  looks: {
    low: [
      // 辣椒怪
      standing(84, 74, (p) => {
        form(p, 'M-26-44C-38-8 0 8 36-8C18-10 24-30 22-44C18-60-20-62-26-44Z', '#ff4f3c', 8);
        form(p, 'M-28-42Q-20-58-4-56Q-6-70 6-74L10-66Q4-62 6-56Q22-56 24-42Q12-48 6-40Q-4-48-10-40Q-18-48-28-42Z', '#5fae52', 6);
        p.face(-3, -24, 0.85, 'mad');
      }, 0.95),
      // 可可豆
      standing(86, 66, (p) => {
        p.shape(ellipse(0, -28, 76, 56, -0.12), '#a9573c');
        p.line(path('M-30-40Q0-58 30-44M-34-22Q0 4 34-20'), 5, '#7d3b28');
        p.fill(ellipse(0, -28, 50, 34), '#c97a58');
        p.face(0, -29, 0.95, 'mad');
      }, 0.94),
    ],
    tall: [
      // 巧克力石像
      standing(78, 154, (p) => {
        form(p, 'M-30 0L-26-96Q-34-104-28-130Q0-152 28-130Q34-104 26-96L30 0Q0 8-30 0Z', '#8a4c3c', 8);
        p.fill(path('M-24-112H24L20-100H-20Z'), '#6b382c');
        p.line(path('M0-98L-7-64H7'), 7, '#6b382c');
        [-12, 12].forEach((x) => p.fill(ellipse(x, -90, 9, 7), '#ff9a3c'));
        p.line(path('M-14-44H14'), 7, '#6b382c');
        p.line(path('M-16-22L-6-14L-10-4M16-30L10-18'), 4, '#ff8a4c');
      }, 0.95),
      // 巧克力棒疊
      standing(76, 152, (p) => {
        [0, 1, 2, 3].forEach((i) => {
          p.shape(rect(-31 + (i % 2) * 5, -36 - i * 37, 57, 36, 7), i % 2 ? '#c4795f' : '#8a4c3c', 7);
          p.fill(rect(-25 + (i % 2) * 5, -31 - i * 37, 45, 7, 3), i % 2 ? '#dba084' : '#a9644a');
        });
        p.face(2, -54, 0.8, 'mad');
      }, 0.95),
    ],
    hang: [
      // 鐵鍋爐
      hanging('#85452f', 54, (p) => {
        form(p, 'M-18-46C-30-62-8-64-10-78C8-66 4-60 14-66C26-54 24-46 18-42Z', '#ff9a3c', 6);
        form(p, 'M-50-30H50Q50 48 0 50Q-50 48-50-30Z', '#6b5a78', 9);
        p.shape(rect(-56, -42, 112, 17, 8), '#8d7b9c', 7);
        p.fill(ellipse(0, 10, 68, 44), '#ffb25c');
        p.face(0, 8, 1.1, 'mad');
      }),
    ],
    bob: [
      // 火焰蝙蝠
      flyer((p) => {
        [-1, 1].forEach((s) => form(p, `M${s * 14}-34L${s * 52}-56L${s * 48}-32L${s * 40}-34L${s * 36}-18L${s * 28}-24L${s * 14}-14Z`, '#ff8a4c', 6));
        form(p, 'M-22-42L-18-62L-7-52H7L18-62L22-42Q30-2 0-2Q-30-2-22-42Z', '#8a4c5c', 7);
        p.face(0, -28, 0.85, 'mad');
      }),
    ],
    drop: [
      // 隕石
      standing(76, 92, (p) => {
        form(p, 'M-28-32C-34-64-14-66-18-92C0-80-2-72 8-88C12-70 34-66 28-32Z', '#ff8a3c', 7);
        p.fill(path('M-14-38C-16-58-4-60-4-74C8-62 18-58 14-38Z'), '#ffe08a');
        p.shape(ellipse(0, -28, 62, 58), '#7d4538');
        [[-18, -44, 11], [20, -40, 8], [18, -10, 9]].forEach(([x, y, d]) => p.fill(ellipse(x, y, d, d * 0.8), '#5e332b'));
        p.face(0, -26, 0.95, 'mad');
      }, 0.94),
    ],
  },
};
