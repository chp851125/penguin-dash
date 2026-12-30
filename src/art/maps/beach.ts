import { ellipse, path, rect, star, type Pen } from '../Pen';
import { ANGRY, clouds, enrich, floater, ground, hanging, scenery, sky, standing, wings, wrap, TILE, type MapArt } from './kit';
import { beachExtra } from './props/beach';

const palm = (p: Pen): void => {
  p.line(path('M0 4Q14-60-2-128'), 15, '#e3bd8c');
  [[-70, -140, -58, -96], [-58, -176, -40, -150], [58, -176, 40, -150], [70, -140, 58, -96]].forEach(([x, y, ex, ey]) => p.fill(path(`M-2-126Q${x} ${y} ${ex * 1.3} ${ey}Q${x * 0.6} ${y + 32}-2-126Z`), '#86d9a4'));
  p.fill(ellipse(-10, -118, 20, 20), '#c99763');
  p.fill(ellipse(10, -116, 20, 20), '#d6a874');
};
const parasol = (color: string) => (p: Pen): void => {
  p.fill(rect(-3, -120, 6, 124, 3), '#fff8ea');
  p.fill(path('M-70-92Q-60-150 0-152Q60-150 70-92Q52-104 35-92Q18-104 0-92Q-18-104-35-92Q-52-104-70-92Z'), color);
  p.fill(path('M-18-98Q-16-146 0-152Q16-146 18-98Q0-104-18-98Z'), '#ffffff', 0.7);
};
const sodaBottle = (p: Pen): void => {
  p.fill(path('M-26 4V-78Q-26-96-12-106V-134H12V-106Q26-96 26-78V4Z'), '#b8f0ee');
  p.fill(rect(-14, -142, 28, 12, 5), '#ff9fb4');
  p.fill(rect(-26, -70, 52, 44), '#ffffff', 0.8);
  p.face(0, -50, 0.9);
};
const sail = (p: Pen): void => {
  p.fill(path('M-34 0H34L22 18H-22Z'), '#ffb29a');
  p.fill(path('M-3-6V-78L-36-6Z'), '#ffffff');
  p.fill(path('M4-6V-64L32-6Z'), '#ffe1a6');
};

/** 3 汽水海灘 */
export const beachArt: MapArt = enrich({
  sky: sky('#4fc4f2', '#fff3d6', (p) => {
    p.fill(ellipse(740, 110, 110, 110), '#fff2b0', 0.9);
    p.fill(ellipse(740, 110, 150, 150), '#fff2b0', 0.35);
  }),
  layers: [
    clouds(),
    {
      speed: 0.1,
      art: { w: TILE, h: 150, ox: 0, oy: 140, draw: (p) => {
        p.fill(rect(0, -112, TILE, 160), '#7ad9ea');
        p.fill(rect(0, -70, TILE, 120), '#9be6ee');
        for (let i = 0; i < 16; i++) wrap(p, i * 80 + 20, -96 + (i % 3) * 26, 1, () => p.line(path('M-18 0Q-9-7 0 0Q9 7 18 0'), 4, '#ffffff', 0.7));
        wrap(p, 300, -108, 0.8, () => sail(p));
        wrap(p, 930, -104, 1, () => sail(p));
      } },
    },
    { speed: 0.32, alpha: 0.8, art: scenery(230, [[110, 6, 1.1, palm], [360, 6, 1, parasol('#ff9fb4')], [600, 6, 0.9, sodaBottle], [840, 6, 1.2, palm], [1080, 6, 1.05, parasol('#8fd3f5')]]) },
  ],
  ground: ground({ top: '#fff0c4', shade: '#fffbe6', base: '#f3cd88', spot: '#e4b56a', bands: ['#fff6db', '#6fd6e4'], deep: '#e9bd74', edge: 'wave' }),
  pit: ['#5fd0ea', '#38a9d6'],
  platform: { base: '#d69a5e', top: '#f2c78c', dot: '#a86f3a' },
  looks: {
    low: [
      standing(96, 66, (p) => {
        [-1, 1].forEach((s) => {
          p.line(path(`M${s * 24}-14L${s * 42} 0M${s * 26}-24L${s * 44}-14`), 7);
          p.shape(ellipse(s * 38, -44, 28, 24, s * 0.5), '#ff7a5c', 7);
        });
        p.shape(ellipse(0, -24, 64, 46), '#ff7a5c');
        p.shine(-14, -38, 14, 6);
        p.face(0, -24, 0.95, 'mad');
      }),
      standing(84, 78, (p) => {
        p.shape(star(0, -36, 5, 42, 24), ANGRY);
        [[0, -64], [-24, -44], [24, -44]].forEach(([x, y]) => p.fill(ellipse(x, y, 6, 6), '#ff9a8a'));
        p.face(0, -34, 0.85, 'mad');
      }, 0.95),
    ],
    tall: [standing(70, 150, (p) => {
      const cup = path('M-32-118H32L24 0Q0 7-24 0Z');
      p.line(path('M8-118L18-160H32'), 10);
      p.line(path('M8-118L18-160H32'), 5, '#ff6f91');
      p.shape(cup, '#bff3f2');
      p.clip(cup, () => {
        p.fill(rect(-40, -88, 80, 100), '#59cfe0');
        [[-12, -20], [10, -34], [-6, -78], [14, -82]].forEach(([x, y]) => p.fill(ellipse(x, y, 9, 9), '#ffffff', 0.6));
      });
      p.face(0, -56, 1.1, 'mad');
    })],
    hang: [hanging('#e3bd8c', 50, (p) => {
      p.shape(ellipse(0, 0, 100, 100), '#ffffff', 9);
      p.clip(ellipse(0, 0, 100, 100), () => ['#ff6f91', '#ffcf3a', '#4fc4f2'].forEach((c, i) => p.at(0, 0, (i * Math.PI * 2) / 3, 1, () => p.fill(path('M0 0L-26-70H26Z'), c))));
      p.fill(ellipse(0, 6, 62, 40), '#ffffff');
      p.face(0, 4, 1.05, 'dizzy');
    }), hanging('#8a6a4a', 48, (p) => {
      p.shape(path('M-50 20C-50-30-24-48 0-48C24-48 50-30 50 20Z'), '#b48cff', 9);
      [-34, -12, 12, 34].forEach((x) => p.line(path(`M${x} 26Q${x + 8} 36 ${x} 46`), 9, '#8d63e0'));
      p.shape(rect(-54, 10, 108, 18, 9), '#cdb2ff', 7);
      p.face(0, -10, 1.05, 'mad');
    })],
    bob: [floater('#ffffff', (p) => {
      wings('#dbe9f5')(p);
      p.shape(path('M20-30L38-24L20-18Z'), '#ffa032', 5);
    })],
    drop: [standing(66, 68, (p) => {
      p.shape(ellipse(0, -30, 64, 62), '#9a6a43');
      p.line(path('M-18-46Q-6-54 8-50M-22-10Q-10-2 4-4'), 4, '#c4946a');
      p.face(0, -28, 1, 'mad');
    })],
  },
}, beachExtra);
