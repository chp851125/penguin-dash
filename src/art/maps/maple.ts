import { ellipse, path, rect, star, type Pen } from '../Pen';
import { clouds, dots, enrich, floater, ground, hanging, hills, scenery, sky, standing, wings, type MapArt } from './kit';
import { mapleExtra } from './props/maple';

const mapleTree = (leaf: string, light: string) => (p: Pen): void => {
  p.fill(path('M-11 4L-8-84H8L11 4Z'), '#c99a75');
  p.fill(star(0, -118, 9, 66, 48), leaf);
  p.fill(ellipse(-16, -138, 36, 18, -0.4), light, 0.7);
  p.face(0, -110, 0.95, 'sleep');
};
const mesa = (color: string, stripe: string) => (p: Pen): void => {
  const rock = path('M-84 6L-66-118Q-60-132-40-132H34Q54-132 60-118L84 6Z');
  p.fill(rock, color);
  p.clip(rock, () => [-96, -58, -20].forEach((y) => p.fill(rect(-90, y, 180, 12), stripe)));
};
const syrup = (p: Pen): void => {
  p.fill(path('M-30 4Q-44-52-14-80V-104H14V-80Q44-52 30 4Z'), '#f7b765');
  p.fill(rect(-17, -118, 34, 16, 6), '#fff1dc');
  p.fill(rect(-26, -54, 52, 40, 8), '#fff6e4');
  p.face(0, -36, 0.85);
};

/** 4 楓糖峽谷 */
export const mapleArt: MapArt = enrich({
  sky: sky('#ffb27a', '#fff0cf', (p) => {
    p.fill(ellipse(220, 130, 96, 96), '#fff6d8', 0.9);
    dots(p, '#ffe2a8', 0.5, 0.7);
  }),
  layers: [
    clouds('#fff4e4', '#ffdcb8', 0.9),
    hills('#f7c79b', '#f2b27e', [[300, -20, 1.1, mesa('#f0b283', '#f9cda3')], [760, -26, 0.9, mesa('#f0b283', '#f9cda3')], [1180, -20, 1, mesa('#eda877', '#f7c597')]]),
    { speed: 0.32, alpha: 0.78, art: scenery(230, [[120, 6, 1.1, mapleTree('#f2784b', '#ffb38a')], [370, 6, 0.95, syrup], [620, 6, 1.1, mapleTree('#f7a83e', '#ffd993')], [880, 6, 1, mapleTree('#e8623f', '#ffa27f')], [1110, 6, 0.9, syrup]]) },
  ],
  ground: ground({ top: '#f5a34a', shade: '#ffd08a', base: '#c96f47', spot: '#ad5836', bands: ['#f7c79b', '#8f4429'], deep: '#b25c39', edge: 'drip' }),
  pit: ['#8a4a35', '#5e2f27'],
  platform: { base: '#c98350', top: '#f7b765', dot: '#8f4f2c' },
  looks: {
    low: [
      standing(88, 72, (p) => {
        p.shape(path('M-40-18C-44-48-26-58 0-58C26-58 44-48 40-18Q34 4 0 4Q-34 4-40-18Z'), '#ff9a3c');
        p.line(path('M-18-54Q-24-26-16 0M18-54Q24-26 16 0'), 4, '#e07a20');
        p.shape(path('M-6-56Q-8-72 6-76L12-70Q4-66 6-56Z'), '#7fb85c', 6);
        p.face(0, -26, 1, 'mad');
      }),
      standing(84, 74, (p) => {
        p.shape(path('M-38 0L-30-46L-8-64L22-56L38-24L36 0Q0 8-38 0Z'), '#b8735a');
        p.fill(path('M-28-44L-8-60L4-46L-14-34Z'), '#d9977c');
        p.face(2, -24, 1, 'mad');
      }),
    ],
    tall: [standing(80, 156, (p) => {
      [0, -36, -72, -108].forEach((y, i) => {
        p.shape(ellipse((i % 2) * 6 - 3, y - 18, 72 - i * 4, 40), '#f0b56a');
        p.fill(ellipse((i % 2) * 6 - 3, y - 27, 60 - i * 4, 14), '#fbd79c');
      });
      p.shape(path('M-26-138Q-28-154 0-154Q28-154 26-138Q24-122 14-132Q6-114-4-130Q-16-120-26-138Z'), '#a8562c', 6);
      p.face(0, -60, 1.05, 'mad');
    }), standing(70, 150, (p) => {
      p.shape(path('M-24 0V-128Q-24-148 0-148Q24-148 24-128V0Q0 7-24 0Z'), '#6fae6a');
      p.shape(path('M24-60H36Q44-60 44-70V-88'), '#6fae6a', 7);
      p.line(path('M-10-130V-108M10-120V-96M-10-30V-12M10-26V-8'), 4, '#a6d99c');
      p.face(0, -76, 1, 'mad');
    })],
    hang: [hanging('#8f5a34', 48, (p) => {
      p.shape(star(0, 0, 7, 58, 40), '#f2603f', 9);
      p.shine(-16, -26, 18, 9);
      p.face(0, 4, 1.15, 'mad');
    }), hanging('#8f5a34', 46, (p) => {
      p.shape(path('M-40-24Q-46 40 0 44Q46 40 40-24Z'), '#f7b765', 9);
      p.shape(rect(-46, -40, 92, 20, 10), '#fff1dc', 7);
      p.shape(path('M-20-22Q-20 6-10-2Q-4 14 4-4Q14 2 14-22Z'), '#c46a2c', 5);
      p.face(0, 18, 1, 'dizzy');
    })],
    bob: [floater('#e98b52', wings('#ffd993'))],
    drop: [standing(72, 72, (p) => {
      p.shape(path('M-34-10L-28-48L-2-64L26-52L36-18L20 2H-20Z'), '#a9634c');
      p.fill(path('M-24-44L-2-58L6-42Z'), '#cf8b72');
      p.face(0, -26, 0.95, 'mad');
    })],
  },
}, mapleExtra);
