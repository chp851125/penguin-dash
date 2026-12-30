import { ellipse, path, type Pen } from '../Pen';
import { diver, walker } from './enemies';
import { cloud, eyes, flyer, form, hanging, sky, standing, theme } from './kit';

const ZAP = 'M6-60L-22-22H-4L-12 6L24-34H4L14-60Z';
const peak = (a: string, b: string) => (p: Pen): void => { p.fill(path('M-96 6L-44-120L-20-92L10-176L44-98L60-116L100 6Z'), a); p.fill(path('M10-176L-6-126L8-136L20-120L30-132Z'), b); };
const nest = (p: Pen): void => { p.fill(path('M-40-30Q-46-86-16-92Q10-86 6-30Z'), '#ffd0a8'); p.fill(path('M-8-30Q-8-96 22-100Q52-92 46-30Z'), '#b8c4ff'); p.fill(ellipse(-20, -62, 14, 12), '#ff9f7a'); p.fill(ellipse(24, -68, 14, 12), '#8090e8'); p.fill(path('M-70-42Q0-20 70-42Q64 6 0 6Q-64 6-70-42Z'), '#8a6a70'); p.line(path('M-60-28L-20-14M-30-30L20-10M10-28L56-24'), 5, '#b08a84'); };
const bolt = (c: string) => (p: Pen): void => { p.at(0, -150, 0, 0.9, () => cloud('#8f9cc8', '#7a88b8', null)(p)); p.at(0, -52, 0, 1.4, () => p.fill(path(ZAP), c)); };
const drake = (p: Pen): void => { p.line(path('M56 0Q80-60 30-70Q-20-76-20-110'), 34, '#8f9ff0'); p.fill(ellipse(-22, -124, 62, 54), '#a4b4ff'); [-38, -6].forEach((x) => p.fill(path(`M${x - 7}-146L${x}-172L${x + 7}-146Z`), '#ffe08a')); p.face(-26, -122, 0.9); };
const rock = (p: Pen): void => p.fill(path('M-36 4L-24-34L0-48L22-30L38 4Z'), '#6a76a4');

