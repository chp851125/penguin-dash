import { ellipse, path, rect, type Pen } from '../Pen';
import { diver, walker } from './enemies';
import { eyes, flyer, form, hanging, sky, standing, theme, wings } from './kit';

const keys = (p: Pen): void => { p.fill(rect(-84, -92, 168, 98, 8), '#7a68b8'); for (let i = 0; i < 6; i++) p.fill(rect(-76 + i * 26, -80, 23, 80, 4), '#fffaf4'); [0, 1, 3, 4].forEach((i) => p.fill(rect(-60 + i * 26, -80, 15, 46, 3), '#5a4a94')); };
const note = (c: string, k = 1) => (p: Pen): void => p.at(0, 0, 0, k, () => { p.fill(rect(-22, -118, 9, 104, 3), c); p.fill(rect(36, -132, 9, 104, 3), c); p.fill(path('M-22-118L45-136V-108L-22-90Z'), c); p.fill(ellipse(-32, -12, 40, 30, -0.3), c); p.fill(ellipse(26, -26, 40, 30, -0.3), c); });
const amp = (c: string) => (p: Pen): void => { p.fill(rect(-48, -150, 96, 156, 12), c); [[-108, 50], [-44, 74]].forEach(([y, d]) => { p.fill(ellipse(0, y, d, d), '#ffffff', 0.6); p.fill(ellipse(0, y, d * 0.55, d * 0.55), c); }); };
const harp = (p: Pen): void => { p.line(path('M-40 0V-140Q0-180 20-130Q30-104 58-120Q40-40-34 0Z'), 14, '#ffc96a'); [-22, -4, 14, 32].forEach((x, i) => p.line(path(`M${x}-${134 - i * 8}V-${12 + i * 16}`), 3, '#ffffff')); };
const mic = (p: Pen): void => { p.fill(rect(-3, -58, 6, 62), '#8f86b8'); p.fill(rect(-20, -2, 40, 7, 3), '#8f86b8'); p.fill(ellipse(0, -66, 26, 30), '#ff9fc0'); };
const drum = (p: Pen, y: number, w: number, h: number, c: string): void => { p.shape(rect(-w / 2, y - h, w, h, 9), c, 8); p.line(path(`M${-w / 2 + 4} ${y - h + 10}L${-w / 6} ${y - 8}L${w / 6} ${y - h + 10}L${w / 2 - 4} ${y - 8}`), 4, '#fff3d0'); [y - h - 4, y - 7].forEach((v) => p.shape(rect(-w / 2 - 4, v, w + 8, 11, 5), '#ffd76a', 5)); };

