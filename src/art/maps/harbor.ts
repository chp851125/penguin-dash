import { C, ellipse, path, rect, type Pen } from '../Pen';
import { diver, walker } from './enemies';
import { eyes, floater, flyer, form, hanging, sky, standing, theme, wings } from './kit';

const ship = (sail: string) => (p: Pen): void => {
  p.fill(rect(-4, -170, 8, 130, 3), '#a8784f');
  p.fill(path('M4-160Q70-120 62-62H4Z'), sail);
  p.fill(path('M-6-146Q-56-110-52-66H-6Z'), '#fffaf0');
  p.fill(path('M0-186L34-176L0-166Z'), '#ff6f6f');
  p.fill(path('M-92-52H96L70 4H-66Z'), '#b8744a');
  p.fill(rect(-84, -44, 172, 8), '#ffd98a');
  [-36, 0, 36].forEach((x) => p.fill(ellipse(x, -20, 16, 16), '#8fd8f0'));
};
const tower = (p: Pen): void => {
  p.fill(path('M-30 6L-20-130H20L30 6Z'), '#fffaf4');
  p.fill(path('M-28-16L-25-50H25L28-16ZM-23-82L-21-112H21L23-82Z'), '#ff7f74');
  p.fill(rect(-26, -140, 52, 12, 4), '#8a6a8a');
  p.fill(rect(-15, -166, 30, 28, 4), '#ffe58a');
  p.fill(path('M-22-164Q0-198 22-164Z'), '#ff7f74');
};
const barrel = (p: Pen, y = 0): void => {
  form(p, `M-26 ${y}Q-34 ${y - 28} -26 ${y - 56}H26Q34 ${y - 28} 26 ${y}Z`, '#c98a55', 8);
  [y - 48, y - 14].forEach((v) => p.fill(rect(-28, v, 56, 7), '#7a86a8'));
};
const crates = (p: Pen): void => { [[-32, 0], [32, 0], [0, -56]].forEach(([x, y]) => { p.fill(rect(x - 29, y - 54, 58, 58, 5), '#e0aa6a'); p.line(path(`M${x - 22} ${y - 46}L${x + 22} ${y - 4}M${x + 22} ${y - 46}L${x - 22} ${y - 4}`), 5, '#b87c44'); }); };
const palm = (p: Pen): void => { p.line(path('M-6 4Q8-60 0-116'), 13, '#c08a58'); [-1, 1].forEach((s) => { p.fill(path(`M0-116Q${s * 40}-150 ${s * 74}-104Q${s * 34}-122 0-112Z`), '#6fc98a'); p.fill(path(`M0-118Q${s * 30}-176 ${s * 60}-154Q${s * 26}-146 0-112Z`), '#8fdc9a'); }); };
const post = (p: Pen): void => { p.fill(rect(-10, -52, 20, 56, 5), '#a8744a'); p.line(path('M10-34Q50-10 92-34'), 5, '#e8d0a0'); };
const anchor = (p: Pen, c: string, w: number): void => { p.line(path('M0-30V34M-18-16H18M-38 8Q-30 40 0 42Q30 40 38 8'), w, c); };