/** 29 雷雲龍巢 */
export const stormArt = theme({
  sky: sky('#3f4c80', '#b4c0ea', (p) => { [[200, 60], [640, 40], [860, 90]].forEach(([x, y]) => p.at(x, y + 60, 0.1, 1.6, () => p.fill(path(ZAP), '#fff2a0', 0.55))); }),
  clouds: ['#7f8cbc', '#6a78a8'],
  hills: ['#7484b8', '#5f6ea4'],
  far: [peak('#7f8cc0', '#dfe6ff'), bolt('#ffe27a')], mid: [nest, peak('#6876ac', '#c8d2f8')], near: [drake, bolt('#ffd23d'), nest], road: [rock, (p) => p.at(0, -6, 0, 0.8, () => p.fill(path(ZAP), '#ffe27a'))],
  ground: { top: '#8c9ad0', shade: '#c0ccf5', base: '#55608f', spot: '#48527e', bands: ['#ffd84a', '#38416a'], deep: '#4c5684', edge: 'wave' },
  pit: ['#48548c', '#1f2750'],
  platform: ['#6a78b0', '#e4eaff', '#465084'],
  looks: {
    low: [
      // 龍蛋
      standing(70, 72, (p) => { form(p, 'M0-66Q26-56 30-22Q26 2 0 2Q-26 2-30-22Q-26-56 0-66Z', '#ffb08a', 8); [[-14, -44, 13], [15, -40, 11], [-20, -10, 9], [20, -12, 10]].forEach(([x, y, d]) => p.fill(ellipse(x, y, d, d), '#ff7f5f')); p.face(0, -25, 0.9, 'mad'); }),
      // 雷石
      standing(80, 64, (p) => { form(p, 'M-36 0L-30-34L-10-56L16-52L36-26L36 0Z', '#7484bc', 8); p.at(18, -40, 0.3, 0.45, () => form(p, ZAP, '#ffe04a', 8)); p.face(-3, -21, 0.9, 'mad'); }),
      // 荊棘
      standing(82, 62, (p) => { form(p, 'M-38 0L-32-30L-20-18L-14-54L0-30L14-58L20-20L34-34L38 0Z', '#5f9f98', 8); p.face(0, -17, 0.8, 'mad'); }),
    ],
    tall: [
      // 避雷柱
      standing(70, 162, (p) => { p.shape(path('M-4-120V-154H4V-120Z'), '#ffd84a', 6); p.shape(ellipse(0, -118, 34, 34), '#ffd84a', 7); form(p, 'M-14-102H14L26 0H-26Z', '#8a96c8', 8); [-78, -50].forEach((y) => p.line(path(`M-16 ${y}H16`), 7, '#5a669c')); p.face(0, -24, 0.9, 'mad'); }),
      // 雷雲塔
      standing(84, 152, (p) => { [[-14, -22, 48], [16, -22, 48], [0, -62, 60], [-6, -106, 50], [12, -112, 42]].forEach(([x, y, d]) => p.line(ellipse(x, y, d, d * 0.9), 9)); [[-14, -22, 48], [16, -22, 48], [0, -62, 60], [-6, -106, 50], [12, -112, 42]].forEach(([x, y, d]) => p.fill(ellipse(x, y, d, d * 0.9), '#8f9ccc')); p.face(0, -60, 1.05, 'mad'); p.face(1, -108, 0.75, 'dizzy'); }),
    ],
    hang: [
      hanging('#8a96c0', 52, (p) => { p.at(0, 16, 0, 0.95, () => form(p, 'M4 0L-14 22H0L-6 40L18 14H4L12 0Z', '#ffe04a', 7)); const c = path('M-44 14Q-54-20-24-22Q-14-50 14-42Q38-40 36-20Q58-14 46 14Q0 28-44 14Z'); p.line(c, 10); p.fill(c, '#7a88bc'); p.face(0, -6, 1.1, 'mad'); }),
      // 龍爪
      hanging('#8a96c0', 50, (p) => { [-32, 0, 32].forEach((x) => form(p, `M${x - 12} 10H${x + 12}L${x - 4} 50Z`, '#fff0c8', 6)); form(p, 'M-28-46H28Q54-10 46 18Q0 34-46 18Q-54-10-28-46Z', '#6fc0a8', 9); p.face(0, -8, 1.1, 'mad'); }),
    ],
    bob: [
      // 雷球
      flyer((p) => { [[-32, -46, -0.6], [32, -46, 0.6], [-34, -6, -2.2], [34, -6, 2.2]].forEach(([x, y, r]) => p.at(x, y, r, 0.35, () => form(p, ZAP, '#ffe04a', 9))); p.shape(ellipse(0, -26, 52, 52), '#ff8a6a', 7); p.face(0, -26, 0.85, 'mad'); }),
      // 小龍捲風
      flyer((p) => { [[0, -56, 58], [4, -40, 46], [-3, -25, 34], [2, -11, 20]].forEach(([x, y, w]) => p.shape(ellipse(x, y, w, 21), '#b8c8f5', 6)); p.face(1, -44, 0.75, 'mad'); }),
    ],
    // 雷鼓
    drop: [standing(74, 70, (p) => { p.shape(ellipse(0, -32, 64, 64), '#e8604f'); p.shape(ellipse(0, -32, 48, 48), '#fff0d0', 4); for (let i = 0; i < 8; i++) p.fill(ellipse(Math.cos(i * 0.785) * 28, -32 + Math.sin(i * 0.785) * 28, 6, 6), '#ffd84a'); p.face(0, -32, 0.85, 'mad'); })],
    // 小龍寶寶
    walk: [walker('#4f9f88', (p) => { p.line(path('M22-12Q44-8 46-28'), 14); p.line(path('M22-12Q44-8 46-28'), 7, '#7fd0b4'); [-14, 10].forEach((x) => form(p, `M${x - 6}-46L${x - 2}-64L${x + 7}-46Z`, '#ffe08a', 5)); p.shape(ellipse(0, -26, 54, 50), '#7fd0b4', 7); p.fill(ellipse(-4, -13, 34, 20), '#eafbe4'); p.face(-4, -28, 0.82, 'mad'); })],
    // 風暴鳥
    fly: [diver((p) => { [-1, 1].forEach((s) => form(p, `M${s * 12}-34L${s * 34}-66L${s * 38}-50L${s * 58}-48L${s * 46}-34L${s * 52}-20L${s * 14}-14Z`, '#5f70c8', 6)); p.shape(ellipse(0, -26, 48, 48), '#8a9cf0', 7); form(p, 'M-6-48L0-66L8-48Z', '#ffe04a', 5); form(p, 'M-15-22L-36-15L-15-8Z', '#ffc23d', 5); p.face(-3, -29, 0.76, 'mad'); })],
  },
  treats: [
    (p) => { p.at(0, 14, 0, 0.6, () => form(p, 'M8-60L-28-16H-4L-10 10L30-30H8L18-60Z', '#ffe04a', 9)); eyes(p, -1, 4); },
    (p) => { form(p, 'M0-20Q18-12 18 4Q14 19 0 19Q-14 19-18 4Q-18-12 0-20Z', '#a8e8d0'); p.fill(ellipse(-7, -5, 7, 7), '#5fc0a0'); p.fill(ellipse(8, 11, 6, 6), '#5fc0a0'); eyes(p, 3, 5); },
    (p) => { form(p, 'M0-22Q18-8 16 6Q12 20 0 20Q-12 20-16 6Q-16-2-8-10Q-4-4 0-22Z', '#ff9a4a'); p.fill(ellipse(0, 9, 18, 15), '#ffe08a'); eyes(p, 8, 5); },
    (p) => { p.shape(ellipse(0, 0, 36, 36), '#9fb0ff'); p.fill(ellipse(-7, -8, 12, 7), '#ffffff', 0.8); eyes(p, 3, 5); },
    (p) => { p.shape(ellipse(0, 3, 42, 26), '#ffffff'); p.shape(ellipse(0, -5, 26, 22), '#ffd0e0', 4); eyes(p, 5); },
  ],
  big: (p) => { form(p, 'M-40 2Q0 14 40 2Q36 34 0 34Q-36 34-40 2Z', '#a07a78', 7); [[-19, '#ffb08a', -0.2], [19, '#a8b8ff', 0.2], [0, '#a8e8c0', 0]].forEach(([x, c, r]) => p.at(Number(x), 0, Number(r), 1, () => p.shape(ellipse(0, -12, 30, 40), String(c), 5))); p.fill(path('M-37 6Q0 16 37 6Q32 31 0 31Q-32 31-37 6Z'), '#a07a78'); p.face(0, 20, 0.7); eyes(p, -14, 5); },
  motes: [(p) => p.at(0, 6, 0, 0.26, () => p.fill(path(ZAP), '#ffe98a')), (p) => p.fill(path('M0-10Q5-2 0 4Q-5-2 0-10Z'), '#c8d8ff'), (p) => p.fill(ellipse(0, 0, 6, 6), '#ffffff', 0.8)],
});
