import { ellipse, path, rect, type Pen } from '../Pen';
import { diver, walker } from './enemies';
import { eyes, floater, flyer, form, hanging, sky, stars, standing, theme, wings } from './kit';

/** 一叢水晶 */
const gems = (a: string, b: string, k = 1) => (p: Pen): void => p.at(0, 4, 0, k, () => {
  [[-46, -0.4, 80, b], [44, 0.4, 88, a], [-18, -0.12, 128, a], [16, 0.14, 108, b]].forEach(([x, r, h, c]) => p.at(Number(x), 0, Number(r), 1, () => {
    p.fill(path(`M-17 0V-${Number(h) - 24}L0-${h}L17-${Number(h) - 24}V0Z`), String(c));
    p.fill(path(`M-17 0V-${Number(h) - 24}L0-${h}L-4 0Z`), '#ffffff', 0.35);
  }));
});
const pillar = (p: Pen): void => { p.fill(path('M-54 6Q-24-60-30-120Q-40-180-60-220H60Q40-180 30-120Q24-60 54 6Z'), '#6a5fa8'); [-90, -140].forEach((y) => p.fill(ellipse(0, y, 40, 10), '#8478c0')); };
const cart = (p: Pen): void => { [-22, 22].forEach((x) => p.fill(ellipse(x, -4, 20, 20), '#4a4478')); p.fill(path('M-44-46H44L34-10H-34Z'), '#a8785a'); [[-22, '#8fe8f5'], [2, '#ffb0e8'], [24, '#c8a8ff']].forEach(([x, c]) => p.fill(path(`M${Number(x) - 14}-46L${x}-74L${Number(x) + 14}-46Z`), String(c))); };
const lamp = (p: Pen): void => { p.fill(rect(-4, -70, 8, 74, 3), '#a8785a'); p.fill(ellipse(0, -76, 54, 54), '#ffe9a0', 0.35); p.fill(rect(-11, -90, 22, 28, 7), '#ffe58a'); };
const shard = (p: Pen, x: number, r: number, h: number, c: string): void => p.at(x, 2, r, 1, () => form(p, `M-14 0V-${h - 18}L0-${h}L14-${h - 18}V0Z`, c, 7));

