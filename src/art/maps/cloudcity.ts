import { ellipse, path, rect, star, type Pen } from '../Pen';
import { ANGRY, cloud, clouds, dots, enrich, floater, ground, hanging, scenery, sky, standing, wings, type MapArt } from './kit';
import { cloudcityExtra } from './props/cloudcity';

const castle = (wall: string, roof: string) => (p: Pen): void => {
  p.fill(rect(-60, -86, 120, 92, 6), wall);
  [[-60, -126], [60, -126], [0, -158]].forEach(([x, y]) => {
    p.fill(rect(x - 22, y, 44, -y + 6, 6), wall);
    p.fill(path(`M${x - 30} ${y + 4}Q${x - 6} ${y - 20} ${x} ${y - 52}Q${x + 6} ${y - 20} ${x + 30} ${y + 4}Z`), roof);
  });
  p.fill(path('M-16 6V-26Q-16-44 0-44Q16-44 16-26V6Z'), roof);
  p.face(0, -76, 1.1);
};
const balloon = (a: string, b: string) => (p: Pen): void => {
  p.line(path('M-18-54L-12-26M18-54L12-26'), 3, '#d9b48f');
  p.fill(rect(-16, -28, 32, 22, 6), '#e8b98a');
  const skin = path('M0-50Q-52-78-52-116Q-50-164 0-164Q50-164 52-116Q52-78 0-50Z');
  p.fill(skin, a);
  p.clip(skin, () => p.fill(ellipse(0, -108, 44, 130), b));
  p.face(0, -112, 0.95);
};
const arch = (p: Pen): void => {
  ['#ffb3c7', '#ffe0a3', '#b9efd2', '#c3d4ff'].forEach((color, i) => p.line(path(`M${-84 + i * 14} 0A${84 - i * 14} ${84 - i * 14} 0 0 1 ${84 - i * 14} 0`), 15, color));
  p.at(-70, 0, 0, 0.5, () => cloud()(p));
  p.at(70, 0, 0, 0.5, () => cloud()(p));
};

/** 9 棉花雲城 */
export const cloudcityArt: MapArt = enrich({
  sky: sky('#b7a6f7', '#ffe3ee', (p) => dots(p, '#ffffff', 0.4, 0.7)),
  layers: [
    clouds('#ffffff', '#f0e4fb'),
    { speed: 0.14, alpha: 0.8, art: scenery(230, [[180, -30, 1, arch], [560, -20, 0.9, balloon('#ffc2d4', '#ffe3ec')], [860, -30, 1.15, arch], [1140, -44, 0.8, balloon('#bfe6ff', '#e6f6ff')], ...[0, 210, 420, 640, 860, 1080].map((x) => [x, 0, 1.5, cloud('#f7ecff', '#eadcf8', null)] as const)]) },
    { speed: 0.32, alpha: 0.85, art: scenery(230, [[160, 0, 1, castle('#fff4fa', '#ff9fbb')], [560, -8, 1.05, balloon('#ffd27d', '#fff0c4')], [900, 0, 1.05, castle('#f6f2ff', '#a99bf0')], ...[60, 300, 470, 700, 1040, 1200].map((x) => [x, 2, 1, cloud('#ffffff', '#f3e8fb', null)] as const)]) },
  ],
  ground: ground({ top: '#ffffff', shade: '#ffe3ef', base: '#f3cfe6', spot: '#e4b6d8', bands: ['#fff6fb', '#b39bf0'], deep: '#e3bfe0', edge: 'wave' }),
  pit: ['#cfe4ff', '#a7c6f7'],
  platform: { base: '#d8c8ff', top: '#ffffff', dot: '#a893e6' },
  looks: {
    low: [
      standing(92, 66, (p) => {
        p.shape(path('M-34 0C-50-4-48-32-30-32C-28-58 14-64 22-40C46-42 48-4 32 0Q0 6-34 0Z'), '#8d94c8');
        p.shine(-10, -42, 16, 7);
        p.face(0, -18, 1, 'mad');
      }),
      standing(74, 78, (p) => {
        p.shape(path('M-28 0Q-40-30-22-50H22Q40-30 28 0Q0 7-28 0Z'), '#ffb0cc');
        p.shape(path('M-26-46L-10-66L0-52L12-70L26-46Z'), '#ffd84f', 6);
        p.face(0, -22, 1, 'mad');
      }),
    ],
    tall: [standing(76, 154, (p) => {
      p.shape(rect(-28, -116, 56, 116, 6), '#fff0f8');
      p.shape(path('M-38-110Q-8-120 0-154Q8-120 38-110Z'), '#a99bf0');
      p.line(path('M-28-34H28M-28-18H28'), 4, '#e6c3dc');
      p.shape(rect(-9, -100, 18, 20, 9), '#ffd84f', 6);
      p.face(0, -56, 1, 'mad');
    })],
    hang: [hanging('#d9b48f', 48, (p) => {
      p.shape(path('M-46 22C-60-10-34-34-18-26C-8-54 38-48 34-18C58-14 54 24 40 26Q0 34-46 22Z'), '#9aa2d6', 9);
      p.shape(path('M-6 26L-14 44H-2L-8 58L16 36H4L10 26Z'), '#ffd84f', 6);
      p.face(0, 0, 1.15, 'mad');
    }), hanging('#d9b48f', 50, (p) => {
      p.shape(path('M34-44A52 52 0 1 0 50 26A42 42 0 0 1 34-44Z'), '#ffe07a', 9);
      p.face(-20, 6, 0.95, 'dizzy');
    })],
    bob: [floater('#ffc2d9', wings('#ffffff'))],
    drop: [standing(74, 76, (p) => {
      p.shape(star(0, -34, 5, 40, 22), ANGRY);
      p.face(0, -32, 0.85, 'mad');
    })],
  },
}, cloudcityExtra);
