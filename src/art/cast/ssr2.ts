import type { CastId } from '../../core/roster';
import { C, ellipse, path, rect, star } from '../Pen';
import { ball, blob, box, brim, buddy, cap, cut, fluff, spots, stem, stroke } from '../petKit';
import type { CastArt } from './index';

export const SSR2_ART = {
  phoenix: {
    body: '#d8492c', scarf: '#ffd84a',
    // 火焰羽冠
    hat: (p) => {
      ([[-0.85, 78, '#ff8a2e'], [0.85, 78, '#ff8a2e'], [-0.42, 84, '#ffb02e'], [0.42, 84, '#ffb02e'], [0, 84, '#ffd84a']] as const).forEach(([r, h, c]) => p.at(0, -84, r, 1, () => {
        cut(p, `M-18 0C-32-${h * 0.6}-10-${h * 0.7} 0-${h}C12-${h * 0.7} 32-${h * 0.6} 18 0Z`, c, 8);
        p.fill(ellipse(0, -h * 0.52, 16, 24), '#ff4f3c');
        p.fill(ellipse(0, -h * 0.52, 8, 13), '#fff0a0');
      }));
      cap(p, 'M-93-46C-98-84-50-102 0-102C50-102 98-84 93-46Q0-72-93-46Z', '#f0583a', () => { for (let r = 0; r < 3; r++) for (let i = -4; i <= 4; i++) stroke(p, `M${i * 28 - 14 + (r % 2) * 14}-${110 - r * 20}q14 16 28 0`, 4.5, '#ff9a4a'); });
      cut(p, 'M-102-42L-100-66L-78-60L-66-84L-44-68L-24-92L0-72L24-92L44-68L66-84L78-60L100-66L102-42Q0-68-102-42Z', '#ffc53c', 8);
    },
    emblem: (p) => {
      cut(p, 'M-3 23C-20 10-16-10 6-25C22-8 18 12 3 22Z', '#ff7a3a', 6);
      p.fill(path('M-1 16C-10 6-8-6 5-17C14-4 11 8 2 15Z'), '#ffd84a');
      stroke(p, 'M-2 22Q0 4 6-12', 3, '#d8402c');
    },
    pet: buddy({
      limb: ['#d8402c', '#ffc07a'],
      body: (p, _s, lift) => {
        cut(p, `M2-2C-30-2-40-26-28-46C-24-38-20-38-16-42C-18-62-4-70 2-${84 + lift * 3}C10-68 26-64 24-44C28-42 32-44 34-52C46-26 34-2 2-2Z`, '#ff7a3a', 6);
        p.fill(ellipse(6, -26, 48, 40), '#ffd45a');
      },
      face: [7, -28, 0.84],
    }),
    ride: (p) => {
      [-1, 1].forEach((s) => {
        cut(p, `M${s * 14} 24C${s * 34}-10 ${s * 66}-24 ${s * 104}-20C${s * 98}-6 ${s * 98} 0 ${s * 90} 8C${s * 88} 18 ${s * 78} 22 ${s * 70} 24C${s * 62} 40 ${s * 34} 42 ${s * 14} 24Z`, '#ff7a3a', 8);
        stroke(p, `M${s * 34} 18Q${s * 58}-4 ${s * 88}-10M${s * 40} 28Q${s * 60} 16 ${s * 78} 12`, 6, '#ffd84a');
      });
      cut(p, 'M-26 12Q0-6 26 12L14 40L0 62L-14 40Z', '#ffb02e', 8);
    },
  },
  unicorn: {
    body: '#b7a4ea', scarf: '#ffb0d8',
    // 獨角、耳朵與彩虹鬃毛
    hat: (p) => {
      [-1, 1].forEach((s) => { cut(p, `M${s * 38}-116Q${s * 40}-160 ${s * 72}-162Q${s * 86}-130 ${s * 74}-100Z`, '#fdfbff', 8); p.fill(ellipse(s * 62, -128, 14, 30, s * 0.2), '#ffb8dc'); });
      cap(p, 'M-93-46C-102-108-52-134 0-134C52-134 102-108 93-46Q0-72-93-46Z', '#fdfbff');
      const horn = 'M-17-112L2-170L19-112Q0-104-17-112Z';
      cut(p, horn, '#ffd84a', 8);
      p.clip(path(horn), () => stroke(p, 'M-20-116L20-128M-16-134L16-146', 5, '#f0a82e'));
      fluff(p, [[-84, -72, 40, '#ff8fc4'], [-66, -92, 40, '#ffc46a'], [-42, -106, 36, '#fff08a'], [84, -72, 40, '#a58af5'], [66, -92, 40, '#7fc8ff'], [42, -106, 36, '#8ff0c0']]);
      brim(p, '#ffe4f4');
    },
    emblem: (p) => {
      p.shape(star(0, 1, 5, 25, 13), '#ffa8d8', 6);
      p.fill(star(0, 1, 5, 15, 8), '#fff4a8');
      spots(p, [[-16, -15], [18, 13]], 6, 6, '#8fd8ff');
    },
    pet: buddy({
      limb: ['#c98a5c', '#ffd9b0'],
      body: (p) => {
        cut(p, 'M-40-4Q2 10 44-4L40 4Q2 16-36 4Z', '#ff8fc4', 5);
        cut(p, 'M-32-34C-34-54-14-52-2-52C0-72 14-80 26-76L30-84L36-72C48-60 44-44 36-42C36-20 32-8 20-6H-18C-30-8-32-20-32-34Z', '#fdfbff', 6);
        fluff(p, [[2, -66, 16, '#ff8fc4'], [-4, -54, 16, '#ffd86a'], [-34, -36, 14, '#8fd8ff'], [-38, -26, 14, '#a58af5']]);
      },
      face: [16, -44, 0.68],
    }),
    ride: (p) => {
      (['#ff7a9c', '#ffb85a', '#fff08a', '#8fe8a8', '#8fc8ff', '#b89cff'] as const).forEach((c, i) => {
        if (!i) stroke(p, 'M-96 48Q0-16 96 48', 58);
        stroke(p, `M-96 ${28 + i * 8}Q0-${36 - i * 8} 96 ${28 + i * 8}`, 9, c);
      });
      fluff(p, [[-88, 48, 28, '#ffffff'], [-66, 54, 26, '#ffffff'], [88, 48, 28, '#ffffff'], [66, 54, 26, '#ffffff']]);
    },
  },
  wizard: {
    body: '#3f5cae', scarf: '#ffd24a',
    // 尖頂魔法帽，彎彎的帽尖綴星月
    hat: (p) => {
      cap(p, 'M-72-62C-60-110-44-150 2-164C36-172 68-158 84-138C62-144 50-138 48-122C56-102 66-82 72-62Q0-82-72-62Z', '#4a55c8', () => {
        p.fill(ellipse(56, -90, 60, 110), '#2f3590', 0.45);
        [[-26, -104, 9], [14, -138, 7], [30, -98, 7]].forEach(([x, y, r]) => p.fill(star(x, y, 5, r, r / 2), '#ffe680'));
        p.fill(path('M-8-124A14 14 0 1 0 6-108A11 11 0 1 1-8-124Z'), '#ffe680');
      });
      p.shape(star(86, -136, 5, 17, 8), C.yellow, 6);
      cut(p, 'M-122-44Q-108-70-78-68Q0-92 78-68Q108-70 122-44Q0-72-122-44Z', '#5f6ae0', 9);
      stroke(p, 'M-74-74Q0-96 74-74', 9, '#ffd24a');
    },
    emblem: (p) => {
      cut(p, 'M0-24L15-8L10 16L0 24L-10 16L-15-8Z', '#6f8cff', 6);
      p.fill(path('M0-24L6-6L0 22L-8-6Z'), '#c4d4ff');
      stroke(p, 'M-14-8L-6-5H6L14-8', 2.5, '#eef2ff');
    },
    pet: buddy({
      limb: ['#3a3f9c', '#a8b0ff'],
      body: (p) => {
        box(p, -32, -66, 70, 60, 8, '#4a55c8', 6);
        p.fill(rect(-28, -14, 64, 6, 3), '#fff6e0');
        stroke(p, 'M-22-64V-18', 5, '#2f3590');
        p.shape(star(8, -54, 5, 9, 4), C.yellow, 3);
        cut(p, 'M22-8V4L27-1L32 4V-8Z', '#ff5f8a', 4);
        p.fill(rect(-14, -42, 46, 24, 10), '#e8ecff');
      },
      face: [9, -32, 0.76],
    }),
  },
  moonrabbit: {
    body: '#8c94b4', scarf: '#ffe08a',
    // 長長的兔耳與額頭上的彎月
    hat: (p) => {
      [-1, 1].forEach((s) => p.at(s * 36, -112, s * 0.42, 1, () => { cut(p, 'M-18 12C-30-34-18-62 0-62C18-62 30-34 18 12Z', '#fffdf8', 8); p.fill(ellipse(0, -24, 16, 50), '#ffb8c8'); }));
      cap(p, 'M-93-46C-102-108-52-132 0-132C52-132 102-108 93-46Q0-72-93-46Z', '#fffdf8', () => p.fill(ellipse(76, -76, 76, 90), '#dcd8ea', 0.6));
      cut(p, 'M10-118A24 24 0 1 0 20-82A20 20 0 0 1 10-118Z', '#ffd84a', 6);
      brim(p, '#ffc94a', () => [-66, -34, 0, 34, 66].forEach((x) => p.fill(ellipse(x, -62 - (1 - (x / 80) ** 2) * 10, 12, 12), '#fff4c0')));
    },
    emblem: (p) => {
      ball(p, 0, 0, 42, 36, '#ffffff', 6);
      p.fill(ellipse(0, 5, 32, 18), '#ffe4ec');
      p.fill(path('M-8-10A8 8 0 1 0 3-2A7 7 0 0 1-8-10Z'), '#ffcf4a');
    },
    pet: buddy({
      limb: ['#b8794a', '#f0c090'],
      body: (p) => {
        cut(p, 'M-34-46Q-28-24-20-20L-26-4H32L26-20Q34-24 40-46Z', '#d8995c', 6);
        ball(p, 3, -48, 76, 22, '#f0c090', 6);
        fluff(p, [[-10, -54, 22, '#ffffff'], [14, -54, 22, '#ffffff'], [2, -60, 22, '#ffffff']]);
      },
      face: [5, -28, 0.78],
      hold: (p) => { stem(p, 'M4 6L22-34', 5, '#c98a50'); p.at(24, -38, 0.42, 1, () => box(p, -14, -7, 28, 14, 5, '#e8b070', 5)); },
    }),
    ride: (p) => {
      cut(p, 'M-92-14C-62 34 62 34 92-14C96 40 50 68 0 68C-50 68-96 40-92-14Z', '#ffe27a', 9);
      spots(p, [[-44, 38], [10, 50], [52, 32]], 18, 11, '#f4c84a');
      p.shine(-66, 20, 22, 8, 0.8);
    },
  },
  volcano: {
    body: '#6b3a3a', scarf: '#ff9a2e',
    // 冒著熔岩的火山
    hat: (p) => {
      fluff(p, [[-20, -154, 24, '#d8d4e4'], [8, -160, 26, '#ece8f4'], [34, -152, 20, '#d8d4e4']]);
      cap(p, 'M-98-46L-46-136Q0-150 46-136L98-46Q0-72-98-46Z', '#7a4a4a', () => {
        p.fill(path('M20-150L110-40H60Z'), '#5a3238', 0.6);
        p.fill(path('M-60-150H60L42-104Q34-92 28-106L18-74Q8-58 2-78L-8-104L-20-86Q-32-76-34-96Z'), '#ff6a2e');
        p.fill(path('M-50-150H50L34-116Q14-126 6-104Q-4-122-28-112Z'), '#ffd04a');
      });
      ball(p, 0, -139, 82, 18, '#ffb02e', 7);
      brim(p, '#4a2a34');
    },
    emblem: (p) => {
      cut(p, 'M-20 4L-10-16L8-20L22-4L16 16L-8 20Z', '#5a3238', 6);
      stroke(p, 'M-12-10L0-2L-4 14M0-2L14-8M0-2L10 10', 4.5, '#ff7a2e');
      p.fill(ellipse(0, -2, 9, 8), '#ffe06a');
    },
    pet: buddy({
      limb: ['#c93a1e', '#ffb06a'],
      body: (p, _s, lift) => {
        blob(p, '#ff6a2e', () => { p.fill(ellipse(8, -24, 54, 44), '#ffa84a'); p.fill(path('M-34-60H40V-50Q28-38 20-50Q10-62 2-48Q-8-36-18-50Q-26-58-34-48Z'), '#7a4a4a'); });
        ball(p, -16, -70 - lift * 3, 9, 9, '#ffd04a', 4);
        ball(p, 22, -72 + lift * 3, 11, 11, '#ff8a3a', 4);
      },
      face: [8, -28, 0.84],
    }),
  },
  diamond: {
    body: '#4a9ccc', scarf: '#f4faff',
    // 切割鑽石皇冠
    hat: (p) => {
      [-1, 1].forEach((s) => { cut(p, `M${s * 44}-104L${s * 66}-142L${s * 94}-124L${s * 86}-78Z`, '#8fd8ff', 8); p.fill(path(`M${s * 50}-104L${s * 67}-136L${s * 70}-90Z`), '#d8f4ff'); });
      cap(p, 'M-93-46C-98-96-50-112 0-112C50-112 98-96 93-46Q0-72-93-46Z', '#dcecfa', () => p.fill(ellipse(70, -76, 76, 80), '#a8c4e0', 0.6));
      cut(p, 'M-40-134L-22-160H22L40-134L0-82Z', '#6fd4ff', 9);
      p.fill(path('M-22-157L-12-134H12L22-157Z'), '#ecfbff');
      stroke(p, 'M-37-134H37M-12-134L0-88L12-134M-22-157L-12-134L0-157L12-134L22-157', 3.5, '#ffffff');
      brim(p, '#ffffff', () => [-70, -36, 36, 70].forEach((x) => p.fill(path(`M${x}-${76 - Math.abs(x) * 0.12}l9 10l-9 10l-9-10Z`), '#6fd4ff')));
      p.shape(star(72, -152, 4, 14, 4), '#ffffff', 4);
    },
    emblem: (p) => {
      cut(p, 'M-13-18H13L24-4L0 22L-24-4Z', '#8fe0ff', 6);
      p.fill(path('M-13-18L-7-4H7L13-18Z'), '#ffffff');
      p.fill(path('M7-4H24L0 22Z'), '#5fb8f0');
      stroke(p, 'M-22-4H22', 2.5, '#ffffff');
    },
    pet: buddy({
      limb: ['#4aa4dc', '#c4f0ff'],
      body: (p) => {
        cut(p, 'M-20-72H26L46-48L3-2L-40-48Z', '#7fd8ff', 6);
        p.fill(path('M-18-69L-10-48H16L24-69Z'), '#e4f8ff');
        p.fill(path('M16-48H42L6-6Z'), '#5fbcf0');
        stroke(p, 'M-37-48H43', 3, '#ffffff');
      },
      face: [5, -40, 0.8],
    }),
  },
  ninetail: {
    body: '#e2762e', scarf: '#fff4e4',
    // 狐狸耳與散開的尾巴
    hat: (p) => {
      [-1.05, -0.7, -0.35, 0, 0.35, 0.7, 1.05].forEach((r) => p.at(0, -52, r, 1, () => { cut(p, 'M-13-40C-26-78-14-98 0-112C14-98 26-78 13-40Z', '#ff9a4a', 7); p.fill(path('M-11-86Q-6-98 0-108Q6-98 11-86Q0-76-11-86Z'), '#fffaf0'); }));
      cap(p, 'M-93-46C-100-98-50-118 0-118C50-118 100-98 93-46Q0-72-93-46Z', '#ff8a3a');
      [-1, 1].forEach((s) => { cut(p, `M${s * 32}-100L${s * 74}-144L${s * 88}-78Z`, '#ff8a3a', 8); p.fill(path(`M${s * 48}-100L${s * 71}-126L${s * 78}-88Z`), '#5a3040'); });
      cut(p, 'M-22-70Q-30-96 0-106Q30-96 22-70Q0-80-22-70Z', '#fffaf0', 5);
      p.fill(path('M0-100C9-88 6-80 0-78C-6-80-9-88 0-100Z'), '#ff4f4a');
    },
    emblem: (p) => {
      cut(p, 'M0 22C-20 20-22 2-12-8C-10-2-6-2-5-6C-6-16 0-20 4-26C6-14 20-8 18 6C17 16 10 22 0 22Z', '#7f8cff', 6);
      p.fill(path('M1 17C-9 16-10 5-3-1C0 4 4 0 5-6C12 2 12 16 1 17Z'), '#e4e8ff');
    },
    pet: buddy({
      limb: ['#5a3040', '#ffb06a'],
      body: (p, step) => {
        p.at(-24, -20, step * 0.2 - 0.3, 1, () => { cut(p, 'M4 6C-30 8-42-16-26-38C-6-36 8-16 4 6Z', '#ff9a4a', 6); p.fill(path('M-33-20Q-34-30-26-36Q-14-34-8-26Q-22-28-33-20Z'), '#fffaf0'); });
        [-1, 1].forEach((s) => cut(p, `M${6 + s * 10}-52L${6 + s * 24}-76L${6 + s * 32}-44Z`, '#ff9a4a', 6));
        blob(p, '#ff9a4a', () => p.fill(ellipse(8, -14, 54, 34), '#fff4e4'), 64, 58);
      },
      face: [8, -30, 0.84],
    }),
  },
  icequeen: {
    body: '#6fb4e4', scarf: '#ffffff',
    // 冰柱皇冠與雪花
    hat: (p) => {
      ([[-0.78, 52], [0.78, 52], [-0.4, 74], [0.4, 74], [0, 94]] as const).forEach(([r, h]) => p.at(0, -70, r, 1, () => { cut(p, `M-17 0L-14-${h * 0.7}L0-${h}L14-${h * 0.7}L17 0Z`, '#a8e4ff', 8); p.fill(path(`M-13-2L-10-${h * 0.68}L0-${h - 6}V0Z`), '#ecfbff'); }));
      cap(p, 'M-93-46C-98-92-50-106 0-106C50-106 98-92 93-46Q0-72-93-46Z', '#5f9ce0', () => spots(p, [[-60, -76], [-34, -92], [36, -92], [60, -76]], 7, 7, '#ffffff'));
      ball(p, 0, -86, 32, 32, '#ffffff', 7);
      [0, 1, 2].forEach((i) => p.at(0, -86, (i * Math.PI) / 3, 1, () => stroke(p, 'M0-10V10', 4, '#5fb8f0')));
      brim(p, '#f4fcff');
    },
    emblem: (p) => {
      for (let i = 0; i < 6; i++) p.at(0, 0, (i * Math.PI) / 3, 1, () => cut(p, 'M0 0C-9-8-7-18 0-24C7-18 9-8 0 0Z', '#a8e4ff', 5));
      for (let i = 0; i < 6; i++) p.at(0, 0, (i * Math.PI) / 3, 1, () => p.fill(ellipse(0, -13, 5, 11), '#f4fcff'));
      ball(p, 0, 0, 11, 11, '#ffffff', 3);
    },
    pet: buddy({
      limb: ['#5fa8e0', '#d8f4ff'],
      body: (p) => {
        cut(p, 'M-30-6L-42-52L-20-40L-10-74L4-46L20-78L28-42L48-54L38-6Q4 4-30-6Z', '#a8e4ff', 6);
        p.fill(path('M-26-10L-34-42L-18-32L-9-60L3-38L18-64L25-34L40-44L34-10Q4-2-26-10Z'), '#dcf6ff');
      },
      face: [5, -24, 0.84],
    }),
  },
} satisfies Partial<Record<CastId, CastArt>>;
