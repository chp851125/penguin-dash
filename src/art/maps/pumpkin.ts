import { ellipse, path, rect, type Pen } from '../Pen';
import { diver, walker } from './enemies';
import { eyes, floater, flyer, form, hanging, sky, stars, standing, theme } from './kit';

const gourd = (p: Pen, x: number, y: number, w: number, c = '#f09040'): void => { p.fill(rect(x - 4, y - w * 0.92, 9, w * 0.22, 3), '#7f9a4f'); [-0.28, 0.28, 0].forEach((k) => p.fill(ellipse(x + w * k, y - w * 0.38, w * (k ? 0.54 : 0.5), w * 0.76), k ? c : '#ffab58')); };
const lodge = (p: Pen): void => { p.fill(path('M-50 6L-44-104L-10-112L-6-150H40L46 6Z'), '#6a5890'); p.fill(path('M-60-100L-30-160L0-104Z'), '#4a3c70'); p.fill(path('M-16-146L18-214L54-146Z'), '#4a3c70'); [[-24, -74], [18, -118], [20, -60]].forEach(([x, y]) => p.fill(rect(x - 10, y, 20, 26, 7), '#ffd45a')); p.fill(path('M-14 6V-20Q0-40 14-20V6Z'), '#3a2f5c'); };
const dead = (p: Pen): void => { p.line(path('M0 6Q-10-50 2-90'), 20, '#4f4278'); p.line(path('M0-70Q-20-110-56-118M2-86Q30-110 34-150M-34-114Q-40-130-34-146M30-124Q50-126 60-142'), 9, '#4f4278'); };
const patch = (p: Pen): void => { gourd(p, -36, 4, 64); gourd(p, 34, 4, 78); gourd(p, 0, 4, 48, '#e8803a'); };
const post = (p: Pen): void => { p.fill(rect(-4, -76, 8, 80, 3), '#4a3c70'); p.fill(ellipse(0, -80, 58, 54), '#ffb84a', 0.35); p.fill(rect(-13, -94, 26, 28, 8), '#ffd45a'); };
const pump = (p: Pen, y: number, k: number, mood: 'mad' | 'dizzy' = 'mad'): void => p.at(0, y, 0, k, () => { p.shape(rect(-5, -62, 11, 15, 4), '#8fae5a', 5); p.shape(ellipse(-17, -26, 34, 48), '#f08a36', 7); p.shape(ellipse(17, -26, 34, 48), '#f08a36', 7); p.shape(ellipse(0, -26, 38, 54), '#ff9f4a', 6); p.face(0, -26, 0.95, mood); });
const spook = 'M-26 2V-32Q-24-60 0-60Q24-60 26-32V2L14-7L5 3L-5-6L-14 3Z';

