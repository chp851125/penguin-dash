import { ellipse, path, rect, type Pen } from '../Pen';
import { diver, walker } from './enemies';
import { cloud, eyes, floater, flyer, form, hanging, sky, standing, theme, wings } from './kit';

const engine = (a: string, b: string) => (p: Pen): void => {
  p.fill(rect(-70, -72, 100, 56, 12), a);
  p.fill(rect(14, -112, 62, 96, 8), b);
  p.fill(rect(26, -98, 38, 34, 5), '#d8f4ff');
  p.fill(path('M-54-72L-60-112H-28L-34-72Z'), b);
  p.fill(rect(4, -122, 82, 14, 6), a);
  [-46, -8, 46].forEach((x) => { p.fill(ellipse(x, -10, 34, 34), '#5a6488'); p.fill(ellipse(x, -10, 14, 14), '#ffe08a'); });
  p.at(-44, -140, 0, 0.42, () => cloud('#ffffff', '#eef4ff', null)(p));
  p.face(-42, -46, 0.9);
};
const span = (p: Pen): void => { p.fill(rect(-120, -104, 240, 16, 4), '#c8a8c0'); [-84, 0, 84].forEach((x) => p.fill(rect(x - 9, -92, 18, 98), '#d8bcd0')); p.line(path('M-78-20Q-42-96-8-20M8-20Q42-96 78-20'), 9, '#d8bcd0'); };
const depot = (p: Pen): void => { p.fill(rect(-70, -80, 140, 86, 4), '#ffe4c0'); p.fill(path('M-88-76L-60-116H60L88-76Z'), '#e87f6a'); p.fill(ellipse(0, -96, 28, 28), '#fffaf0'); p.line(path('M0-104V-96L6-94'), 3, '#6a5a78'); [-44, 44].forEach((x) => p.fill(rect(x - 15, -60, 30, 32, 5), '#a8dcf0')); p.fill(rect(-14, -50, 28, 56, 6), '#b87c5a'); };
const semaphore = (p: Pen): void => { p.fill(rect(-4, -86, 8, 90, 2), '#7a84a8'); p.at(0, -76, -0.3, 1, () => p.fill(rect(0, -8, 46, 16, 4), '#ff7f6a')); p.fill(ellipse(0, -84, 17, 17), '#8fe0a8'); };
const puff = (p: Pen): void => p.at(0, -14, 0, 0.6, () => cloud('#ffffff', '#e4eefa', null)(p));
const trunk = (p: Pen, y: number, w: number, h: number, c: string): void => { p.line(path(`M-10 ${y - h}Q0 ${y - h - 13} 10 ${y - h}`), 10); p.shape(rect(-w / 2, y - h, w, h, 8), c, 7); [-w * 0.32, w * 0.32].forEach((x) => p.fill(rect(x - 4, y - h + 3, 8, h - 6), '#fff0cc')); };

