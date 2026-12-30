import { C, ellipse, path, rect, star, type Pen } from '../Pen';
import { ANGRY, enrich, floater, ground, hanging, scenery, sky, stars, standing, wings, wrap, TILE, type MapArt } from './kit';
import { nightExtra } from './props/night';

const house = (wall: string, roof: string) => (p: Pen): void => {
  p.fill(rect(-54, -110, 108, 114, 8), wall);
  p.fill(path('M-68-104L0-160L68-104Z'), roof);
  [[-28, -78], [14, -78], [-28, -38]].forEach(([x, y]) => p.fill(rect(x, y, 22, 24, 6), '#ffe08a'));
  p.fill(rect(12, -40, 28, 44, 8), roof);
};
const stall = (a: string) => (p: Pen): void => {
  p.fill(rect(-66, -60, 132, 64, 6), '#8a5fb0');
  p.fill(rect(-60, -96, 6, 100), '#c9a6e6');
  p.fill(rect(54, -96, 6, 100), '#c9a6e6');
  for (let i = 0; i < 6; i++) p.fill(path(`M${-78 + i * 26}-118H${-52 + i * 26}V-92Q${-65 + i * 26}-78 ${-78 + i * 26}-92Z`), i % 2 ? '#fff1dc' : a);
  p.face(0, -34, 1.05);
};
const lantern = (color: string) => (p: Pen): void => {
  p.fill(ellipse(0, 26, 62, 56), color, 0.25);
  p.fill(ellipse(0, 26, 40, 38), color);
  p.fill(rect(-9, 4, 18, 6, 2), '#fff1dc');
  p.fill(rect(-9, 42, 18, 6, 2), '#fff1dc');
};

/** 6 糖果夜市 */
export const nightArt: MapArt = enrich({
  sky: sky('#2b2a6b', '#8b5fb8', (p) => {
    stars(p);
    p.fill(path('M712 56A48 48 0 1 0 748 122A40 40 0 0 1 712 56Z'), '#ffeeb0');
  }),
  layers: [
    { speed: 0.14, art: scenery(200, [[90, 6, 1, house('#5a4a9c', '#473a86')], [260, 6, 0.8, house('#6553a8', '#4f4190')], [430, 6, 1.1, house('#5a4a9c', '#473a86')], [620, 6, 0.85, house('#6553a8', '#4f4190')], [800, 6, 1, house('#5a4a9c', '#473a86')], [980, 6, 0.8, house('#6553a8', '#4f4190')], [1150, 6, 1.05, house('#5a4a9c', '#473a86')]]) },
    { speed: 0.32, alpha: 0.85, art: scenery(200, [[160, 6, 1.05, stall('#ff7fa5')], [560, 6, 1, stall('#6fd6c8')], [960, 6, 1.1, stall('#ffc85c')]]) },
    { speed: 0.22, top: 118, art: { w: TILE, h: 100, ox: 0, oy: 0, draw: (p) => {
      for (let i = 0; i < 4; i++) wrap(p, i * 320, 0, 1, () => p.line(path('M0 6Q160 40 320 6'), 3, '#c9a6e6', 0.8));
      ['#ff8fae', '#ffd166', '#7fe0d0', '#c7a6ff', '#ff8fae', '#ffd166', '#7fe0d0', '#c7a6ff'].forEach((color, i) => wrap(p, i * 160 + 80, 17, 1, () => lantern(color)(p)));
    } } },
  ],
  ground: ground({ top: '#a884e0', shade: '#d3bbff', base: '#5d4a9e', spot: '#4c3b88', bands: ['#ffcf6b', '#ff7fa5'], deep: '#4a3a86', edge: 'brick' }),
  pit: ['#2f2a68', '#1d1a4a'],
  platform: { base: '#ff8fae', top: '#ffd3df', dot: '#d9557e' },
  looks: {
    low: [
      standing(80, 76, (p) => {
        p.shape(path('M-32-44H32L25 0Q0 6-25 0Z'), '#ffffff');
        p.clip(path('M-32-44H32L25 0Q0 6-25 0Z'), () => [-26, -2, 22].forEach((x) => p.fill(rect(x, -46, 10, 52), '#ff5f6e')));
        [[-22, -52], [0, -62], [22, -52]].forEach(([x, y]) => p.shape(ellipse(x, y, 28, 24), '#fff3c4', 6));
        p.fill(ellipse(0, -20, 46, 26), '#ffffff');
        p.face(0, -22, 0.85, 'mad');
      }),
      standing(92, 66, (p) => {
        p.shape(path('M-42-20C-42-52 42-52 42-20Q42 2 0 2Q-42 2-42-20Z'), '#e9a458');
        p.shape(path('M-44-26Q-36-54 0-54Q36-54 44-26Q30-14 20-26Q8-12-4-26Q-16-12-26-26Q-34-16-44-26Z'), '#8d4a2a', 6);
        [[-14, -42], [10, -44], [26, -34]].forEach(([x, y]) => p.fill(rect(x, y, 10, 4, 2), '#9be36f'));
        p.face(0, -12, 0.85, 'mad');
      }),
    ],
    tall: [standing(66, 156, (p) => {
      p.shape(rect(-6, -158, 12, 160, 5), '#e8c48c', 7);
      [['#ff5566', -34], ['#ff7a5c', -78], ['#ff5566', -122]].forEach(([color, y], i) => {
        p.shape(ellipse(0, y as number, 56 - i * 3, 48), color as string);
        p.shine(-12, (y as number) - 12, 14, 7);
      });
      p.face(0, -76, 1, 'mad');
    })],
    hang: [hanging('#c9a6e6', 50, (p) => {
      p.shape(ellipse(0, 0, 104, 88), '#ff6a5c', 9);
      p.clip(ellipse(0, 0, 104, 88), () => p.line(path('M-30-50Q-44 0-30 50M30-50Q44 0 30 50'), 4, '#ffb199'));
      p.shape(rect(-22, -52, 44, 14, 5), C.yellow, 6);
      p.shape(rect(-22, 36, 44, 14, 5), C.yellow, 6);
      p.face(0, 0, 1.2, 'mad');
    }), hanging('#c9a6e6', 50, (p) => {
      p.shape(star(0, 0, 5, 60, 36), ANGRY, 9);
      p.face(0, 4, 1.1, 'mad');
    })],
    bob: [floater('#8f7bff', wings('#4c3b88'))],
    drop: [standing(70, 70, (p) => {
      p.shape(ellipse(0, -30, 62, 60), '#8a7cf0');
      p.line(path('M14-56Q22-72 32-66'), 6);
      p.fill(star(34, -66, 6, 11, 5), '#ffd84f');
      p.fill(ellipse(0, -26, 48, 34), '#b9aeff');
      p.face(0, -28, 0.95, 'mad');
    })],
  },
}, nightExtra);
