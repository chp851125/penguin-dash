import { ellipse, path, rect, star, type Pen } from '../Pen';
import { ANGRY, dots, enrich, floater, ground, hanging, hills, scenery, sky, standing, stars, type MapArt } from './kit';
import { galaxyExtra } from './props/galaxy';

const planet = (color: string, stripe: string, ring: string) => (p: Pen): void => {
  const ball = ellipse(0, -70, 112, 112);
  p.fill(ball, color);
  p.clip(ball, () => [-104, -70, -34].forEach((y) => p.fill(rect(-70, y, 140, 12), stripe)));
  p.line(path('M-76-50Q0-10 80-88'), 10, ring);
  p.face(0, -76, 1.2);
};
const crystal = (color: string, light: string) => (p: Pen): void => {
  p.fill(path('M-46 6L-54-40L-36-62L-18-40V6Z'), color);
  p.fill(path('M46 6L54-54L36-80L18-54V6Z'), color);
  p.fill(path('M-24 6V-92L0-128L24-92V6Z'), light);
  p.face(0, -48, 0.9, 'sleep');
};
const rocket = (p: Pen): void => {
  p.fill(path('M-24-30L-46 2H-20ZM24-30L46 2H20Z'), '#ff7fa5');
  p.fill(path('M-26-8Q-34-96 0-140Q34-96 26-8Z'), '#fff4fa');
  p.fill(path('M-15-116Q-8-130 0-140Q8-130 15-116Q0-108-15-116Z'), '#ff7fa5');
  p.fill(path('M-14-6L0 24L14-6Z'), '#ffcf5e');
  p.face(0, -66, 0.95);
};

/** 10 彩虹銀河 */
export const galaxyArt: MapArt = enrich({
  sky: sky('#8f8ad8', '#efd6f2', (p) => {
    [['#ff8fb5', 0], ['#ffcf7a', 22], ['#8ff0c8', 44], ['#86c5ff', 66]].forEach(([color, d]) => p.line(path(`M-40 ${230 + (d as number)}Q420 ${10 + (d as number)} 1000 ${190 + (d as number)}`), 24, color as string, 0.2));
    // 整片夜空又深又亮點多會刺眼，所以用黃昏的淡紫色，星星也少一點
    stars(p, 26, '#fff3d6');
    dots(p, '#ffffff', 0.08, 2.4, 10);
  }),
  layers: [
    hills('#a59ce0', '#b3a9e8', [[320, -40, 1.05, crystal('#958be0', '#b0a8f0')], [780, -96, 0.9, planet('#a996ea', '#bcabf2', '#dccfff')], [1220, -36, 0.9, crystal('#958be0', '#b0a8f0')]]),
    { speed: 0.32, alpha: 0.88, art: scenery(230, [[130, -36, 1.05, planet('#ff9fb8', '#ffc0d0', '#ffe39a')], [400, 6, 1, crystal('#5fc9d6', '#a4f0ee')], [650, -10, 1.05, rocket], [900, -30, 0.95, planet('#7fd8c8', '#a8ecdd', '#ffb0c8')], [1130, 6, 1.1, crystal('#d08af0', '#efc0ff')]]) },
  ],
  ground: ground({ top: '#ff9fd0', shade: '#ffd3ea', base: '#8b7ad0', spot: '#7c6bc4', bands: ['#ffcf7a', '#8ff0c8'], deep: '#86c5ff', edge: 'drip' }),
  pit: ['#4b4390', '#322b6b'],
  platform: { base: '#7fd8f0', top: '#e3fbff', dot: '#4aa8cc' },
  looks: {
    low: [
      standing(84, 72, (p) => {
        p.shape(path('M-36-14Q-40-58 0-60Q40-58 36-14Q30 2 18-8Q8 4 0-6Q-8 4-18-8Q-30 2-36-14Z'), '#7fe0a8');
        p.line(path('M-16-58L-22-70M16-58L22-70'), 6);
        [[-22, -72], [22, -72]].forEach(([x, y]) => p.shape(ellipse(x, y, 11, 11), '#ffcf5e', 5));
        p.face(0, -30, 1, 'mad');
      }),
      standing(84, 74, (p) => {
        p.shape(path('M-36-4L-42-36L-20-62L14-66L38-42L36-8L12 4H-18Z'), '#a08ae8');
        [[-20, -46, 13], [18, -52, 10], [24, -14, 9]].forEach(([x, y, r]) => p.fill(ellipse(x, y, r, r), '#8069cc'));
        p.face(0, -26, 1, 'mad');
      }),
    ],
    tall: [standing(72, 156, (p) => {
      p.shape(path('M-28 0V-104L0-150L28-104V0Q0 7-28 0Z'), '#8fe8f0');
      p.line(path('M0-146V-108L-24-100M0-108L24-100'), 4, '#ffffff', 0.8);
      p.face(0, -56, 1.05, 'mad');
    })],
    hang: [hanging('#c9b8ff', 46, (p) => {
      p.shape(ellipse(0, -8, 62, 56), '#c8f6ff', 8);
      p.shape(path('M-60 12Q-56-14 0-14Q56-14 60 12Q50 36 0 38Q-50 36-60 12Z'), '#ff8fb5', 9);
      [-36, 0, 36].forEach((x) => p.fill(ellipse(x, 28, 10, 7), '#ffe39a'));
      p.face(0, 8, 1.1, 'mad');
    }), hanging('#c9b8ff', 52, (p) => {
      p.shape(ellipse(0, 0, 98, 98), '#ffb35c', 9);
      p.clip(ellipse(0, 0, 98, 98), () => [-30, 24].forEach((y) => p.fill(rect(-60, y, 120, 11), '#ffd08f')));
      p.line(path('M-62 18Q0 50 64-20'), 14);
      p.line(path('M-62 18Q0 50 64-20'), 7, '#ffe9a8');
      p.face(0, -6, 1.1, 'dizzy');
    })],
    bob: [floater('#ff8fd0', (p) => {
      p.shape(star(0, -26, 8, 38, 28), ANGRY, 6);
    })],
    drop: [standing(72, 86, (p) => {
      p.shape(path('M-26-34Q-34-70-14-92Q-10-76 0-74Q6-90 20-92Q34-66 26-34Z'), '#8fd0ff', 6);
      p.shape(ellipse(0, -28, 60, 56), '#ffd84f');
      p.face(0, -26, 1, 'mad');
    })],
  },
}, galaxyExtra);