/** 20 水晶洞窟 */
export const crystalArt = theme({
  sky: sky('#2f2a63', '#8a78cc', (p) => stars(p, 44, '#c8f4ff')),
  clouds: null,
  hills: ['#6a5fae', '#574c96'],
  far: [pillar, gems('#8fd8f0', '#b8a0f5', 1.2)], mid: [gems('#ff9fe0', '#9f8cf0'), pillar], near: [gems('#7fe8f0', '#c8a0ff', 1.1), cart], road: [lamp, gems('#a8f0f5', '#ffb0e8', 0.5)],
  ground: { top: '#9a8ce0', shade: '#c9beff', base: '#5a4f94', spot: '#4a407f', bands: ['#8fe8f0', '#3f376e'], deep: '#4f4588', edge: 'brick' },
  pit: ['#3a3470', '#1c1940'],
  platform: ['#6f63b8', '#b8f0fa', '#4a4088'],
  looks: {
    low: [
      standing(84, 74, (p) => { shard(p, -24, -0.3, 50, '#c8a0ff'); shard(p, 24, 0.3, 54, '#ff9fe0'); shard(p, 0, 0, 68, '#7fe0f0'); p.face(0, -28, 0.85, 'mad'); }),
      // 礦車
      standing(86, 66, (p) => { [-20, 20].forEach((x) => p.shape(ellipse(x, -8, 22, 22), '#5a5490', 6)); [[-16, '#7fe0f0'], [14, '#ff9fe0']].forEach(([x, c]) => form(p, `M${Number(x) - 13}-42L${x}-66L${Number(x) + 13}-42Z`, String(c), 6)); form(p, 'M-38-46H38L30-10H-30Z', '#c08a60', 8); p.face(0, -28, 0.9, 'mad'); }),
      // 晶洞石
      standing(80, 62, (p) => { form(p, 'M-34 0Q-44-30-20-50Q4-62 28-46Q46-26 34 0Z', '#8f86b8', 8); form(p, 'M-22-6Q-28-28-8-40Q16-46 24-26Q28-12 20-6Z', '#d8a8ff', 4); p.face(0, -22, 0.85, 'mad'); }),
    ],
    tall: [
      standing(74, 156, (p) => { shard(p, -22, -0.16, 84, '#c8a0ff'); shard(p, 22, 0.18, 96, '#ff9fe0'); p.at(0, 0, 0, 1, () => form(p, 'M-22 0V-116L0-146L22-116V0Z', '#7fe0f0', 8)); p.fill(path('M-18-4V-112L0-138L-6-4Z'), '#ffffff', 0.35); p.face(0, -56, 0.95, 'mad'); }),
      // 石筍
      standing(80, 150, (p) => { form(p, 'M-36 0Q-20-50-16-96Q-10-136 0-142Q10-136 16-96Q20-50 36 0Q0 7-36 0Z', '#9a8fd0', 8); [-38, -72, -104].forEach((y, i) => p.line(path(`M${-20 + i * 5} ${y}Q0 ${y + 8} ${20 - i * 5} ${y}`), 4, '#6f63a8')); p.face(0, -22, 0.95, 'mad'); }),
    ],
    hang: [
      // 水晶吊燈
      hanging('#a8a0d8', 50, (p) => { form(p, 'M-50-18Q0-54 50-18L40 0H-40Z', '#ffd98a', 8); [[-34, 34], [0, 50], [34, 34]].forEach(([x, y]) => form(p, `M${x - 14}-2H${x + 14}L${x} ${y}Z`, '#8fe8f5', 7)); p.face(0, 4, 1, 'mad'); }),
      // 礦燈
      hanging('#a8a0d8', 48, (p) => { p.shape(rect(-24, -46, 48, 16, 5), '#8a80b8', 7); p.shape(rect(-34, -32, 68, 64, 16), '#ffe07a', 9); p.shape(rect(-26, 32, 52, 14, 5), '#8a80b8', 7); p.face(0, 0, 1.15, 'mad'); }),
    ],
    bob: [flyer((p) => { form(p, 'M-28-34L-14-56H14L28-34L0 0Z', '#ff9fe0', 7); p.fill(path('M-24-34H24L12-52H-12Z'), '#ffffff', 0.4); p.face(0, -28, 0.8, 'mad'); }), floater('#a8f0f5', wings('#d8c8ff'))],
    drop: [standing(70, 70, (p) => { form(p, 'M-28-44L-6-64L24-52L32-18L10 2L-24-4L-34-24Z', '#a89cd8', 8); p.line(path('M-6-64L2-46L24-52M2-46L-10-34'), 4, '#7f72b8'); p.face(0, -20, 0.85, 'mad'); })],
    // 鼴鼠礦工
    walk: [walker('#ffb0a0', (p) => { p.shape(ellipse(0, -25, 54, 50), '#8f7a9c', 7); p.fill(ellipse(-3, -16, 36, 26), '#ffe0d0'); form(p, 'M-27-36Q-24-60 0-60Q24-60 27-36Z', '#ffcf4a', 6); p.shape(ellipse(-2, -48, 15, 15), '#fffbd8', 4); p.face(-3, -25, 0.8, 'mad'); p.fill(ellipse(-3, -17, 10, 8), '#ff8fa0'); })],
    // 寶石蝶
    fly: [diver((p) => { [-1, 1].forEach((s) => { form(p, `M${s * 6}-32L${s * 28}-62L${s * 52}-44L${s * 40}-26Z`, '#7fe0f0', 6); form(p, `M${s * 6}-24L${s * 38}-22L${s * 24}-2Z`, '#ff9fe0', 5); }); p.shape(ellipse(0, -26, 36, 46), '#e8dcff', 7); p.face(0, -27, 0.68, 'mad'); })],
  },
  treats: [
    (p) => { form(p, 'M-18-6L-9-17H9L18-6L0 19Z', '#7fe8f5'); p.fill(path('M-15-6H15L8-15H-8Z'), '#ffffff', 0.5); eyes(p, -1, 5); },
    (p) => { form(p, 'M-14-16H14L20 2L0 19L-20 2Z', '#ff9fe0'); eyes(p, 0, 5); },
    (p) => { p.shape(rect(-17, -17, 34, 34, 7), '#c8a8ff'); p.fill(rect(-11, -12, 10, 8, 3), '#ffffff', 0.6); eyes(p, 4); },
    (p) => { p.shape(ellipse(0, 0, 38, 30), '#ffe08a'); p.fill(ellipse(-6, -6, 12, 6), '#ffffff', 0.7); eyes(p, 2); },
    (p) => { p.line(path('M0 6V22'), 7, '#fff3dc'); form(p, 'M-15 6V-10L0-21L15-10V6Z', '#8ff0c0'); eyes(p, -2, 5); },
  ],
  big: (p) => { p.shape(ellipse(0, 28, 76, 15), '#8a80c8', 6); [[-20, -0.3, '#ff9fe0', 50], [20, 0.3, '#c8a8ff', 50], [0, 0, '#7fe8f5', 66]].forEach(([x, r, c, h]) => p.at(Number(x), 26, Number(r), 1, () => form(p, `M-13 0V-${Number(h) - 16}L0-${h}L13-${Number(h) - 16}V0Z`, String(c), 6))); p.face(0, 6, 0.75); },
  motes: [(p) => p.fill(path('M0-9L6 0L0 9L-6 0Z'), '#a8f4ff'), (p) => p.fill(path('M0-7L5 0L0 7L-5 0Z'), '#ffb8ea'), (p) => p.fill(ellipse(0, 0, 5, 5), '#ffffff')],
});
