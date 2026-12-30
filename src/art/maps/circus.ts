import { ellipse, path, rect, type Pen } from '../Pen';
import { diver, walker } from './enemies';
import { eyes, floater, flyer, form, hanging, sky, standing, theme } from './kit';

const tent = (a: string, b = '#fffaf0') => (p: Pen): void => {
  p.fill(rect(-84, -74, 168, 80), b);
  [-84, -28, 28].forEach((x) => p.fill(rect(x, -74, 28, 80), a));
  p.fill(path('M-104-70Q-20-100 0-176Q20-100 104-70Q0-50-104-70Z'), a);
  p.fill(path('M-52-64Q-12-104 0-176Q12-104 52-64Q0-54-52-64Z'), b);
  p.fill(path('M0-206L32-194L0-182Z'), '#ffd23d');
  p.fill(rect(-2, -206, 4, 34), '#b88a6a');
  p.fill(path('M-22 6V-28Q0-62 22-28V6Z'), '#8a4a6a');
};
const wheel = (p: Pen): void => {
  p.line(path('M-46 6L0-104L46 6'), 11, '#c9a0d8');
  p.line(ellipse(0, -104, 172, 172), 9, '#e0b8ea');
  for (let i = 0; i < 8; i++) { const t = (i * Math.PI) / 4; const [x, y] = [Math.cos(t) * 86, -104 + Math.sin(t) * 86]; p.line(path(`M0-104L${x} ${y}`), 4, '#e0b8ea'); p.fill(ellipse(x, y + 6, 32, 28), ['#ff8f8f', '#ffd76a', '#8fd8c0', '#8fb8f5'][i % 4]); }
};
const stand = (p: Pen): void => { p.fill(rect(-44, -56, 88, 60, 4), '#ffe9c0'); [-44, -14, 16].forEach((x, i) => p.fill(path(`M${x}-94H${x + 29}V-62Q${x + 14}-46 ${x}-62Z`), i % 2 ? '#fffaf0' : '#ff7f7f')); p.face(0, -28, 0.9); };
const flags = (p: Pen): void => { p.fill(rect(-3, -74, 6, 78), '#c99a6a'); p.line(path('M0-72Q46-48 92-72'), 3, '#c99a6a'); [16, 44, 72].forEach((x, i) => p.fill(path(`M${x - 10}-60H${x + 10}L${x}-40Z`), ['#ff7f7f', '#ffd23d', '#6fb0f0'][i])); };
const ball = (p: Pen, y: number, d: number, a: string, b: string): void => { const c = ellipse(0, y, d, d); p.shape(c, a, 7); p.clip(c, () => p.fill(path(`M${-d * 0.2} ${y - d}Q${d * 0.25} ${y} ${-d * 0.2} ${y + d}H${d * 0.25}Q${d * 0.6} ${y} ${d * 0.25} ${y - d}Z`), b)); };

