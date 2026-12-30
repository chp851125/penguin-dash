import type { CastId } from '../../core/roster';
import { C, ellipse, rect } from '../Pen';
import { ball, blob, box, brim, buddy, cap, cut, DOME, leaf, spots, stem, stroke } from '../petKit';
import type { CastArt } from './index';

export const N3_ART = {
  kiwi: {
    body: '#8a6a48', scarf: '#a8e05a',
    // 切開的奇異果
    hat: (p) => {
      cap(p, DOME, '#9a7448', () => { for (let i = -5; i <= 5; i++) stroke(p, `M${i * 17}-${128 - Math.abs(i) * 9}l${i * 1.5}-9M${i * 18}-${100 - Math.abs(i) * 5}l${i * 1.5}-9`, 4, '#74542f'); });
      ball(p, 0, -100, 96, 74, '#b8e86a', 7);
      ball(p, 0, -100, 34, 25, '#f6ffd0', 1);
      for (let i = 0; i < 10; i++) { const t = (i / 10) * Math.PI * 2; p.at(Math.cos(t) * 28, -100 + Math.sin(t) * 21, t, 1, () => p.fill(ellipse(0, 0, 9, 5), C.ink)); }
      p.at(26, -140, 0, 1.1, () => leaf(p));
    },
    emblem: (p) => {
      ball(p, 0, 0, 42, 40, '#9a7448', 6);
      p.fill(ellipse(0, 0, 34, 32), '#b8e86a');
      p.fill(ellipse(0, 0, 13, 12), '#f6ffd0');
      for (let i = 0; i < 8; i++) { const t = (i / 8) * Math.PI * 2; p.fill(ellipse(Math.cos(t) * 11, Math.sin(t) * 10, 4, 4), C.ink); }
    },
    pet: buddy({
      limb: ['#8a6438', '#d8f0a0'],
      body: (p) => {
        blob(p, '#a87e50', undefined, 68, 62);
        p.fill(ellipse(4, -33, 56, 50), '#b8e86a');
        for (let i = 0; i < 12; i++) { const t = (i / 12) * Math.PI * 2; p.fill(ellipse(4 + Math.cos(t) * 23, -33 + Math.sin(t) * 20, 4, 5), C.ink); }
        p.fill(ellipse(5, -32, 38, 30), '#e6fab4');
      },
      face: [5, -32, 0.72],
    }),
  },
  mango: {
    body: '#e8a03a', scarf: '#6fd08a',
    hat: (p) => {
      cap(p, 'M-92-48C-108-104-66-138-10-146C50-154 104-118 92-48Z', '#ffc23a', () => { p.fill(ellipse(76, -80, 100, 100), '#ff8a4a', 0.6); p.fill(ellipse(-50, -120, 60, 30, -0.4), '#ffe07a'); });
      stem(p, 'M-6-144Q-4-158 6-164', 6, '#8a5a34');
      p.at(4, -152, -0.1, 1.5, () => leaf(p));
      p.at(-12, -150, Math.PI + 0.5, 1.1, () => leaf(p, '#8fe07a'));
      brim(p, '#ffe08a');
    },
    emblem: (p) => {
      cut(p, 'M-22 6C-22-14 22-14 22 6C16 22-16 22-22 6Z', '#ff9f3a', 6);
      ([[-10, -4], [0, -7], [10, -4], [-6, 5], [6, 5]] as const).forEach(([x, y]) => box(p, x - 5, y - 6, 10, 10, 2, '#ffd24a', 3));
    },
    pet: buddy({
      limb: ['#d8742a', '#ffe0a0'],
      body: (p) => { cut(p, 'M-28-24C-34-56-10-74 14-70C40-66 44-34 30-14C16 2-22 2-28-24Z', '#ffb83a', 6); p.fill(ellipse(26, -44, 24, 34, 0.3), '#ff8a4a', 0.5); p.shine(-12, -56, 13, 7); },
      top: { y: -70, draw: (p) => leaf(p) },
      face: [6, -32, 0.84],
    }),
  },
  onion: {
    body: '#a878a8', scarf: '#d8f0a0',
    hat: (p) => {
      stem(p, 'M-10-140Q-16-158-26-166M0-140V-170M10-140Q16-158 26-164', 6, '#8fd06a');
      cap(p, 'M-92-48C-108-108-40-118-14-146Q0-154 14-146C40-118 108-108 92-48Z', '#d890c8', () => [-64, -34, 0, 34, 64].forEach((x) => stroke(p, `M0-150Q${x * 1.3}-110 ${x}-40`, 5, '#b464a4')));
      p.shine(-46, -98, 18, 10);
      brim(p, '#f8e0f4');
    },
    emblem: (p) => {
      ball(p, 0, 0, 42, 40, '#d890c8', 6);
      p.fill(ellipse(0, 0, 32, 30), '#fff0fa');
      p.line(ellipse(0, 0, 22, 20), 3, '#d890c8');
      p.line(ellipse(0, 0, 10, 9), 3, '#d890c8');
    },
    pet: buddy({
      limb: ['#a8609a', '#f8d8f0'],
      body: (p) => { cut(p, 'M3-82C8-66 38-58 36-28C34 0-30 0-31-28C-32-58-2-66 3-82Z', '#fff4e4', 6); stroke(p, 'M3-74Q-22-52-18-14M3-74Q28-52 24-14', 3.5, '#e4d0b0'); p.fill(ellipse(28, -16, 6, 9), '#7fd0ff'); },
      top: { y: -78, draw: (p) => stem(p, 'M-2 0L-8-12M2 0L8-12', 4, '#8fd06a') },
      face: [5, -28, 0.82],
    }),
  },
  pomegranate: {
    body: '#b84858', scarf: '#ffd0d8',
    hat: (p) => {
      cut(p, 'M-20-136L-30-168L-10-156L0-172L10-156L30-168L20-136Z', '#e85a5a', 8);
      cap(p, DOME, '#e8505a', () => p.fill(ellipse(74, -84, 70, 100), '#b83048', 0.5));
      cut(p, 'M-52-90Q0-134 52-90Q0-56-52-90Z', '#fff0c8', 6);
      spots(p, [[-28, -92], [-12, -100], [4, -102], [20, -98], [34, -90], [-18, -84], [0, -86], [16, -82]], 14, 13, '#ff3a6a');
      spots(p, [[-30, -95], [-14, -103], [2, -105], [18, -101]], 4, 4, C.white);
    },
    emblem: (p) => { cut(p, 'M0-22C12-8 18 0 16 10C12 24-12 24-16 10C-18 0-12-8 0-22Z', '#ff4a72', 6); p.fill(ellipse(2, 9, 12, 14), '#ffa4b8'); p.shine(-7, 1, 5, 10, 0.3); },
    pet: buddy({
      limb: ['#a82c44', '#ffc4cc'],
      body: (p) => { blob(p, '#f0606a'); cut(p, 'M-20-16Q4-30 28-16Q4 2-20-16Z', '#fff0c8', 4); spots(p, [[-6, -16], [4, -18], [14, -16], [4, -10]], 8, 7, '#ff3a6a'); },
      top: { y: -62, draw: (p) => cut(p, 'M-9 2L-14-14L-4-8L0-17L4-8L14-14L9 2Z', '#e85a5a', 5) },
      face: [5, -40, 0.8],
    }),
  },
  xiaolong: {
    body: '#d8b088', scarf: '#ff8a5a',
    // 竹蒸籠上坐著一顆小籠包
    hat: (p) => {
      cut(p, 'M-50-104C-54-134-22-140-8-156Q0-164 8-156C22-140 54-134 50-104Z', '#fff8ec', 8);
      stroke(p, 'M-4-152Q-26-134-30-110M0-154V-110M4-152Q26-134 30-110', 4, '#e4d0b4');
      cap(p, 'M-94-46V-94Q-94-110-78-110H78Q94-110 94-94V-46Q0-72-94-46Z', '#e8b468', () => { for (let i = -5; i <= 5; i++) stroke(p, `M${i * 18}-112V-40`, 4, '#c48a3e'); stroke(p, 'M-100-96H100M-100-68Q0-92 100-68', 7, '#a86c2c'); });
    },
    emblem: (p) => { cut(p, 'M-22 14C-24-6-8-8 0-22C8-8 24-6 22 14Q0 24-22 14Z', '#fff8ec', 6); stroke(p, 'M0-14V6M-5-8Q-14 0-14 10M5-8Q14 0 14 10', 3, '#dcc4a0'); },
    pet: buddy({
      limb: ['#b8762e', '#ffe4b0'],
      body: (p) => { box(p, -32, -54, 70, 50, 10, '#e8b468', 6); stroke(p, 'M-30-44H36M-30-12H36', 5, '#b87a34'); },
      top: { y: -54, draw: (p) => { cut(p, 'M-34 4Q-30-16 0-18Q30-16 34 4Z', '#f4cc88', 6); ball(p, 0, -19, 12, 9, '#a86c2c', 4); } },
      face: [5, -30, 0.84],
    }),
  },
  pancake: {
    body: '#c88a4a', scarf: '#ffe27a',
    hat: (p) => {
      ([[-60, 184], [-84, 172], [-108, 156], [-130, 136]] as const).forEach(([y, w]) => { box(p, -w / 2, y - 15, w, 28, 14, '#ffdc94', 8); p.fill(rect(-w / 2 + 4, y - 12, w - 8, 10, 5), '#d8924a'); });
      cut(p, 'M-54-138Q0-160 54-138Q62-120 50-106Q40-122 32-112V-86Q22-74 14-88V-116Q0-124-12-114V-100Q-24-90-32-104Q-40-122-54-138Z', '#b8602a', 6);
      box(p, -16, -164, 34, 22, 5, '#fff0a0', 6);
    },
    emblem: (p) => { ([10, 0, -10] as const).forEach((y) => box(p, -21, y - 5, 42, 12, 6, '#f0b464', 5)); cut(p, 'M-16-14Q0-22 16-14Q18-4 10 2Q4-8-4-4Q-14 2-16-14Z', '#b8602a', 3); box(p, -5, -20, 10, 8, 2, '#fff0a0', 3); },
    pet: buddy({
      limb: ['#8a4420', '#ffd49c'],
      body: (p) => { box(p, -10, -82, 26, 22, 5, '#fff0d0', 5); cut(p, 'M-12-64H18C40-52 40-10 28-4H-22C-34-10-34-52-12-64Z', '#c8702e', 6); p.fill(ellipse(4, -30, 48, 36), '#ffe4b4'); stroke(p, 'M34-52Q54-40 36-22', 9); stroke(p, 'M34-52Q54-40 36-22', 4, '#c8702e'); },
      face: [5, -30, 0.8],
    }),
  },
} satisfies Partial<Record<CastId, CastArt>>;
