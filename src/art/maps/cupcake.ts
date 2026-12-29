import { C, ellipse, path, rect, type Pen } from '../Pen';
import { OBSTACLES } from '../props';
import { clouds, dots, floater, ground, hills, scenery, sky, standing, wings, type MapArt } from './kit';

const cupcake = (icing: string, shade: string, mood: 'smile' | 'sleep') => (p: Pen): void => {
  const cup = path('M-50 0L-60-66H60L50 0Z');
  p.fill(cup, '#ffd9bd');
  p.clip(cup, () => [-40, -14, 12, 38].forEach((x) => p.fill(rect(x, -70, 11, 74), '#ffcdaa')));
  p.fill(ellipse(-34, -78, 74, 64), icing);
  p.fill(ellipse(34, -78, 74, 64), icing);
  p.fill(ellipse(0, -104, 92, 78), icing);
  p.fill(ellipse(-16, -122, 30, 14, -0.4), C.white, 0.45);
  p.fill(ellipse(0, -148, 26, 26), shade);
  p.face(0, -30, 1, mood);
};

const softCream = (p: Pen): void => {
  const cone = path('M-34-70H34L4 0Q0 6-4 0Z');
  p.fill(cone, '#f6cf9c');
  p.clip(cone, () => {
    for (let i = -4; i < 5; i++) p.line(path(`M${i * 16 - 30} 0L${i * 16 + 30}-76M${i * 16 + 30} 0L${i * 16 - 30}-76`), 2.5, '#ecb877');
  });
  p.fill(rect(-46, -92, 92, 32, 16), '#fff6ea');
  p.fill(rect(-36, -118, 72, 34, 17), '#fffaf3');
  p.fill(rect(-24, -142, 48, 32, 16), '#fff6ea');
  p.fill(path('M-13-134Q-8-158 8-166Q4-152 14-134Z'), '#fffaf3');
};

const candyTree = (color: string) => (p: Pen): void => {
  p.fill(rect(-4, -70, 8, 74, 4), '#f4fffb');
  p.fill(ellipse(0, -88, 58, 58), color);
  p.line(path('M0-108C20-108 22-74 2-70C-14-68-18-88-6-92'), 5, C.white, 0.6);
};

/** 1 杯子蛋糕丘 */
export const cupcakeArt: MapArt = {
  sky: sky('#6fd0fa', '#e2f9ff', (p) => dots(p, C.white, 0.28)),
  layers: [
    clouds(),
    hills('#c9f3e4', '#aeebd4', [[330, -76, 0.8, candyTree('#ffc9d9')], [770, -84, 0.95, candyTree('#d9ccff')], [1240, -66, 0.75, candyTree('#ffe7a3')]]),
    {
      speed: 0.32, alpha: 0.72,
      art: scenery(220, [
        [130, 6, 1.1, cupcake('#ffc3d6', '#ff94b2', 'smile')], [400, 6, 1, softCream], [640, 6, 0.95, cupcake('#d8caff', '#b49cff', 'sleep')],
        [900, 6, 1.15, cupcake('#ffe3a6', '#ffb45e', 'smile')], [1130, 6, 0.85, softCream],
      ]),
    },
  ],
  ground: ground({ top: C.white, shade: '#e3f3ff', base: C.cake, spot: C.cakeDark, bands: ['#fff1dc', '#f2768c'], deep: '#eb935a', edge: 'drip' }),
  pit: ['#8fdcf7', '#6cc6ee'],
  platform: { base: '#e8ad66', top: '#f7cb8e', dot: '#bd7a3c' },
  looks: {
    low: [{ art: OBSTACLES.pudding, scale: 0.92, dy: 2 }, { art: OBSTACLES.thornCandy, scale: 0.8, dy: 4 }],
    tall: [{ art: OBSTACLES.gummyStack, scale: 0.95, dy: 2 }, { art: OBSTACLES.chocoTower, scale: 0.92, dy: 2 }],
    hang: [{ art: OBSTACLES.lollipop, lift: 57 }, { art: OBSTACLES.donut, lift: 61 }],
    bob: [floater(C.pink, wings(C.white))],
    drop: [standing(76, 70, (p) => {
      p.shape(ellipse(0, -32, 66, 64), C.pink);
      p.line(path('M4-62Q10-80 24-84'), 6);
      p.shine(-15, -48, 16, 8);
      p.face(0, -28, 1, 'mad');
    })],
  },
};