/** 18 海盜港灣 */
export const harborArt = theme({
  sky: sky('#5fc4e0', '#fff0cc', (p) => { p.fill(ellipse(230, 150, 100, 100), '#fff6c8'); p.fill(rect(0, 350, 960, 200), '#8fdcec'); }),
  clouds: ['#ffffff', '#dff3fa'],
  hills: ['#6fcfe0', '#4fb8d4'],
  far: [ship('#ffb3a8'), tower], mid: [ship('#ffe08a'), palm], near: [crates, palm, tower], road: [post, (p) => p.at(0, 0, 0, 0.9, () => barrel(p))],
  ground: { top: '#e8b878', shade: '#ffdca0', base: '#a86e48', spot: '#8f5a3a', bands: ['#6fcfe0', '#7a4a34'], deep: '#96603e', edge: 'brick' },
  pit: ['#4aa8d0', '#235f94'],
  platform: ['#b8784a', '#e8bc7c', '#7f4e30'],
  looks: {
    low: [
      standing(72, 66, (p) => { barrel(p); p.face(0, -28, 0.95, 'mad'); }),
      // 大砲
      standing(92, 62, (p) => { form(p, 'M-42-50L14-44Q34-34 24-14L-36-24Z', '#5f6a90', 8); p.shape(ellipse(-41, -37, 12, 26, 0.1), '#3f4870', 5); p.shape(ellipse(12, -14, 32, 32), '#c98a55', 7); p.face(-8, -34, 0.65, 'mad'); }),
      // 金幣袋
      standing(76, 68, (p) => { form(p, 'M-10-50Q-40-30-34-6Q0 8 34-6Q40-30 10-50L18-64H-18Z', '#e0a35c', 8); p.line(path('M-12-50H12'), 6, '#8f5a34'); p.face(0, -22, 0.9, 'mad'); }),
    ],
    tall: [
      standing(76, 160, (p) => { barrel(p, 0); barrel(p, -62); p.shape(path('M-30-120Q-32-150 0-152Q32-150 30-120Z'), '#3f4870', 7); p.fill(ellipse(0, -134, 14, 12), '#ffffff'); p.face(0, -28, 0.9, 'mad'); p.face(0, -92, 0.85, 'dizzy'); }),
      // 船舵
      standing(80, 156, (p) => { p.shape(rect(-12, -80, 24, 82, 5), '#b8784a', 7); for (let i = 0; i < 8; i++) p.at(0, -104, (i * Math.PI) / 4, 1, () => p.shape(rect(-5, -48, 10, 24, 4), '#d99a5c', 5)); p.shape(ellipse(0, -104, 66, 66), '#d99a5c', 7); p.shape(ellipse(0, -104, 46, 46), '#fff0cc', 4); p.face(0, -104, 0.75, 'mad'); }),
    ],
    hang: [
      hanging('#e8d0a0', 48, (p) => { anchor(p, C.ink, 24); anchor(p, '#8f9cc8', 13); p.shape(ellipse(0, 8, 46, 42), '#8f9cc8', 6); p.face(0, 8, 0.8, 'mad'); }),
      // 漁網
      hanging('#e8d0a0', 48, (p) => { const net = path('M-40-40H40Q52 44 0 46Q-52 44-40-40Z'); p.shape(net, '#ffe9bc', 9); p.clip(net, () => { for (let i = -4; i < 5; i++) p.line(path(`M${i * 20}-50L${i * 20 + 60} 50M${i * 20}-50L${i * 20 - 60} 50`), 3, '#c99a5a'); }); p.fill(ellipse(0, 4, 56, 40), '#ffe9bc'); p.face(0, 4, 1, 'mad'); }),
    ],
    bob: [
      // 炸彈
      flyer((p) => { p.line(path('M10-50Q18-66 30-62'), 6, '#d9a066'); p.shape(ellipse(33, -62, 12, 12), '#ff8a3c', 4); p.shape(ellipse(0, -26, 52, 52), '#5a6490', 7); p.shine(-12, -40, 13, 7); p.fill(ellipse(0, -23, 40, 28), '#aeb8dc'); p.face(0, -25, 0.75, 'mad'); }),
      floater('#ff8f7a', wings('#ffffff')),
    ],
    drop: [standing(72, 68, (p) => { p.shape(ellipse(0, -30, 62, 62), '#4f5a86'); p.fill(ellipse(0, -26, 46, 34), '#aeb8dc'); p.shine(-14, -48, 14, 7); p.face(0, -28, 0.85, 'mad'); })],
    // 寶箱怪
    walk: [walker('#8f5a34', (p) => { p.shape(rect(-30, -28, 60, 28, 6), '#b8743f', 7); form(p, 'M-31-30Q-30-56 0-56Q30-56 31-30Z', '#d99350', 7); p.fill(path('M-26-29L-18-20L-9-29L0-20L9-29L18-20L26-29Z'), '#ffffff'); p.shape(rect(-7, -38, 14, 13, 3), '#ffd84a', 4); eyes(p, -44, 13); p.line(path('M-22-53L-8-48M22-53L8-48'), 4); })],
    // 海鷗
    fly: [diver((p) => { [-1, 1].forEach((s) => form(p, `M${s * 10}-34Q${s * 30}-66 ${s * 56}-50Q${s * 40}-38 ${s * 14}-16Z`, '#dbe6f2', 6)); p.shape(ellipse(0, -26, 50, 46), '#ffffff', 7); form(p, 'M-20-24L-38-18L-20-13Z', '#ffa63c', 4); p.face(-4, -29, 0.75, 'mad'); })],
  },
  treats: [
    (p) => { p.shape(ellipse(0, 0, 38, 38), '#ffcf4a'); p.line(ellipse(0, 0, 25, 25), 3, '#e09a20'); eyes(p, 0, 5); },
    (p) => { p.shape(ellipse(0, -2, 30, 32), '#fff1d8'); form(p, 'M-19 8H19L13 19H-13Z', '#c97a4a', 4); eyes(p, -3, 5); },
    (p) => { form(p, 'M-22 0Q-4-20 14-3L23-13V13L14 3Q-4 20-22 0Z', '#ff9d6a'); eyes(p, -2, 4, -8); },
    (p) => { form(p, 'M-4 20Q-24 0-12-18Q0-24 12-18Q24 0 4 20Z', '#ffe08a'); p.line(path('M-8-14L-2 12M8-14L2 12'), 3, '#e0a84a'); eyes(p, -2, 5); },
    (p) => { p.shape(rect(-16, -12, 32, 31, 8), '#8fd8f0'); p.shape(rect(-10, -21, 20, 10, 4), '#d9a066', 4); eyes(p, 4, 5); },
  ],
  big: (p) => { form(p, 'M-38-4H38V28Q0 34-38 28Z', '#b8743f', 7); form(p, 'M-38-6Q-36-34 0-34Q36-34 38-6Z', '#d99350', 7); [-20, 0, 20].forEach((x) => p.shape(ellipse(x, -5, 18, 16), '#ffd84a', 4)); p.face(0, 16, 0.8); },
  motes: [(p) => p.line(ellipse(0, 0, 10, 10), 2.5, '#ffffff'), (p) => p.fill(ellipse(0, 0, 7, 7), '#e4fbff'), (p) => p.fill(path('M-10 0Q-5-7 0 0Q5-7 10 0Q5-3 0 3Q-5-3-10 0Z'), '#ffffff')],
});
