import { ellipse, path, rect, type Pen } from '../Pen';
import { diver, walker } from './enemies';
import { eyes, floater, flyer, form, hanging, sky, standing, theme, wings } from './kit';

const palm = (leaf: string, light: string) => (p: Pen): void => {
  p.line(path('M-10 6Q14-70 0-150'), 18, '#b98a5a');
  [-1, 1].forEach((s) => { p.fill(path(`M0-150Q${s * 56}-196 ${s * 96}-134Q${s * 48}-156 0-144Z`), leaf); p.fill(path(`M0-152Q${s * 34}-218 ${s * 74}-196Q${s * 34}-184 0-144Z`), light); p.fill(path(`M0-148Q${s * 40}-140 ${s * 54}-92Q${s * 24}-126 0-142Z`), light); });
  [-10, 10].forEach((x) => p.fill(ellipse(x, -140, 20, 20), '#a8683c'));
};
const hut = (p: Pen): void => {
  p.fill(rect(-10, -90, 20, 96), '#a87a50');
  p.fill(rect(-56, -92, 112, 10, 4), '#c9965f');
  p.fill(rect(-42, -138, 84, 48, 5), '#e8c088');
  p.fill(path('M-64-132Q0-206 64-132Z'), '#a9c860');
  p.fill(rect(-13, -124, 26, 32, 8), '#8f6240');
};
const fern = (c: string) => (p: Pen): void => [-2, -1, 0, 1, 2].forEach((i) => p.at(0, 4, i * 0.42, 1, () => p.fill(path('M-9 0Q-20-56 0-94Q20-56 9 0Z'), c)));
const idol = (p: Pen): void => { p.fill(rect(-40, -110, 80, 116, 14), '#a9b89a'); p.fill(rect(-50, -124, 100, 22, 8), '#c3d0b0'); p.face(0, -64, 1.5); p.fill(rect(-22, -30, 44, 9, 4), '#8a9a7c'); };
const flower = (p: Pen): void => { p.fill(rect(-3, -40, 6, 44), '#5fa858'); for (let i = 0; i < 6; i++) p.at(0, -46, (i * Math.PI) / 3, 1, () => p.fill(ellipse(0, -15, 16, 24), '#ff8f9f')); p.fill(ellipse(0, -46, 17, 17), '#ffe07a'); };
const banana = 'M-34-30Q-30 20 22 24Q36 22 30 12Q-6 6-18-34Q-28-42-34-30Z';

