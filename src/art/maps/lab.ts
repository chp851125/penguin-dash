import { ellipse, path, rect, type Pen } from '../Pen';
import { diver, walker } from './enemies';
import { dots, eyes, floater, flyer, form, hanging, sky, standing, theme } from './kit';

const flask = (c: string) => (p: Pen): void => { const b = path('M-14-150V-96Q-66-40-60-10Q-56 6-36 6H36Q56 6 60-10Q66-40 14-96V-150Z'); p.fill(b, '#ffffff', 0.75); p.clip(b, () => p.fill(rect(-80, -58, 160, 80), c)); p.fill(rect(-20, -158, 40, 13, 5), '#d8eef0'); [[-20, -30, 16], [18, -18, 12], [6, -46, 10]].forEach(([x, y, d]) => p.fill(ellipse(x, y, d, d), '#ffffff', 0.7)); p.face(0, -24, 1); };
const tank = (c: string) => (p: Pen): void => { p.fill(rect(-44, -150, 88, 156, 40), '#e4f6f6'); p.fill(rect(-34, -96, 68, 92, 30), c); [-150, -20].forEach((y) => p.fill(rect(-50, y, 100, 16, 6), '#9fb8cc')); [[-10, -40, 14], [12, -66, 18]].forEach(([x, y, d]) => p.fill(ellipse(x, y, d, d), '#ffffff', 0.7)); };
const panelArt = (p: Pen): void => { p.fill(rect(-62, -104, 124, 110, 10), '#c4d6e8'); p.fill(rect(-50, -92, 68, 46, 6), '#5f7fb0'); p.line(path('M-44-70H-32L-24-84L-14-58L-6-70H12'), 4, '#8ff0c0'); [['#ff8f9f', -80], ['#ffd76a', -58]].forEach(([c, y]) => p.fill(ellipse(38, Number(y), 17, 17), String(c))); [-46, -22, 2, 26].forEach((x) => p.fill(rect(x, -32, 16, 24, 4), '#eaf2fa')); };
const rack = (p: Pen): void => { p.fill(rect(-40, -40, 80, 44, 5), '#e8c8a0'); [[-24, '#ff9fb8'], [0, '#8fe0c0'], [24, '#a8b8ff']].forEach(([x, c]) => { p.fill(rect(Number(x) - 8, -72, 16, 58, 8), '#ffffff'); p.fill(rect(Number(x) - 8, -48, 16, 34, 8), String(c)); }); };
const beaker = (p: Pen, c: string): void => { const b = path('M-26-58H26V-4Q26 2 20 2H-20Q-26 2-26-4Z'); p.shape(b, '#eafafa'); p.clip(b, () => p.fill(rect(-40, -42, 80, 60), c)); p.line(path('M14-32H24M14-20H24'), 3.5, '#ffffff'); p.shape(rect(-31, -64, 62, 10, 5), '#ffffff', 5); };

