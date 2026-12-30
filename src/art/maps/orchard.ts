import { ellipse, path, rect, type Pen } from '../Pen';
import { diver, walker } from './enemies';
import { eyes, floater, flyer, form, hanging, sky, standing, theme, wings } from './kit';

const tree = (leaf: string, light: string, fruit: string) => (p: Pen): void => {
  p.fill(path('M-14 6Q-6-40-12-80H12Q6-40 14 6Z'), '#b08058');
  [[-42, -98, 78], [42, -98, 80], [0, -134, 96], [0, -92, 84]].forEach(([x, y, d]) => p.fill(ellipse(x, y, d, d * 0.9), leaf));
  [[-30, -122, 40], [16, -148, 46]].forEach(([x, y, d]) => p.fill(ellipse(x, y, d, d * 0.7), light));
  [[-50, -88], [-16, -106], [22, -92], [50, -106], [2, -144]].forEach(([x, y]) => p.fill(ellipse(x, y, 19, 19), fruit));
};
const barn = (p: Pen): void => { p.fill(rect(-66, -84, 132, 90), '#e0705f'); p.fill(path('M-80-80L-50-132L0-156L50-132L80-80Z'), '#b84f4a'); p.fill(rect(-26, -56, 52, 62, 3), '#fff3e0'); p.line(path('M-24-54L24 4M24-54L-24 4'), 6, '#e0705f'); p.fill(ellipse(0, -112, 28, 28), '#fff3e0'); };
const ladder = (p: Pen): void => { p.line(path('M-24 6L-10-130M24 6L10-130'), 8, '#d9a868'); [-14, -44, -74, -104].forEach((y) => p.line(path(`M${-20 - y * -0.1} ${y}H${20 + y * 0.1}`), 7, '#c08a4c')); };
const basket = (p: Pen): void => { [[-18, -36], [0, -42], [18, -36]].forEach(([x, y]) => p.fill(ellipse(x, y, 24, 24), '#ff7a6f')); p.fill(path('M-34-34H34L26 4H-26Z'), '#d9a05c'); p.fill(rect(-36, -36, 72, 9, 4), '#b87c40'); };
const apple = (p: Pen, y: number, d: number, c = '#ff5f5f'): void => { p.line(path(`M0 ${y - d * 0.42}Q0 ${y - d * 0.62} ${d * 0.12} ${y - d * 0.68}`), 6); p.at(0, y, 0, d / 60, () => form(p, 'M0-24Q30-38 31-2Q26 28 0 26Q-26 28-31-2Q-30-38 0-24Z', c, 8)); p.at(d * 0.2, y - d * 0.55, -0.5, 1, () => p.shape(ellipse(0, 0, d * 0.32, d * 0.17), '#7fcf5f', 4)); };
const crate = (p: Pen, y: number, c = '#e0a868'): void => { p.shape(rect(-30, y - 48, 60, 50, 6), c, 7); [-32, -14].forEach((v) => p.line(path(`M-26 ${y + v}H26`), 4, '#a8703a')); };

