import { C, ellipse, path, rect, star, type Pen } from '../Pen';
import { ANGRY, clouds, dots, enrich, floater, ground, hanging, hills, scenery, sky, standing, wings, type MapArt } from './kit';
import { volcanoExtra } from './props/volcano';

const volcano = (p: Pen): void => {
  p.fill(path('M-150 10L-46-170Q0-150 46-170L150 10Z'), '#9a5a4e');
  p.fill(path('M-46-170Q0-150 46-170L62-140Q48-104 36-134Q24-84 6-128Q-8-96-20-132Q-36-100-62-140Z'), '#ff8a4c');
  p.fill(ellipse(-20, -196, 70, 46), '#ffd9c2', 0.8);
  p.fill(ellipse(24, -214, 54, 40), '#ffd9c2', 0.6);
  p.face(0, -60, 1.3, 'sleep');
};
const chocoRock = (p: Pen): void => {
  p.fill(path('M-60 6L-48-50L-20-78L22-70L52-36L62 6Z'), '#8a5045');
  p.fill(path('M-44-48L-18-72L4-52L-20-34Z'), '#a96a5b');
};
const fondue = (p: Pen): void => {
  p.fill(path('M-50-56H50Q48 6 0 6Q-48 6-50-56Z'), '#ffb08a');
  p.fill(ellipse(0, -56, 104, 24), '#7a4238');
  p.fill(rect(16, -128, 6, 76, 3), '#ffe3c4');
  p.fill(ellipse(19, -130, 28, 28), '#ff7f8f');
  p.face(0, -28, 1);
};

/** 8 巧克力火山 */
export const volcanoArt: MapArt = enrich({
  sky: sky('#7a3550', '#ffb487', (p) => dots(p, '#ffcf8a', 0.45, 0.45, 36)),
  layers: [
    clouds('#e9a6a0', '#d98a8c', 0.75),
    hills('#b86a62', '#a55b56', [[330, -6, 0.9, volcano], [980, -10, 1, volcano]]),
    { speed: 0.32, alpha: 0.85, art: scenery(230, [[130, 6, 1.2, chocoRock], [390, 6, 1, fondue], [660, 6, 1.4, chocoRock], [900, 6, 1.05, fondue], [1130, 6, 1.1, chocoRock]]) },
  ],
  ground: ground({ top: '#7a4238', shade: '#a5665a', base: '#e8a06c', spot: '#d28652', bands: ['#ff8a4c', '#ffcf6b'], deep: '#c97a4a', edge: 'drip' }),
  pit: ['#ff9a4c', '#f2603f'],
  platform: { base: '#8a5045', top: '#c98a72', dot: '#5e332b' },
  looks: {
    low: [
      standing(76, 80, (p) => {
        p.shape(path('M-30 0Q-44-28-22-46Q-22-34-12-34Q-14-60 6-76Q4-56 20-46Q40-30 30 0Q0 9-30 0Z'), '#ff7a3c');
        p.fill(path('M-18 0Q-22-20-6-30Q-2-20 8-26Q22-14 18 0Q0 5-18 0Z'), '#ffd166');
        p.face(0, -14, 0.8, 'mad');
      }),
      standing(86, 60, (p) => {
        const slab = rect(-40, -52, 80, 52, 8);
        p.shape(slab, '#a9604a');
        p.clip(slab, () => p.line(path('M-14-60V6M14-60V6M-46-26H46'), 4, '#85452f'));
        p.fill(ellipse(0, -26, 52, 32), '#c4795f');
        p.face(0, -27, 0.95, 'mad');
      }),
    ],
    tall: [standing(74, 152, (p) => {
      p.shape(path('M-32 0L-22-110Q0-120 22-110L32 0Q0 8-32 0Z'), '#94564a');
      p.shape(path('M-24-108Q-34-150 0-150Q34-150 24-108Q18-84 10-106Q2-80-6-104Q-14-86-24-108Z'), '#ff8a4c', 6);
      p.shine(-8, -134, 12, 6);
      p.face(0, -52, 1.05, 'mad');
    })],
    hang: [hanging('#85452f', 54, (p) => {
      p.shape(path('M-50-36H50Q46 0 30 2Q28 34 12 32Q8 54-4 52Q-14 50-14 28Q-34 30-34 0Q-48-6-50-36Z'), '#8a4c3c', 9);
      p.shine(-22, -24, 24, 8, 0);
      p.face(0, -10, 1.05, 'mad');
    }), hanging('#85452f', 48, (p) => {
      p.shape(star(0, 0, 8, 58, 42), ANGRY, 9);
      p.fill(ellipse(0, 0, 66, 60), '#ff8a7a');
      p.face(0, 2, 1.1, 'dizzy');
    })],
    bob: [floater('#ff7a5c', wings('#ffcf6b'))],
    drop: [standing(70, 78, (p) => {
      p.shape(path('M-18-54Q-20-74-6-84Q-6-72 4-70Q10-80 20-78Q14-66 20-54Z'), C.yellow, 6);
      p.shape(ellipse(0, -28, 62, 58), '#7d4538');
      p.line(path('M-22-42L-10-34L-14-22M18-44L12-34'), 4, '#ff8a4c');
      p.face(0, -24, 0.95, 'mad');
    })],
  },
}, volcanoExtra);