/** 26 泡泡實驗室 */
export const labArt = theme({
  sky: sky('#a8ece0', '#f2fffb', (p) => dots(p, '#ffffff', 0.55, 1, 24)),
  clouds: ['#ffffff', '#dff7f2'],
  hills: ['#b8e8e4', '#96d4d4'],
  far: [flask('#b0ecc8'), tank('#c4c8ff')], mid: [panelArt, tank('#ffc0d4')], near: [flask('#ffb0c8'), panelArt, flask('#a8b8ff')], road: [rack, (p) => p.at(0, 0, 0, 0.55, () => flask('#8fe0c0')(p))],
  ground: { top: '#e4f4fa', shade: '#ffffff', base: '#8fb0c8', spot: '#7f9fb8', bands: ['#8ff0c0', '#5f80a0'], deep: '#84a4bc', edge: 'brick' },
  pit: ['#6fc8a8', '#2f7a78'],
  platform: ['#8fa8d0', '#d8f8ec', '#6078a8'],
  looks: {
    low: [
      standing(74, 70, (p) => { beaker(p, '#8fe8a8'); p.face(0, -22, 0.85, 'mad'); }),
      // 溢出的燒瓶
      standing(80, 72, (p) => { const b = path('M-9-64V-46Q-38-26-34-10Q-32 2-20 2H20Q32 2 34-10Q38-26 9-46V-64Z'); p.shape(b, '#eafafa'); p.clip(b, () => p.fill(rect(-50, -34, 100, 50), '#ff9fc0')); p.shape(rect(-14, -70, 28, 9, 4), '#ffffff', 5); p.face(0, -18, 0.85, 'mad'); }),
      // 顯微鏡
      standing(80, 74, (p) => { p.shape(rect(-32, -12, 64, 14, 6), '#7f90c8', 7); p.line(path('M18-12Q38-40 6-52'), 17); p.line(path('M18-12Q38-40 6-52'), 8, '#7f90c8'); p.at(-8, -40, -0.35, 1, () => { p.shape(rect(-17, -26, 34, 50, 9), '#eef4ff', 7); p.shape(rect(-10, -36, 20, 12, 4), '#7f90c8', 5); }); p.face(-9, -38, 0.68, 'mad'); }),
    ],
    tall: [
      // 試管
      standing(64, 156, (p) => { const b = path('M-24-138H24V-20Q22 2 0 2Q-22 2-24-20Z'); p.shape(b, '#eafafa'); p.clip(b, () => p.fill(rect(-40, -98, 80, 110), '#a8a0ff')); [[-8, -80, 12], [10, -60, 9]].forEach(([x, y, d]) => p.fill(ellipse(x, y, d, d), '#ffffff', 0.7)); p.shape(rect(-31, -146, 62, 12, 6), '#ffffff', 6); p.face(0, -30, 0.9, 'mad'); }),
      // 機械手臂
      standing(80, 158, (p) => { p.shape(rect(-28, -26, 56, 28, 8), '#7f90c8', 7); for (const [w, c] of [[24, '#2c2f63'], [13, '#ffc24a']] as const) p.line(path('M0-24L-14-78L6-116'), w, c); p.shape(ellipse(-14, -78, 26, 26), '#eef4ff', 6); form(p, 'M-24-122Q-28-154-8-152V-134H18V-152Q38-154 34-122Q4-104-24-122Z', '#ff8f8f', 7); p.face(5, -122, 0.7, 'mad'); }),
    ],
    hang: [
      // 滴液管
      hanging('#9fb8cc', 52, (p) => { form(p, 'M-24-46H24V-6Q24 8 10 16V30H-10V16Q-24 8-24-6Z', '#eafafa', 9); p.fill(path('M-18-20H18V-6Q18 4 6 12V24H-6V12Q-18 4-18-6Z'), '#8fe8a8'); form(p, 'M0 32Q12 44 0 52Q-12 44 0 32Z', '#8fe8a8', 5); p.shape(rect(-32, -54, 64, 14, 6), '#ff8f9f', 6); p.face(0, -20, 0.95, 'mad'); }),
      // 警示燈
      hanging('#9fb8cc', 46, (p) => { p.shape(rect(-38, -44, 76, 20, 7), '#7f90c8', 8); form(p, 'M-34-26H34V6Q32 46 0 46Q-32 46-34 6Z', '#ff6f7f', 9); p.shine(-16, -4, 12, 22, 0.1); p.face(0, 8, 1.1, 'mad'); }),
    ],
    bob: [
      flyer((p) => { p.shape(ellipse(0, -28, 58, 58), '#c8f0ff', 6); p.shine(-13, -44, 16, 9); p.fill(ellipse(14, -12, 8, 6), '#ffffff', 0.7); p.face(0, -28, 0.85, 'mad'); }),
      // 原子
      floater('#ffb84a', (p) => [0, 1.05, 2.1].forEach((r) => { p.line(ellipse(0, -26, 92, 30, r), 8); p.line(ellipse(0, -26, 92, 30, r), 3.5, '#8fa0f0'); })),
    ],
    drop: [standing(72, 74, (p) => { p.shape(rect(-8, -68, 16, 22, 4), '#ffffff', 6); p.shape(ellipse(0, -26, 58, 54), '#eafafa'); p.clip(ellipse(0, -26, 58, 54), () => p.fill(rect(-40, -32, 80, 50), '#ffc24a')); p.face(0, -20, 0.85, 'mad'); })],
    // 走路燒杯
    walk: [walker('#5fb890', (p) => { p.at(0, 0, 0, 0.92, () => beaker(p, '#a8a0ff')); p.face(-2, -23, 0.78, 'mad'); })],
    // 無人機
    fly: [diver((p) => { [-1, 1].forEach((s) => { p.line(path(`M${s * 16}-36L${s * 34}-50`), 7); p.shape(ellipse(s * 35, -53, 40, 9), '#d8eef8', 5); }); p.shape(rect(-27, -46, 54, 42, 16), '#8fa8e8', 7); p.fill(rect(-20, -38, 40, 26, 10), '#eaf4ff'); p.face(0, -26, 0.72, 'mad'); })],
  },
  treats: [
    (p) => { p.shape(rect(-20, -11, 40, 22, 11), '#ffffff'); p.clip(rect(-20, -11, 40, 22, 11), () => p.fill(rect(0, -14, 24, 28), '#ff8fb0')); eyes(p, 0, 7); },
    (p) => { p.shape(ellipse(0, 0, 36, 36), '#c8f0ff'); p.fill(ellipse(-7, -8, 11, 7), '#ffffff'); eyes(p, 3, 5); },
    (p) => { form(p, 'M-20 14Q-22-14 0-15Q22-14 20 14Q0 20-20 14Z', '#8fe8a8'); p.fill(ellipse(-7, -7, 11, 6), '#ffffff', 0.7); eyes(p, 4); },
    (p) => { form(p, 'M-6-20H6V-8Q20 4 18 14Q0 22-18 14Q-20 4-6-8Z', '#ffd76a'); eyes(p, 8, 5); },
    (p) => { p.shape(rect(-16, -16, 32, 32, 8), '#b8a8ff'); p.fill(rect(-11, -12, 12, 7, 3), '#ffffff', 0.7); eyes(p, 4, 5); },
  ],
  big: (p) => { const b = path('M-10-40V-20Q-42 0-38 18Q-36 32-22 32H22Q36 32 38 18Q42 0 10-20V-40Z'); p.shape(b, '#eafafa', 7); p.clip(b, () => p.fill(rect(-50, -8, 100, 50), '#ff9fc0')); p.shape(rect(-16, -46, 32, 10, 4), '#ffffff', 5); [[-14, -2, 8], [12, -6, 6]].forEach(([x, y, d]) => p.fill(ellipse(x, y, d, d), '#ffffff', 0.8)); p.face(0, 12, 0.85); },
  motes: [(p) => { p.fill(ellipse(0, 0, 15, 15), '#ffffff', 0.5); p.line(ellipse(0, 0, 15, 15), 2, '#8fd8e8'); }, (p) => p.fill(ellipse(0, 0, 8, 8), '#b8f0d4'), (p) => p.fill(ellipse(0, 0, 7, 7), '#ffc8dc')],
});
