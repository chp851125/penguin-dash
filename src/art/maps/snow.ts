import { ellipse, path, rect, type Pen } from '../Pen';
import { clouds, dots, enrich, floater, ground, hanging, hills, scenery, sky, standing, wings, type MapArt } from './kit';
import { snowExtra } from './props/snow';

const snowPine = (p: Pen): void => {
  p.fill(rect(-7, -28, 14, 32, 4), '#c9b3a6');
  [[0, 58], [-38, 47], [-74, 35]].forEach(([y, w]) => {
    p.fill(path(`M${-w} ${y - 24}Q0 ${y - 6} ${w} ${y - 24}L6 ${y - 84}Q0 ${y - 92}-6 ${y - 84}Z`), '#8fcfd0');
    p.fill(path(`M${-w * 0.45} ${y - 54}Q${-w * 0.2} ${y - 42} 0 ${y - 54}Q${w * 0.2} ${y - 42} ${w * 0.45} ${y - 54}L6 ${y - 84}Q0 ${y - 92}-6 ${y - 84}Z`), '#ffffff');
  });
};
const igloo = (p: Pen): void => {
  const dome = path('M-78 4Q-78-86 0-86Q78-86 78 4Z');
  p.fill(dome, '#e6f4ff');
  p.clip(dome, () => p.line(path('M-80-26H80M-80-56H80M-40-86V-56M30-86V-56M-58-56V-26M0-56V-26M52-56V-26'), 4, '#c3def3'));
  p.fill(path('M-26 4V-20Q-26-46 0-46Q26-46 26-20V4Z'), '#9fc4e4');
};
const snowman = (p: Pen): void => {
  p.fill(ellipse(0, -34, 86, 78), '#ffffff');
  p.fill(ellipse(0, -92, 62, 58), '#ffffff');
  p.fill(rect(-32, -74, 64, 12, 6), '#ff9fb4');
  p.fill(path('M-18-116L0-150L18-116Z'), '#a9b8f5');
  p.face(0, -92, 0.85);
};

/** 5 霜糖雪原 */
export const snowArt: MapArt = enrich({
  sky: sky('#8fb8f0', '#f0f7ff', (p) => dots(p, '#ffffff', 0.75, 0.5, 40)),
  layers: [
    clouds('#ffffff', '#dfeaf8'),
    hills('#dbeafb', '#eaf4ff', [[330, -50, 0.85, snowPine], [790, -62, 0.95, snowPine], [1210, -46, 0.75, snowPine]]),
    { speed: 0.32, alpha: 0.85, art: scenery(230, [[130, 6, 1.15, snowPine], [380, 6, 1, igloo], [640, 6, 1, snowman], [880, 6, 1.05, snowPine], [1110, 6, 0.9, snowPine]]) },
  ],
  ground: ground({ top: '#ffffff', shade: '#d6ebff', base: '#a9cdf2', spot: '#8db8e6', bands: ['#e4f2ff', '#7ea6e0'], deep: '#97bdea', edge: 'drip' }),
  pit: ['#5f86c9', '#3f5fa5'],
  platform: { base: '#9cc9f0', top: '#ffffff', dot: '#6f9fd6' },
  looks: {
    low: [
      standing(88, 72, (p) => {
        p.shape(path('M-40 0Q-42-22-30-34Q-26-60 0-62Q26-60 30-34Q42-22 40 0Q0 8-40 0Z'), '#ffffff');
        p.fill(ellipse(-16, -46, 18, 9, -0.4), '#d6ebff');
        p.face(0, -24, 1.05, 'mad');
      }),
      standing(86, 74, (p) => {
        p.shape(path('M-38 0L-30-40L-18-26L-2-70L16-28L28-46L38 0Q0 7-38 0Z'), '#a8e2fa');
        p.line(path('M-4-54L-8-34'), 5, '#ffffff', 0.8);
        p.face(0, -16, 0.95, 'mad');
      }),
    ],
    tall: [standing(80, 152, (p) => {
      p.shape(ellipse(0, -32, 74, 70), '#ffffff');
      p.shape(ellipse(0, -82, 58, 54), '#ffffff');
      p.shape(ellipse(0, -122, 44, 42), '#ffffff');
      p.shape(rect(-22, -152, 44, 16, 6), '#5b6fd0', 7);
      p.shape(rect(-30, -104, 60, 12, 6), '#ff5f8a', 6);
      p.face(0, -124, 0.8, 'mad');
      [-70, -40, -22].forEach((y) => p.fill(ellipse(0, y, 7, 7), '#2c2f63'));
    })],
    hang: [hanging('#bfe3fa', 56, (p) => {
      p.shape(path('M-46-40H46Q44-10 28-2Q26 24 10 28Q8 46 0 56Q-8 46-10 28Q-26 24-28-2Q-44-10-46-40Z'), '#c4ecff', 9);
      p.shine(-20, -26, 22, 8, 0);
      p.face(0, -12, 1.05, 'mad');
    }), hanging('#8f95c4', 44, (p) => {
      p.shape(path('M-44 34Q-46 6-30-4Q-30-42 0-44Q30-42 30-4Q46 6 44 34Q0 46-44 34Z'), '#ffcf3a', 9);
      p.shape(ellipse(0, 38, 20, 16), '#e8a21c', 6);
      p.face(0, 4, 1.05, 'dizzy');
    })],
    bob: [floater('#cfeeff', wings('#ffffff'))],
    drop: [standing(70, 82, (p) => {
      p.shape(path('M-30-74H30Q30-40 14-28Q10-6 0 4Q-10-6-14-28Q-30-40-30-74Z'), '#9fdcf7');
      p.line(path('M-14-62V-42'), 5, '#ffffff', 0.8);
      p.face(0, -52, 0.85, 'mad');
    })],
  },
}, snowExtra);