/** 23 蘋果果園 */
export const orchardArt = theme({
  sky: sky('#8fd4f5', '#fff6d0', (p) => p.fill(ellipse(200, 120, 104, 104), '#fff2a8')),
  clouds: ['#ffffff', '#e2f3fb'],
  hills: ['#d4e890', '#b4d870'],
  far: [tree('#a8d88a', '#c4e8a0', '#ff9f90'), barn], mid: [tree('#8fcc74', '#b0e08c', '#ff8073'), ladder, barn], near: [tree('#74bd62', '#98d47c', '#ff6a60')], road: [basket, (p) => p.at(0, 4, 0, 0.8, () => crate(p, 0))],
  ground: { top: '#a4d860', shade: '#d2f294', base: '#c08a5a', spot: '#a87348', bands: ['#ff9f7a', '#8f5c38'], deep: '#ac784c', edge: 'tuft' },
  pit: ['#8f6a48', '#553a2a'],
  platform: ['#d9a05c', '#ffe0a0', '#a06a34'],
  looks: {
    low: [
      standing(76, 60, (p) => { crate(p, 0); p.fill(rect(-22, -40, 44, 32, 6), '#ffd9a0'); p.face(0, -24, 0.9, 'mad'); }),
      // 樹樁
      standing(82, 58, (p) => { form(p, 'M-38 0Q-26-10-28-46H28Q26-10 38 0Q0 7-38 0Z', '#b88055', 8); p.shape(ellipse(0, -46, 58, 18), '#ffe0b0', 5); p.line(ellipse(0, -46, 30, 8), 3, '#c89060'); p.face(0, -20, 0.9, 'mad'); }),
      // 水桶蘋果
      standing(74, 70, (p) => { [-14, 14].forEach((x) => p.at(x, 0, 0, 1, () => apple(p, -48, 32))); form(p, 'M-30-44H30L24 0H-24Z', '#8fb8d8', 8); p.fill(rect(-28, -42, 56, 7), '#c4dcee'); p.face(0, -19, 0.85, 'mad'); }),
    ],
    tall: [
      standing(76, 156, (p) => { crate(p, 0); crate(p, -48, '#d49a58'); crate(p, -96); p.face(0, -24, 0.9, 'mad'); p.face(0, -120, 0.85, 'dizzy'); }),
      // 稻草人
      standing(84, 162, (p) => { p.shape(rect(-6, -60, 12, 62, 4), '#b88055', 6); p.shape(rect(-40, -84, 80, 14, 6), '#b88055', 6); form(p, 'M-22-94H22L28-44H-28Z', '#6fa0e0', 7); p.shape(ellipse(0, -112, 48, 44), '#ffe3b0', 7); form(p, 'M-36-124Q0-134 36-124Q18-130 14-154H-14Q-18-130-36-124Z', '#e0a040', 7); p.face(0, -108, 0.75, 'mad'); }),
    ],
    hang: [
      hanging('#8f6a48', 46, (p) => { apple(p, 2, 88); p.face(0, 4, 1.15, 'mad'); }),
      // 鳥屋
      hanging('#8f6a48', 48, (p) => { p.shape(rect(-32, -22, 64, 68, 6), '#ffd08a', 8); form(p, 'M-46-18L0-52L46-18Z', '#e0705f', 8); p.face(0, 14, 1.05, 'mad'); }),
    ],
    bob: [
      // 蟲蟲蘋果
      flyer((p) => { wings('#ffffff')(p); apple(p, -26, 50, '#a8dc6a'); p.face(0, -24, 0.8, 'mad'); }),
      floater('#ffb35c', (p) => p.shape(ellipse(10, -56, 24, 12, -0.5), '#7fcf5f', 5)),
    ],
    drop: [standing(72, 76, (p) => { apple(p, -28, 60); p.face(0, -26, 0.9, 'mad'); })],
    // 刺蝟
    walk: [walker('#e8b088', (p) => { form(p, 'M-16-8L-18-46L-6-38L-2-58L8-44L18-58L22-40L38-42L32-26L44-14L30-2H-10Z', '#a07858', 7); p.shape(ellipse(-12, -20, 44, 38), '#ffe0c0', 6); p.fill(ellipse(-34, -17, 10, 9), '#2c2f63'); p.face(-14, -23, 0.65, 'mad'); })],
    // 烏鴉
    fly: [diver((p) => { [-1, 1].forEach((s) => form(p, `M${s * 10}-32Q${s * 28}-64 ${s * 56}-54L${s * 48}-40L${s * 50}-28L${s * 36}-26L${s * 14}-14Z`, '#5a5a88', 6)); p.shape(ellipse(0, -27, 48, 48), '#6f6fa0', 7); form(p, 'M-12-24L-38-14L-12-11Z', '#ffc23d', 5); p.fill(ellipse(-3, -33, 36, 18), '#e4e4ff'); p.face(-4, -33, 0.7, 'mad'); })],
  },
  treats: [
    (p) => { apple(p, 2, 32); eyes(p, 4, 5); },
    (p) => { p.shape(ellipse(0, 6, 32, 28), '#d8e860'); p.shape(ellipse(1, -8, 20, 20), '#d8e860', 5); p.fill(ellipse(0, 0, 22, 20), '#d8e860'); eyes(p, 5, 5); },
    (p) => { p.shape(ellipse(-9, 6, 21, 21), '#ff4f6a'); p.shape(ellipse(10, 8, 21, 21), '#ff4f6a'); p.line(path('M-8-5Q0-18 6-20M10-3Q8-14 6-20'), 4, '#5f9f4a'); eyes(p, 7, 3, 10); eyes(p, 5, 3, -9); },
    (p) => { p.shape(ellipse(0, 3, 42, 28), '#e8a850'); p.line(path('M-15-3L15 9M15-3L-15 9'), 4, '#ffdf9a'); eyes(p, 2, 5); },
    (p) => { p.shape(rect(-13, -10, 26, 30, 7), '#ffb84a'); p.shape(rect(-8, -21, 16, 11, 3), '#fff6e0', 4); eyes(p, 5, 5); },
  ],
  big: (p) => { p.shape(ellipse(0, 22, 82, 24), '#e8c088', 6); form(p, 'M-36 16Q-34-24 0-26Q34-24 36 16Q0 28-36 16Z', '#eda850', 7); p.line(path('M-24-10L20 14M24-10L-20 14M0-24V16'), 5, '#ffdf9a'); p.at(0, -28, 0, 1, () => apple(p, 0, 24)); p.fill(ellipse(0, 6, 38, 22), '#eda850'); p.face(0, 5, 0.75); },
  motes: [(p) => p.fill(ellipse(0, 0, 17, 9, 0.6), '#9fd86a'), (p) => p.fill(ellipse(0, 0, 12, 9, 0.3), '#ffe4ec'), (p) => p.fill(ellipse(0, 0, 14, 8, 0.8), '#f5c85a')],
});
