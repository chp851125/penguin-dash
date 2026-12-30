import { ellipse, path, rect, type Pen } from '../Pen';
import { diver, walker } from './enemies';
import { eyes, floater, flyer, form, hanging, sky, standing, theme, wings } from './kit';

const slice = (p: Pen, y: number, k: number, crust = '#d98e4a', inside = '#ffeec4'): void => p.at(0, y, 0, k, () => {
  form(p, 'M-26 0V-38Q-40-44-32-58Q0-72 32-58Q40-44 26-38V0Z', crust, 8 / k);
  p.fill(path('M-19-6V-42Q-28-46-23-53Q0-62 23-53Q28-46 19-42V-6Z'), inside);
});
/** 石窯、麵包架、鬆餅塔 */
const oven = (p: Pen): void => {
  p.fill(rect(30, -190, 34, 80, 6), '#d98a6a');
  p.fill(path('M-100 6V-60Q-96-140 0-144Q96-140 100-60V6Z'), '#eaa07c');
  p.fill(path('M-52 6V-40Q-50-84 0-86Q50-84 52-40V6Z'), '#8a4a3a');
  p.fill(path('M-30 6Q-36-30-8-54Q0-34 12-44Q34-20 28 6Z'), '#ffb84a');
  p.face(0, -112, 1);
};
const shelf = (p: Pen): void => {
  p.fill(rect(-70, -150, 140, 156, 8), '#c98a5c');
  [-140, -92, -44].forEach((y, i) => { p.fill(rect(-60, y, 120, 40, 4), '#8f5a3c'); [-38, 0, 38].forEach((x) => p.fill(ellipse(x, y + 27, i % 2 ? 30 : 34, 24), ['#ffd08a', '#f0b060', '#ffe2ae'][(i + x / 38 + 3) % 3])); });
};
const stack = (p: Pen): void => {
  [0, 1, 2, 3, 4].forEach((i) => p.fill(ellipse(i % 2 ? 4 : -3, -12 - i * 20, 124 - i * 8, 28), i % 2 ? '#ffd592' : '#eeb066'));
  p.fill(path('M-46-104Q0-128 48-102Q50-80 34-84Q28-58 18-84Q-4-90-14-78Q-20-48-30-82Q-48-84-46-104Z'), '#b8622e');
  p.fill(rect(-14, -122, 30, 20, 5), '#fff3b0');
};
const sack = (p: Pen): void => { p.fill(path('M-30 4Q-40-36-16-50L-24-64H24L16-50Q40-36 30 4Z'), '#fff3dc'); p.fill(rect(-18, -54, 36, 6, 3), '#d9a066'); p.face(0, -20, 0.8); };
const pin = (p: Pen): void => { p.fill(rect(-50, -22, 100, 10, 5), '#a86a3f'); p.fill(rect(-34, -32, 68, 30, 12), '#eab878'); };