/** 19 香蕉叢林 */
export const jungleArt = theme({
  sky: sky('#7fdcb0', '#f6ffce', (p) => p.fill(ellipse(480, 120, 120, 120), '#fdffd8')),
  clouds: ['#f8fff0', '#dcf5d8'],
  hills: ['#9fdc8f', '#74c078'],
  far: [palm('#8fcf98', '#a9e0a8'), idol], mid: [hut, fern('#6fbf78')], near: [palm('#5fb870', '#83d07c'), fern('#8fd47a'), idol], road: [flower, (p) => p.at(0, 0, 0, 0.7, () => fern('#58ad68')(p))],
  ground: { top: '#6fc860', shade: '#a4ea84', base: '#a87a50', spot: '#8c623e', bands: ['#d9c07a', '#7a5434'], deep: '#946a44', edge: 'tuft' },
  pit: ['#5f8a5a', '#2f5540'],
  platform: ['#b98552', '#8fd86a', '#855a34'],
  looks: {
    low: [
      // 鳳梨
      standing(70, 82, (p) => { [-0.6, 0, 0.6].forEach((r) => p.at(0, -46, r, 1, () => form(p, 'M-8 0Q-12-26 0-36Q12-26 8 0Z', '#6fc860', 6))); const b = ellipse(0, -24, 54, 54); p.shape(b, '#ffc53a'); p.clip(b, () => [-30, -10, 10, 30].forEach((x) => p.line(path(`M${x - 20}-54L${x + 20} 4M${x + 20}-54L${x - 20} 4`), 3, '#d98f1e'))); p.fill(ellipse(0, -24, 40, 28), '#ffd96a'); p.face(0, -25, 0.8, 'mad'); }),
      // 手鼓
      standing(74, 62, (p) => { form(p, 'M-28-48H28L20 0H-20Z', '#d9704a', 8); p.line(path('M-26-44L-12-4L0-44L12-4L26-44'), 4, '#ffe0a0'); p.shape(ellipse(0, -48, 62, 18), '#fff0d0', 6); p.face(0, -22, 0.85, 'mad'); }),
      // 食人花苗
      standing(74, 72, (p) => { form(p, 'M-4 0Q-40-2-38-22Q-12-22 0-4Q12-22 38-22Q40-2 4 0Z', '#58ad68', 6); form(p, 'M-30-34Q-28-66 0-66Q28-66 30-34Q28-10 0-10Q-28-10-30-34Z', '#ff7f9a'); p.face(0, -44, 0.85, 'mad'); p.fill(path('M-18-27H18L12-18L6-26L0-18L-6-26L-12-18Z'), '#ffffff'); }),
    ],
    tall: [
      // 圖騰柱
      standing(78, 158, (p) => { [['#e8925a', 0], ['#6fc4a0', -50], ['#ffc95a', -100]].forEach(([c, y]) => p.shape(rect(-28, Number(y) - 48, 56, 50, 9), String(c), 7)); [-1, 1].forEach((s) => form(p, `M${s * 28}-132L${s * 46}-150L${s * 42}-110L${s * 28}-106Z`, '#ff7f6a', 5)); p.face(0, -24, 0.85, 'mad'); p.face(0, -74, 0.85, 'dizzy'); p.face(0, -124, 0.85, 'mad'); }),
      // 樹幹
      standing(72, 150, (p) => { form(p, 'M-30 0Q-20-30-24-132Q0-146 24-132Q20-30 30 0Q0 6-30 0Z', '#b07a4c', 8); p.shape(ellipse(0, -132, 48, 18), '#ffe0ae', 5); form(p, 'M22-92Q52-112 50-80Q38-70 22-78Z', '#7fd070', 5); p.face(0, -64, 1, 'mad'); }),
    ],
    hang: [
      // 一串香蕉
      hanging('#6fa858', 48, (p) => { [-0.7, 0, 0.7].forEach((r) => p.at(0, -34, r, 1, () => form(p, 'M-16 0Q-24 46-4 78Q14 82 16 70Q6 40 14 0Z', '#ffd83e', 8))); p.shape(rect(-15, -48, 30, 20, 6), '#a8783c', 6); p.face(0, 10, 0.95, 'mad'); }),
      // 椰子
      hanging('#6fa858', 46, (p) => { form(p, 'M-6-40Q-50-60-58-26Q-30-34-4-30ZM6-40Q50-60 58-26Q30-34 4-30Z', '#6fc860', 6); p.shape(ellipse(0, 6, 80, 78), '#a8683c', 9); p.fill(ellipse(0, 12, 58, 46), '#d9a06a'); p.face(0, 10, 1.15, 'mad'); }),
    ],
    bob: [
      // 大嘴鳥
      flyer((p) => { wings('#4f5a86')(p); p.shape(ellipse(4, -26, 48, 50), '#5a6694', 7); p.fill(ellipse(2, -22, 34, 34), '#ffffff'); form(p, 'M-10-32Q-46-42-52-14Q-28-14-10-20Z', '#ffa63c', 6); eyes(p, -30, 6, 6); p.line(path('M-6-42L4-36M20-42L12-36'), 4); }),
      floater('#ff9a5c', wings('#ffe07a')),
    ],
    drop: [standing(70, 68, (p) => { p.shape(ellipse(0, -30, 62, 60), '#a8683c'); p.line(path('M-20-48L-12-54M14-54L22-46M-24-14L-18-8'), 4, '#7a4626'); p.fill(ellipse(0, -26, 44, 32), '#e0b07c'); p.face(0, -28, 0.85, 'mad'); })],
    // 小猴子
    walk: [walker('#a8683c', (p) => { p.line(path('M20-14Q48-10 42-38'), 13); p.line(path('M20-14Q48-10 42-38'), 6, '#c98a55'); [-27, 27].forEach((x) => p.shape(ellipse(x, -32, 17, 18), '#ffd9ae', 5)); p.shape(ellipse(0, -28, 54, 52), '#c98a55', 7); p.fill(ellipse(-2, -22, 40, 32), '#ffe3c0'); p.face(-2, -25, 0.8, 'mad'); })],
    // 金剛鸚鵡
    fly: [diver((p) => { form(p, 'M16-20L48-6L34 2L10-8Z', '#4fa8e8', 5); [-1, 1].forEach((s) => form(p, `M${s * 10}-34Q${s * 26}-66 ${s * 54}-52Q${s * 42}-26 ${s * 14}-16Z`, s < 0 ? '#ffd23d' : '#4fa8e8', 6)); p.shape(ellipse(0, -26, 48, 48), '#ff6257', 7); p.fill(ellipse(-3, -29, 36, 24), '#ffffff'); p.face(-4, -31, 0.7, 'mad'); form(p, 'M-10-24Q-22-22-14-8Q-4-12-2-22Z', '#ffc23d', 4); })],
  },
  treats: [
    (p) => { p.at(0, 4, 0, 0.62, () => form(p, banana, '#ffdc48', 8)); eyes(p, 9, 4, 2); },
    (p) => { p.shape(ellipse(0, 3, 32, 32), '#ffc53a'); form(p, 'M-10-10L-6-22L0-13L6-22L10-10Z', '#6fc860', 4); eyes(p, 5, 5); },
    (p) => { form(p, 'M-16-8Q4-26 18-4Q20 18 0 20Q-22 14-16-8Z', '#ff9a4a'); p.fill(ellipse(-4, -7, 14, 8, -0.5), '#ffd06a'); eyes(p, 5, 5); },
    (p) => { p.shape(ellipse(0, 0, 38, 36), '#a8683c'); p.fill(ellipse(0, -1, 28, 26), '#ffffff'); eyes(p, 0, 5); },
    (p) => { p.shape(ellipse(0, 0, 34, 38), '#ff86a8'); p.fill(ellipse(0, 1, 24, 27), '#fff6f0'); [[-5, -8], [5, -7], [0, 10], [-7, 7]].forEach(([x, y]) => p.fill(ellipse(x, y, 3, 3), '#4a4060')); eyes(p, 1, 5); },
  ],
  big: (p) => { form(p, 'M-38 0H38Q34 32 0 32Q-34 32-38 0Z', '#e0a868', 7); p.shape(ellipse(-16, -10, 30, 28), '#ff9a4a', 5); p.shape(ellipse(16, -10, 28, 28), '#ff86a8', 5); p.at(2, -22, 0.2, 0.55, () => form(p, banana, '#ffdc48', 9)); p.face(0, 14, 0.8); },
  motes: [(p) => p.fill(ellipse(0, 0, 18, 8, 0.7), '#8fdc7a'), (p) => p.fill(ellipse(0, 0, 14, 7, 0.4), '#c8ee90'), (p) => p.fill(ellipse(0, 0, 6, 6), '#fff6b0')],
});