/** 28 雲端鐵道 */
export const railArt = theme({
  sky: sky('#7fc4ff', '#fff4dc', (p) => p.fill(ellipse(700, 130, 110, 110), '#fff6cc')),
  clouds: ['#ffffff', '#e4f0fc'],
  hills: ['#e4f0ff', '#cfe0fa'],
  far: [span, engine('#b8c8f0', '#d0b8e0')], mid: [engine('#ff9f8a', '#ffd08a'), puff, span], near: [depot, engine('#6fb8d8', '#ffb0a0'), puff], road: [semaphore, puff],
  ground: { top: '#a8b0cc', shade: '#dfe6f8', base: '#a87c60', spot: '#90684e', bands: ['#ffe0a8', '#6a4c3c'], deep: '#987056', edge: 'brick' },
  pit: ['#bfe0ff', '#7fb0e8'],
  platform: ['#8f98bc', '#ffd98a', '#5f688c'],
  looks: {
    low: [
      standing(78, 66, (p) => { trunk(p, 0, 66, 50, '#c97f55'); p.face(0, -24, 0.85, 'mad'); }),
      // 煤炭車斗
      standing(84, 66, (p) => { [[-18, -46, 26], [4, -52, 30], [22, -46, 22]].forEach(([x, y, d]) => p.shape(ellipse(x, y, d, d * 0.8), '#5a6080', 5)); [-20, 20].forEach((x) => p.shape(ellipse(x, -7, 18, 18), '#ffd98a', 5)); form(p, 'M-38-44H38L32-10H-32Z', '#e8705f', 8); p.face(0, -28, 0.85, 'mad'); }),
      // 止衝擋
      standing(80, 62, (p) => { [-24, 24].forEach((x) => p.shape(rect(x - 7, -36, 14, 38, 3), '#7a84a8', 6)); const b = rect(-38, -58, 76, 30, 7); p.shape(b, '#ffffff', 7); p.clip(b, () => [-32, -4, 24, 52].forEach((x) => p.fill(path(`M${x}-60H${x + 14}L${x - 4}-26H${x - 18}Z`), '#ff6f5f'))); p.fill(ellipse(0, -43, 44, 26), '#ffffff'); p.face(0, -44, 0.75, 'mad'); }),
    ],
    tall: [
      // 號誌燈
      standing(70, 160, (p) => { p.shape(rect(-7, -74, 14, 76, 3), '#7a84a8', 6); p.shape(rect(-26, -152, 52, 84, 16), '#4f5a80', 8); p.shape(ellipse(0, -130, 32, 32), '#ff5f5f', 4); p.shape(ellipse(0, -92, 32, 32), '#8fe0a8', 4); p.face(0, -92, 0.6, 'mad'); p.face(0, -130, 0.6, 'mad'); }),
      standing(80, 156, (p) => { trunk(p, 0, 68, 48, '#6fa8d8'); trunk(p, -56, 58, 42, '#e8806a'); trunk(p, -106, 46, 32, '#8fc88a'); p.face(0, -23, 0.85, 'mad'); p.face(0, -76, 0.75, 'dizzy'); }),
    ],
    hang: [
      // 站牌
      hanging('#9aa4c4', 46, (p) => { p.shape(rect(-54, -36, 108, 72, 12), '#5f9fd8', 9); p.fill(rect(-44, -26, 88, 52, 8), '#fffaf0'); p.fill(rect(-44, 14, 88, 12), '#ff9f8a'); p.face(0, -6, 1, 'mad'); }),
      // 信號燈籠
      hanging('#9aa4c4', 48, (p) => { form(p, 'M-22-34L0-52L22-34Z', '#5a6488', 7); p.shape(rect(-32, -34, 64, 66, 14), '#ff7f5f', 9); p.shape(ellipse(0, -1, 50, 48), '#ffe9a0', 4); p.shape(rect(-24, 32, 48, 13, 5), '#5a6488', 6); p.face(0, -1, 0.95, 'mad'); }),
    ],
    bob: [flyer((p) => p.at(0, -28, 0, 0.5, () => { cloud('#e4ecfa', '#b8c8e4', null)(p); p.face(0, 6, 1.6, 'mad'); })), floater('#ff8f7a', wings('#ffffff'))],
    drop: [standing(74, 66, (p) => { trunk(p, 0, 62, 48, '#a88ae0'); p.fill(ellipse(0, -23, 34, 28), '#a88ae0'); p.face(0, -23, 0.85, 'mad'); })],
    // 小火車頭
    walk: [walker('#4f5a80', (p) => { p.shape(rect(6, -52, 24, 42, 5), '#ffb84a', 6); p.shape(rect(-31, -40, 48, 38, 13), '#ff7f6a', 7); form(p, 'M-24-40L-28-58H-8L-12-40Z', '#4f5a80', 5); p.face(-11, -22, 0.75, 'mad'); })],
    // 郵差鴿
    fly: [diver((p) => { [-1, 1].forEach((s) => form(p, `M${s * 12}-32Q${s * 30}-62 ${s * 54}-48Q${s * 42}-26 ${s * 14}-14Z`, '#c4d0ec', 6)); p.shape(ellipse(0, -25, 48, 44), '#e4ecfa', 7); form(p, 'M-22-40Q-20-58 2-58Q24-58 24-40Z', '#4f7fc8', 6); p.fill(rect(-30, -42, 34, 6, 3), '#2c2f63'); form(p, 'M-18-23L-36-17L-18-11Z', '#ffa63c', 4); p.face(-3, -27, 0.72, 'mad'); })],
  },
  treats: [
    (p) => { p.shape(rect(-21, -12, 42, 25, 6), '#ffe08a'); p.line(path('M7-10V11'), 3, '#c98a3a'); eyes(p, 0, 5, -7); },
    (p) => { p.shape(rect(-19, -14, 38, 31, 6), '#5a4a50'); p.fill(rect(-14, -9, 28, 21, 3), '#fffaf0'); p.fill(rect(-14, 5, 28, 7), '#8fd87a'); eyes(p, -1, 5); },
    (p) => { p.at(0, -1, 0, 0.24, () => { p.line(ellipse(-22, -6, 80, 76), 20); p.line(ellipse(32, 0, 60, 56), 20); p.line(rect(-80, -6, 160, 42, 21), 20); cloud('#ffffff', '#ffd8e6', null)(p); }); eyes(p, 1, 5); },
    (p) => { p.shape(rect(-14, -8, 28, 28, 6), '#8fd0b8'); p.shape(rect(-9, -20, 18, 12, 3), '#ffffff', 4); eyes(p, 6, 5); },
    (p) => { p.shape(ellipse(0, 0, 38, 34), '#ffb09a'); p.fill(ellipse(0, -2, 13, 12), '#fff3dc'); eyes(p, 8, 7); },
  ],
  big: (p) => { p.shape(rect(-38, -16, 76, 48, 9), '#c97f55', 7); p.fill(rect(-31, -9, 62, 34, 5), '#fff6e4'); p.fill(ellipse(-15, 4, 26, 24), '#ffffff'); p.fill(ellipse(-15, 3, 11, 11), '#ff7f7f'); p.fill(rect(4, -5, 22, 12, 4), '#ffd24a'); p.fill(rect(4, 10, 22, 11, 4), '#8fd87a'); p.line(path('M-12-16Q0-32 12-16'), 7); p.face(-15, 10, 0.4); eyes(p, 1, 5, 15); },
  motes: [(p) => p.fill(ellipse(0, 0, 16, 11), '#ffffff', 0.8), (p) => p.fill(ellipse(0, 0, 9, 9), '#ffffff', 0.7), (p) => p.fill(rect(-6, -4, 12, 8, 2), '#ffe08a')],
});