/** 25 南瓜夜路 */
export const pumpkinArt = theme({
  sky: sky('#2b2456', '#d9805a', (p) => { stars(p, 40); p.fill(ellipse(720, 120, 120, 120), '#ffe9a8'); [[700, 100, 22], [744, 136, 16]].forEach(([x, y, d]) => p.fill(ellipse(x, y, d, d), '#f5d488')); }),
  clouds: ['#6f5c94', '#5a4a80'],
  hills: ['#7a5488', '#5c4478'],
  far: [lodge, dead], mid: [dead, lodge], near: [patch, dead], road: [post, (p) => gourd(p, 0, 4, 52)],
  ground: { top: '#8f74b0', shade: '#b89cd4', base: '#5f4a70', spot: '#4e3b5e', bands: ['#ffa850', '#402f50'], deep: '#544062', edge: 'tuft' },
  pit: ['#4a3560', '#1f1630'],
  platform: ['#7a5c88', '#ffbf6a', '#4f3a60'],
  looks: {
    low: [
      standing(80, 68, (p) => pump(p, 0, 1)),
      // 大鍋
      standing(82, 66, (p) => { [[-16, -54, 18], [4, -60, 22], [20, -52, 14]].forEach(([x, y, d]) => p.shape(ellipse(x, y, d, d), '#a8e86a', 5)); form(p, 'M-32-44H32Q42-4 16 0H-16Q-42-4-32-44Z', '#5c5484', 8); p.shape(rect(-38, -52, 76, 13, 6), '#7a72a4', 6); p.face(0, -22, 0.9, 'mad'); }),
      // 小墓碑餅乾
      standing(72, 70, (p) => { form(p, 'M-28 0V-38Q-28-64 0-64Q28-64 28-38V0Z', '#b8b0d0', 8); p.line(path('M-12-52H12M-20-6L-12-14'), 4, '#8a80a8'); p.face(0, -28, 0.95, 'mad'); }),
    ],
    tall: [
      standing(76, 160, (p) => { pump(p, 0, 1); pump(p, -52, 0.86, 'dizzy'); pump(p, -100, 0.7); }),
      // 枯樹怪
      standing(84, 156, (p) => { p.line(path('M-14-90Q-40-104-38-130M14-94Q38-108 40-138'), 15); p.line(path('M-14-90Q-40-104-38-130M14-94Q38-108 40-138'), 7, '#7f6490'); form(p, 'M-32 0Q-16-34-22-104Q-10-128 0-118Q12-130 22-104Q16-34 32 0Q0 7-32 0Z', '#7f6490', 8); p.face(0, -58, 1.05, 'mad'); }),
    ],
    hang: [
      // 蜘蛛
      hanging('#d8cce8', 46, (p) => { [-1, 1].forEach((s) => { const d = `M${s * 26}-10Q${s * 58}-44 ${s * 62}-6M${s * 30} 6Q${s * 66}-6 ${s * 60} 34M${s * 24} 20Q${s * 48} 20 ${s * 42} 46`; p.line(path(d), 9); p.line(path(d), 4, '#8a78c0'); }); p.shape(ellipse(0, 2, 78, 72), '#8a78c0', 9); p.face(0, 4, 1.15, 'mad'); }),
      // 南瓜燈籠
      hanging('#d8cce8', 46, (p) => { p.at(0, 46, 0, 1.45, () => { p.shape(ellipse(-17, -26, 34, 48), '#f08a36', 6); p.shape(ellipse(17, -26, 34, 48), '#f08a36', 6); p.shape(ellipse(0, -26, 38, 52), '#ffc14a', 5); p.face(0, -26, 0.9, 'mad'); }); }),
    ],
    bob: [
      flyer((p) => { form(p, spook, '#f4f0ff', 7); p.face(0, -34, 0.85, 'mad'); }),
      // 飄浮蠟燭
      floater('#ffcf8a', (p) => { form(p, 'M0-78Q14-62 0-50Q-14-62 0-78Z', '#ff9f3c', 5); }),
    ],
    // 巫婆帽
    drop: [standing(84, 76, (p) => { form(p, 'M-24-12Q-14-50 12-70Q18-74 20-64Q16-58 24-12Z', '#7a5cb8', 8); p.shape(ellipse(0, -8, 76, 20), '#7a5cb8', 7); p.fill(path('M-22-22Q0-14 23-22L24-12Q0-4-24-12Z'), '#ff9f3c'); p.face(0, -36, 0.7, 'mad'); })],
    // 黑貓
    walk: [walker('#4a4270', (p) => { p.line(path('M22-14Q46-16 42-46'), 13); p.line(path('M22-14Q46-16 42-46'), 6, '#6a609a'); form(p, 'M-25-38L-24-62L-8-50H8L24-62L25-38Q32 0 0 0Q-32 0-25-38Z', '#6a609a', 7); p.fill(ellipse(-3, -24, 42, 28), '#b8acdc'); p.face(-3, -26, 0.82, 'mad'); })],
    // 騎掃帚的小鬼
    fly: [diver((p) => { p.line(path('M-46-6L30-12'), 11); p.line(path('M-46-6L30-12'), 5, '#c98a55'); form(p, 'M26-22L52-24L54 2L28-4Z', '#ffc95a', 5); p.at(-4, -6, 0, 0.88, () => form(p, spook, '#e4dcff', 7)); p.face(-6, -36, 0.74, 'mad'); })],
  },
  treats: [
    (p) => { p.at(0, 16, 0, 0.6, () => { p.shape(ellipse(-15, -24, 32, 44), '#f08a36'); p.shape(ellipse(15, -24, 32, 44), '#f08a36'); p.fill(ellipse(0, -24, 34, 46), '#ffab58'); }); eyes(p, 2, 5); },
    (p) => { form(p, 'M0-20Q14-2 19 14Q0 22-19 14Q-14-2 0-20Z', '#ffd45a'); p.fill(path('M-14 3Q0 9 14 3L18 13Q0 20-18 13Z'), '#ff9f3c'); p.fill(path('M0-18Q6-10 8-6Q0-3-8-6Q-6-10 0-18Z'), '#ffffff'); eyes(p, 2, 4); },
    (p) => { p.at(0, 14, 0, 0.6, () => form(p, spook, '#ffffff', 8)); eyes(p, -6, 5); },
    (p) => { form(p, 'M-24-8L-12 0L-24 9ZM24-8L12 0L24 9Z', '#c8a8ff', 4); p.shape(ellipse(0, 0, 28, 26), '#a88af0'); eyes(p, 0, 5); },
    (p) => { p.line(path('M0 4V24'), 6, '#fff3dc'); p.shape(ellipse(0, -5, 34, 32), '#c0392b'); p.fill(ellipse(-6, -13, 11, 6), '#ffffff', 0.7); eyes(p, -3, 5); },
  ],
  big: (p) => { p.line(path('M-28-6Q-26-40 0-40Q26-40 28-6'), 11); p.line(path('M-28-6Q-26-40 0-40Q26-40 28-6'), 5, '#8fae5a'); [[-16, -12, '#ffd45a'], [2, -18, '#c8a8ff'], [18, -12, '#8fe0c0']].forEach(([x, y, c]) => p.shape(ellipse(Number(x), Number(y), 22, 20), String(c), 5)); form(p, 'M-36-6H36Q38 32 0 32Q-38 32-36-6Z', '#ff9540', 7); p.face(0, 13, 0.95); },
  motes: [(p) => p.fill(ellipse(0, 0, 7, 7), '#ffcf6a', 0.9), (p) => p.fill(path('M-12-2Q-6-9 0-2Q6-9 12-2Q6-3 0 5Q-6-3-12-2Z'), '#8a72b8'), (p) => p.fill(ellipse(0, 0, 13, 7, 0.6), '#e8894a')],
});