/** 27 音符舞台 */
export const musicArt = theme({
  sky: sky('#b89cf8', '#ffe4f2', (p) => { [[160, 0.5], [420, 0.1], [700, -0.3]].forEach(([x, r]) => p.at(x, -20, r, 1, () => p.fill(path('M-16 0L-110 520H110L16 0Z'), '#ffffff', 0.18))); }),
  clouds: ['#fff8ff', '#ecdcfa'],
  hills: ['#d0b4f5', '#b498e8'],
  far: [note('#cbb0f5'), harp], mid: [keys, note('#ff9fcc', 1.05)], near: [amp('#8f7ad8'), harp, keys], road: [mic, note('#ff86b8', 0.5)],
  ground: { top: '#fffaf6', shade: '#ffffff', base: '#8f78cc', spot: '#7d66ba', bands: ['#ffb0d0', '#5c4894'], deep: '#826ac0', edge: 'brick' },
  pit: ['#6a54a8', '#33265c'],
  platform: ['#5f4c98', '#fffaf4', '#ffb0d0'],
  looks: {
    low: [
      standing(82, 64, (p) => { drum(p, 0, 64, 52, '#ff7f9f'); p.fill(ellipse(0, -28, 44, 30), '#ff7f9f'); p.face(0, -28, 0.9, 'mad'); }),
      // 小喇叭箱
      standing(72, 68, (p) => { p.shape(rect(-29, -62, 58, 64, 10), '#7a68b8'); p.shape(ellipse(0, -30, 46, 46), '#d8ccff', 5); p.face(0, -30, 0.85, 'mad'); }),
      // 鈴鼓
      standing(76, 66, (p) => { p.shape(ellipse(0, -32, 64, 64), '#ffc24a'); p.shape(ellipse(0, -32, 46, 46), '#fff6e0', 4); [[-28, -32], [28, -32], [0, -60], [-18, -8], [18, -8]].forEach(([x, y]) => p.shape(ellipse(x, y, 12, 12), '#ffffff', 4)); p.face(0, -33, 0.75, 'mad'); }),
    ],
    tall: [
      // 吉他
      standing(76, 164, (p) => { p.shape(rect(-8, -138, 16, 80, 3), '#8f5a44', 7); p.shape(rect(-14, -156, 28, 24, 5), '#5a3f50', 6); form(p, 'M-16-78Q-34-74-24-54Q-44-40-36-14Q-24 4 0 2Q24 4 36-14Q44-40 24-54Q34-74 16-78Q0-66-16-78Z', '#ffa85c', 8); p.fill(ellipse(0, -52, 17, 17), '#8f5a44'); p.face(0, -24, 0.85, 'mad'); }),
      standing(80, 158, (p) => { drum(p, 0, 66, 46, '#6fa8f0'); drum(p, -56, 56, 40, '#ff7f9f'); drum(p, -106, 44, 32, '#8fd8b0'); p.fill(ellipse(0, -24, 44, 28), '#6fa8f0'); p.face(0, -24, 0.88, 'mad'); }),
    ],
    hang: [
      // 聚光燈
      hanging('#a898d8', 48, (p) => { p.shape(rect(-18, -48, 36, 18, 6), '#6a589c', 7); form(p, 'M-26-32H26L46 22H-46Z', '#7a68b8', 9); p.shape(ellipse(0, 26, 94, 36), '#fff2a8', 8); p.face(0, -2, 0.95, 'mad'); }),
      // 大鈴鐺
      hanging('#a898d8', 50, (p) => { p.shape(ellipse(0, 40, 22, 20), '#e09a20', 6); form(p, 'M-24-42Q0-60 24-42Q34-10 48 30H-48Q-34-10-24-42Z', '#ffc93d', 9); p.fill(rect(-42, 18, 84, 9, 3), '#ffe89a'); p.face(0, -8, 1.05, 'mad'); }),
    ],
    bob: [
      // 音符
      flyer((p) => { p.line(path('M20-24V-70Q36-66 40-50'), 13); p.line(path('M20-24V-70Q36-66 40-50'), 6, '#ff86b8'); p.shape(ellipse(0, -24, 54, 44, -0.2), '#ff86b8', 7); p.face(-1, -24, 0.8, 'mad'); }),
      // 唱片
      flyer((p) => { p.shape(ellipse(0, -30, 60, 60), '#5a4a80', 7); p.line(ellipse(0, -30, 48, 48), 2.5, '#8a78b8'); p.fill(ellipse(0, -30, 38, 38), '#ffb0d0'); p.face(0, -30, 0.7, 'mad'); }),
    ],
    drop: [standing(78, 60, (p) => { form(p, 'M-36-6Q-30-48 0-50Q30-48 36-6Q0 4-36-6Z', '#ffd76a', 8); p.shape(ellipse(0, -52, 16, 12), '#ff7f9f', 5); p.line(path('M-28-14Q0-6 28-14'), 4, '#e0a83a'); p.face(0, -28, 0.85, 'mad'); })],
    // 節拍器
    walk: [walker('#8f5a44', (p) => { p.line(path('M0-20L16-66'), 8); p.line(path('M0-20L16-66'), 3.5, '#ffd76a'); form(p, 'M-16-56H16L28 0H-28Z', '#c98a60', 7); p.fill(path('M-12-46H12L17-14H-17Z'), '#fff3dc'); p.face(-1, -27, 0.72, 'mad'); })],
    // 喇叭鳥
    fly: [diver((p) => { wings('#fff6d8')(p); form(p, 'M-10-34L-42-54V-4L-10-18Z', '#ffc93d', 7); p.shape(ellipse(6, -27, 48, 44), '#ffd76a', 7); p.line(path('M-3-49Q0-62 10-62M7-49Q12-58 20-56'), 5); p.face(7, -28, 0.72, 'mad'); })],
  },
  treats: [
    (p) => { p.line(path('M9 8V-18L18-12'), 9); p.line(path('M9 8V-18L18-12'), 4, '#a98bff'); p.shape(ellipse(-1, 9, 30, 23, -0.2), '#a98bff'); eyes(p, 9, 5, -2); },
    (p) => { p.shape(ellipse(0, 0, 38, 38), '#6a5494'); p.fill(ellipse(0, 0, 24, 24), '#ffc0d8'); eyes(p, 0, 5); },
    (p) => { form(p, 'M-9-17Q0-22 9-17Q12 0 19 10H-19Q-12 0-9-17Z', '#ffd23d'); p.shape(ellipse(0, 14, 9, 8), '#e09a20', 4); eyes(p, 1, 5); },
    (p) => { p.shape(rect(-20, -13, 40, 26, 5), '#fffaf4'); [-7, 7].forEach((x) => p.fill(rect(x - 3, -13, 6, 12), '#5a4a94')); eyes(p, 6, 6); },
    (p) => { form(p, 'M0 19Q-24 2-16-12Q-6-20 0-9Q6-20 16-12Q24 2 0 19Z', '#8fe0c0'); eyes(p, 0, 5); },
  ],
  big: (p) => { p.shape(ellipse(0, 28, 80, 15), '#fffaf4', 6); p.shape(rect(-34, -8, 68, 36, 9), '#ffc0dc', 7); for (let i = 0; i < 5; i++) p.fill(rect(-31 + i * 12.6, -5, 11, 14, 3), i % 2 ? '#5a4a94' : '#fffaf4'); p.at(0, -10, 0, 0.28, () => note('#a98bff')(p)); p.face(0, 19, 0.65); },
  motes: ['#ffffff', '#ffb0d8', '#c8b0ff'].map((c) => (p: Pen) => { p.fill(rect(3, -10, 2.6, 15, 1), c); p.fill(ellipse(0, 5, 10, 8, -0.3), c); }),
});
