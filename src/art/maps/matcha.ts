import { ellipse, path, rect, type Pen } from '../Pen';
import { clouds, dots, enrich, floater, ground, hanging, hills, scenery, sky, standing, wings, type MapArt } from './kit';
import { matchaExtra } from './props/matcha';

const roundTree = (leaf: string, light: string) => (p: Pen): void => {
  p.fill(path('M-13 4L-9-80H9L13 4Z'), '#d6b48c');
  p.fill(ellipse(-32, -98, 84, 76), leaf);
  p.fill(ellipse(32, -98, 84, 76), leaf);
  p.fill(ellipse(0, -134, 96, 84), leaf);
  p.fill(ellipse(-18, -150, 40, 20, -0.4), light, 0.7);
  p.face(0, -104, 1, 'smile');
};
const pine = (leaf: string) => (p: Pen): void => {
  p.fill(rect(-7, -30, 14, 34, 4), '#cfae88');
  [[0, 56], [-38, 46], [-74, 34]].forEach(([y, w]) => p.fill(path(`M${-w} ${y - 24}Q0 ${y - 8} ${w} ${y - 24}L6 ${y - 84}Q0 ${y - 92}-6 ${y - 84}Z`), leaf));
};
const dango = (p: Pen): void => {
  p.fill(rect(-3, -150, 6, 154, 3), '#e6cfa4');
  ['#ffc7d8', '#fffaf0', '#bfe39a'].forEach((color, i) => p.fill(ellipse(0, -126 + i * 36, 42, 40), color));
};
const leaf = (x: number, y: number, r: number, color: string) => (p: Pen): void => p.at(x, y, r, 1, () => p.shape(path('M0 0Q-14-16 0-32Q14-16 0 0Z'), color, 5));

/** 2 抹茶森林 */
export const matchaArt: MapArt = enrich({
  sky: sky('#a6e4c9', '#fbfbe0', (p) => dots(p, '#fffbd0', 0.5, 0.8)),
  layers: [
    clouds('#fffef2', '#e9f5d6', 0.9),
    hills('#cdeaa9', '#b2dd8c', [[330, -58, 0.9, pine('#a5d88f')], [430, -66, 0.7, pine('#b4e09c')], [760, -80, 0.95, pine('#a5d88f')], [1230, -60, 0.8, pine('#b4e09c')]]),
    { speed: 0.32, alpha: 0.75, art: scenery(230, [[130, 6, 1.1, roundTree('#8fcf7c', '#d3f2b6')], [380, 6, 0.95, dango], [620, 6, 1, roundTree('#a8d975', '#e2f7ba')], [860, 6, 1.1, pine('#7cc48a')], [1090, 6, 1.05, roundTree('#83c98e', '#cdf0c3')]]) },
  ],
  ground: ground({ top: '#8fd467', shade: '#c0ec8f', base: '#b98a5e', spot: '#9c6f47', bands: ['#e8d3a8', '#7fb85c'], deep: '#a5764c', edge: 'tuft' }),
  pit: ['#6f9f7c', '#4f7f66'],
  platform: { base: '#a9754a', top: '#97d86d', dot: '#7f5433' },
  looks: {
    low: [
      standing(84, 74, (p) => {
        p.shape(path('M-14 0Q-17-26-12-34H12Q17-26 14 0Q0 6-14 0Z'), '#fff1dc', 7);
        p.shape(path('M-40-28C-42-60-20-74 0-74C20-74 42-60 40-28Q0-16-40-28Z'), '#f2705f');
        [[-20, -50, 13], [10, -60, 11], [24, -40, 12]].forEach(([x, y, r]) => p.fill(ellipse(x, y, r, r), '#fff1dc'));
        p.face(0, -40, 0.85, 'mad');
      }, 0.95),
      standing(84, 64, (p) => {
        p.shape(path('M-38 0C-46-36-26-58 0-58C26-58 46-36 38 0Q0 8-38 0Z'), '#79c267');
        [[-24, -44, 0.4], [2, -56, 0], [26, -42, -0.4]].forEach(([x, y, r]) => p.at(x, y, r, 1, () => p.shape(path('M-6 4L0-14L6 4Z'), '#fff6c9', 5)));
        p.face(0, -24, 1, 'mad');
      }),
    ],
    tall: [standing(74, 150, (p) => {
      p.shape(path('M-28 0L-26-134Q0-146 26-134L28 0Q0 8-28 0Z'), '#b98357');
      p.shape(ellipse(0, -136, 54, 22), '#f1d6a6', 6);
      p.line(ellipse(0, -136, 28, 10), 3.5, '#c79a63');
      p.line(path('M-14-104V-86M12-34V-14M-16-30V-12'), 5, '#8e5e39');
      p.face(0, -66, 1.05, 'mad');
      leaf(26, -110, 0.9, '#8fd467')(p);
    })],
    hang: [hanging('#7fb85c', 46, (p) => {
      p.shape(path('M-46 34C-54-12-26-46 0-46C26-46 54-12 46 34Q32 50 22 36Q10 52 0 38Q-10 52-22 36Q-32 50-46 34Z'), '#5fae72', 9);
      p.shine(-22, -24, 20, 9);
      p.face(0, 2, 1.2, 'mad');
    }), hanging('#c79a63', 50, (p) => {
      p.shape(ellipse(0, 6, 96, 86), '#ffcf5e', 9);
      p.clip(ellipse(0, 6, 96, 86), () => [-14, 34].forEach((y) => p.fill(rect(-60, y, 120, 11), '#e79b33')));
      p.fill(ellipse(0, 10, 60, 34), '#ffe49a');
      p.face(0, 8, 1, 'mad');
    })],
    bob: [floater('#ffd451', (p) => {
      wings('#e9fbff')(p);
      p.line(path('M-10-50L-16-64M10-50L16-64'), 4);
    })],
    drop: [standing(70, 70, (p) => {
      p.shape(path('M-30-30Q-28 0 0 4Q28 0 30-30Z'), '#d79a5b');
      p.shape(path('M-36-30Q-34-58 0-58Q34-58 36-30Q0-20-36-30Z'), '#94663f');
      p.line(path('M0-58V-68'), 7);
      p.face(0, -18, 0.8, 'mad');
    })],
  },
}, matchaExtra);