/** 21 星光馬戲團 */
export const circusArt = theme({
  sky: sky('#ff9fae', '#fff2c8', (p) => { for (let i = 0; i < 9; i++) p.at(480, 420, -1.3 + i * 0.33, 1, () => p.fill(path('M-26 0L-60-640H60L26 0Z'), '#ffffff', 0.13)); }),
  clouds: ['#fff8f4', '#ffe0dc'],
  hills: ['#ffc4a0', '#f7a48c'],
  far: [wheel, tent('#ffa0a8')], mid: [tent('#8fb8f5'), stand], near: [tent('#ff7f7f'), stand], road: [flags, (p) => ball(p, -20, 42, '#8fb8f5', '#ffffff')],
  ground: { top: '#ffd98a', shade: '#fff2c4', base: '#d9705f', spot: '#c25a4d', bands: ['#fff0d0', '#a84848'], deep: '#c96255', edge: 'wave' },
  pit: ['#8a4a78', '#4a2850'],
  platform: ['#e8655f', '#ffe39a', '#a83f48'],
  looks: {
    low: [
      // 表演台
      standing(86, 58, (p) => { form(p, 'M-34-46H34L42 0H-42Z', '#ff6f6f', 8); [-22, 2, 26].forEach((x) => p.fill(path(`M${x - 8}-42H${x + 4}L${x + 6}-4H${x - 10}Z`), '#fffaf0')); p.shape(rect(-38, -56, 76, 14, 6), '#ffd23d', 6); p.fill(ellipse(0, -21, 46, 30), '#ff6f6f'); p.face(0, -22, 0.85, 'mad'); }),
      // 爆米花盒
      standing(76, 74, (p) => { [[-20, -52], [0, -58], [20, -52], [-10, -48], [12, -46]].forEach(([x, y]) => p.shape(ellipse(x, y, 24, 22), '#fff6d0', 5)); form(p, 'M-30-44H30L22 0H-22Z', '#fffaf0', 8); [-17, 9].forEach((x) => p.fill(path(`M${x - 7}-40H${x + 9}L${x + 7}-4H${x - 4}Z`), '#ff6f6f')); p.fill(ellipse(0, -20, 40, 25), '#fffaf0'); p.face(0, -21, 0.8, 'mad'); }),
      // 小丑帽
      standing(84, 72, (p) => { form(p, 'M-30-12Q-46-50-40-58Q-14-54 0-40Q14-54 40-58Q46-50 30-12Z', '#8f7af0', 8); [[-40, -58], [40, -58]].forEach(([x, y]) => p.shape(ellipse(x, y, 15, 15), '#ffd23d', 5)); p.shape(rect(-34, -16, 68, 17, 8), '#ffd23d', 6); p.face(0, -30, 0.75, 'mad'); }),
    ],
    tall: [
      standing(76, 158, (p) => { ball(p, -30, 62, '#ff6f6f', '#ffffff'); ball(p, -86, 52, '#ffd23d', '#ffffff'); ball(p, -130, 42, '#6fb0f0', '#ffffff'); p.face(0, -28, 0.9, 'mad'); p.face(0, -84, 0.8, 'dizzy'); }),
      // 大砲筒
      standing(76, 154, (p) => { form(p, 'M-24 0L-30-126H30L24 0Z', '#6fa8f0', 8); p.shape(ellipse(0, -128, 66, 22), '#3f4878', 6); [-34, -96].forEach((y) => p.fill(rect(-27, y, 54, 12), '#ffd23d')); p.face(0, -62, 1.05, 'mad'); }),
    ],
    hang: [
      // 鏡球
      hanging('#d9b0e0', 48, (p) => { const b = ellipse(0, 0, 94, 94); p.shape(b, '#c8d4f8', 9); p.clip(b, () => { [-28, 0, 28].forEach((v) => p.line(path(`M-50 ${v}H50M${v}-50V50`), 3, '#8f9cd8')); }); [[-28, -28], [14, -14], [28, 14], [-14, 28]].forEach(([x, y]) => p.fill(rect(x - 12, y - 12, 24, 24, 3), '#ffffff', 0.55)); p.face(0, 0, 1.15, 'mad'); }),
      // 空中鞦韆圈
      hanging('#d9b0e0', 48, (p) => { p.line(ellipse(0, 0, 82, 82), 24); p.line(ellipse(0, 0, 82, 82), 13, '#ff7f9a'); p.fill(ellipse(0, 0, 62, 62), '#fff3d0'); p.face(0, 0, 1.05, 'mad'); }),
    ],
    bob: [
      // 氣球
      flyer((p) => { p.shape(ellipse(0, -34, 50, 56), '#6fb0f0', 7); form(p, 'M-6-6L6-6L0-13Z', '#6fb0f0', 4); p.line(path('M0-4Q6 4 0 10'), 4); p.shine(-12, -50, 13, 8); p.face(0, -33, 0.8, 'mad'); }),
      floater('#ff7f7f', (p) => [-28, 28].forEach((x) => p.shape(ellipse(x, -44, 20, 20), '#8f7af0', 5))),
    ],
    // 啞鈴
    drop: [standing(76, 66, (p) => { p.line(path('M-14-50Q0-72 14-50'), 14); p.line(path('M-14-50Q0-72 14-50'), 6, '#8f98c0'); form(p, 'M-20-52H20L34 0H-34Z', '#7a84b0', 8); p.face(0, -22, 0.9, 'mad'); })],
    // 驚奇盒
    walk: [walker('#d95560', (p) => { p.shape(rect(-26, -30, 52, 30, 6), '#8fd0b0', 7); p.shape(ellipse(0, -40, 44, 40), '#ffe9d0', 7); form(p, 'M-20-50Q0-82 22-50Z', '#ff6f6f', 6); p.shape(ellipse(1, -69, 11, 11), '#ffd23d', 4); p.face(-2, -39, 0.75, 'mad'); p.fill(ellipse(-2, -34, 9, 9), '#ff4d5e'); })],
    // 魔術帽兔
    fly: [diver((p) => { [-1, 1].forEach((s) => p.shape(ellipse(s * 11, -56, 12, 30, s * 0.25), '#ffffff', 5)); p.shape(ellipse(0, -32, 44, 40), '#ffffff', 7); form(p, 'M-24-16H24L18 2H-18Z', '#5a4a80', 6); p.shape(rect(-32, -21, 64, 9, 4), '#5a4a80', 5); p.face(-2, -34, 0.75, 'mad'); })],
  },
  treats: [
    (p) => { [[-9, -2], [9, -2], [0, -10], [0, 8]].forEach(([x, y]) => p.line(ellipse(x, y, 22, 20), 5)); [[-9, -2], [9, -2], [0, -10], [0, 8]].forEach(([x, y]) => p.fill(ellipse(x, y, 22, 20), '#fff3c4')); eyes(p, 0, 5); },
    (p) => { p.line(path('M4 8L14 24'), 6, '#fff3dc'); p.shape(ellipse(-1, -4, 34, 34), '#ffa8c8'); p.line(path('M-1-4A6 6 0 1 1 8-4A12 12 0 1 1-14-8'), 3, '#ffffff'); eyes(p, -3, 5, -1); },
    (p) => { ball(p, 0, 36, '#ffd23d', '#ff7f7f'); eyes(p, 1); },
    (p) => { form(p, 'M-10 22L-18-6H18L10 22Z', '#fffaf0'); p.shape(ellipse(0, -8, 36, 20), '#c4a0ff', 5); eyes(p, 7, 5); },
    (p) => { p.shape(rect(-21, -10, 42, 20, 10), '#e8955a'); p.line(path('M-15-2Q-9-9-3-2T9-2T17-3'), 4, '#ffd23d'); eyes(p, 5, 5); },
  ],
  big: (p) => { form(p, 'M-28-2H28L20 34H-20Z', '#fffaf0', 7); [-14, 8].forEach((x) => p.fill(path(`M${x - 5} 2H${x + 8}L${x + 6} 30H${x - 3}Z`), '#ff7f7f')); [[-22, -10], [0, -16], [22, -10], [-11, -26], [12, -26]].forEach(([x, y]) => p.shape(ellipse(x, y, 26, 24), '#ffe9a0', 5)); p.fill(ellipse(0, 16, 34, 22), '#fffaf0'); p.face(0, 16, 0.65); },
  motes: ['#ff7f7f', '#ffd23d', '#6fb0f0', '#8fd8b0'].map((c, i) => (p: Pen) => p.fill(i % 2 ? rect(-7, -4, 14, 8, 2) : ellipse(0, 0, 9, 9), c)),
});