/** 17 吐司工坊 */
export const bakeryArt = theme({
  sky: sky('#ffd9a0', '#fff7e2', (p) => p.fill(ellipse(740, 110, 110, 110), '#fff3c0')),
  clouds: ['#fffdf5', '#ffe9c8'],
  hills: ['#f6cf98', '#eab878'],
  far: [oven, stack], mid: [shelf, oven], near: [stack, shelf], road: [sack, pin],
  ground: { top: '#fff0c4', shade: '#fffbe6', base: '#d99a5c', spot: '#c2824a', bands: ['#ffdf9a', '#a8663a'], deep: '#c98850', edge: 'drip' },
  pit: ['#a86a45', '#6e402c'],
  platform: ['#d98e4a', '#ffe6ae', '#a8622e'],
  looks: {
    low: [
      standing(76, 74, (p) => { slice(p, 0, 1); p.face(0, -26, 0.95, 'mad'); }),
      // 牛角麵包
      standing(90, 62, (p) => {
        form(p, 'M-44 0Q-46-34-18-46Q0-54 18-46Q46-34 44 0Q30 4 24-10Q0-24-24-10Q-30 4-44 0Z', '#eda44c', 8);
        p.line(path('M-24-12L-28-40M-8-18L-10-50M8-18L10-50M24-12L28-40'), 4, '#b86f2c');
        p.face(0, -32, 0.85, 'mad');
      }),
      // 果醬罐
      standing(70, 70, (p) => { p.shape(rect(-26, -50, 52, 52, 12), '#f0506a'); p.shape(rect(-22, -64, 44, 15, 5), '#fff3dc', 6); p.fill(rect(-20, -40, 40, 28, 7), '#fff6e4'); p.face(0, -28, 0.75, 'mad'); }),
    ],
    tall: [
      // 長棍麵包
      standing(64, 156, (p) => { form(p, 'M-24 0V-118Q-20-144 0-146Q20-144 24-118V0Q0 6-24 0Z', '#e5a050', 8); [-120, -92, -64].forEach((y) => p.line(path(`M-12 ${y + 8}L12 ${y - 6}`), 7, '#ffe2a8')); p.face(0, -30, 0.95, 'mad'); }),
      // 三片吐司疊疊樂
      standing(78, 156, (p) => { slice(p, 0, 0.82); slice(p, -48, 0.82, '#c97a3c', '#ffd9a0'); slice(p, -96, 0.82); p.face(0, -20, 0.8, 'mad'); p.face(0, -116, 0.75, 'dizzy'); }),
    ],
    hang: [
      // 扭結餅
      hanging('#c98a5c', 48, (p) => { for (const [w, c] of [[24, '#2c2f63'], [14, '#d98436']] as const) p.line(path('M-20 40Q-60 0-40-28Q-14-50 0-8Q14-50 40-28Q60 0 20 40M-26 34L22-10M26 34L-22-10'), w, c); p.face(0, 12, 0.85, 'mad'); }),
      // 隔熱手套
      hanging('#c98a5c', 52, (p) => { form(p, 'M-34-44H26V-8Q50-26 52-2Q50 22 26 30Q22 52-4 52Q-34 52-34 24Z', '#ff7f7f', 9); p.fill(rect(-34, -46, 60, 18, 4), '#fff3dc'); p.face(-6, 8, 1, 'mad'); }),
    ],
    bob: [floater('#f08a6a', wings('#fff8e0')), flyer((p) => { p.shape(ellipse(-22, -20, 34, 32), '#fff8ea', 6); p.shape(ellipse(24, -20, 34, 32), '#fff8ea', 6); p.shape(ellipse(0, -28, 48, 48), '#ffffff', 7); p.face(0, -27, 0.8, 'mad'); })],
    // 雞蛋
    drop: [standing(66, 74, (p) => { p.shape(path('M0-66C22-66 32-34 30-22Q26 2 0 2Q-26 2-30-22C-32-34-22-66 0-66Z'), '#fff6e6'); p.line(path('M-16-46L-8-38L0-48L8-38L16-46'), 4, '#c9a27a'); p.face(0, -22, 0.9, 'mad'); })],
    // 小餐包
    walk: [walker('#a8622e', (p) => { form(p, 'M-30-4Q-36-50 0-54Q36-50 30-4Q0 4-30-4Z', '#eda44c', 7); [[-12, -42], [4, -46], [16, -38]].forEach(([x, y]) => p.fill(ellipse(x, y, 6, 4), '#fff3c4')); p.face(-3, -22, 0.85, 'mad'); })],
    // 飛天可頌
    fly: [diver((p) => { wings('#fff3dc')(p); form(p, 'M-32-8Q-30-48 2-48Q34-46 32-8Q18-6 14-16Q0-24-14-16Q-20-6-32-8Z', '#f0b050', 7); p.line(path('M-12-20L-14-44M12-20L14-44'), 4, '#b86f2c'); p.face(-2, -30, 0.7, 'mad'); })],
  },
  treats: [
    (p) => { p.at(0, 18, 0, 0.55, () => slice(p, 0, 1)); eyes(p, 2, 5); },
    (p) => { form(p, 'M-20 8Q-20-16 0-16Q20-16 20 8Q10 10 8 2Q0-4-8 2Q-10 10-20 8Z', '#f0ac50'); eyes(p, -6, 5); },
    (p) => { form(p, 'M-20 12L18-14Q24 0 20 12Z', '#ffd84a'); p.fill(ellipse(8, 5, 6, 6), '#e0a820'); eyes(p, 4, 4, -3); },
    (p) => { p.shape(ellipse(0, 2, 38, 30), '#c97a3c'); p.fill(ellipse(0, -2, 28, 16), '#fff0d0'); eyes(p, 4); },
    (p) => { p.shape(rect(-19, -8, 38, 22, 5), '#fff0a0'); p.fill(rect(-19, 4, 38, 10, 4), '#ffd95a'); eyes(p, 0); },
  ],
  big: (p) => { p.shape(ellipse(0, 26, 80, 18), '#ffffff', 6); p.at(0, 24, -0.08, 0.85, () => slice(p, 0, 1, '#d98e4a', '#ffe09a')); p.shape(rect(-10, -26, 22, 14, 4), '#fff6a8', 4); p.face(0, 6, 0.75); },
  motes: [(p) => p.fill(ellipse(0, 0, 8, 8), '#ffffff'), (p) => p.fill(ellipse(0, 0, 12, 7, 0.6), '#f3c27a'), (p) => p.fill(ellipse(0, 0, 5, 5), '#ffe9b8')],
});
