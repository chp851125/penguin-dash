import { ellipse, path, star, type Pen } from '../Pen';
import { dots, enrich, floater, ground, hanging, hills, scenery, sky, standing, type MapArt } from './kit';
import { jellyExtra } from './props/jelly';

const coral = (color: string) => (p: Pen): void => {
  p.line(path('M0 6V-60M0-30Q-34-34-34-74M0-44Q30-50 32-96M-34-60Q-56-64-56-88M32-76Q52-80 54-104'), 18, color);
};
const seaweed = (color: string) => (p: Pen): void => {
  [-24, 0, 24].forEach((x, i) => p.line(path(`M${x} 6Q${x - 20}-34 ${x}-64Q${x + 20}-${94 + i * 10} ${x - 4}-${126 + i * 14}`), 12, color));
};
const jellyfish = (color: string) => (p: Pen): void => {
  [-24, -8, 8, 24].forEach((x) => p.line(path(`M${x}-60Q${x + 10}-44 ${x}-28Q${x - 10}-12 ${x} 4`), 7, color, 0.6));
  p.fill(path('M-46-56C-46-112 46-112 46-56Q34-44 23-56Q12-44 0-56Q-12-44-23-56Q-34-44-46-56Z'), color);
  p.face(0, -74, 0.95);
};
const shell = (p: Pen): void => {
  p.fill(path('M-12 4L-54-46Q-50-92 0-96Q50-92 54-46L12 4Z'), '#ffd0dc');
  p.line(path('M0-2V-88M-6-4L-28-80M6-4L28-80'), 5, '#ffb0c4');
  p.face(0, -46, 0.95, 'sleep');
};

/** 7 果凍海底 */
export const jellyArt: MapArt = enrich({
  sky: sky('#1f8fc9', '#a6ecec', (p) => {
    [120, 380, 690].forEach((x) => p.fill(path(`M${x} 0H${x + 90}L${x - 40} 540H${x - 220}Z`), '#ffffff', 0.09));
    dots(p, '#ffffff', 0.3, 0.9);
  }),
  layers: [
    hills('#5cc4d6', '#74d2d8', [[320, -44, 1, coral('#8fdcdc')], [760, -52, 1.1, seaweed('#5fc7b8')], [1220, -40, 0.9, coral('#8fdcdc')]]),
    { speed: 0.32, alpha: 0.82, art: scenery(230, [[120, 6, 1.15, coral('#ff9fb0')], [340, -40, 1, jellyfish('#d8b8ff')], [600, 6, 1.1, shell], [850, 6, 1, seaweed('#54c79c')], [1080, -64, 0.9, jellyfish('#ffc0d6')]]) },
  ],
  ground: ground({ top: '#b9a4ff', shade: '#ded2ff', base: '#7a86dc', spot: '#6470c8', bands: ['#ffc6dc', '#5cd0c8'], deep: '#6873cb', edge: 'wave' }),
  pit: ['#2f6fb4', '#1f4b88'],
  platform: { base: '#ff9fb8', top: '#ffd6e0', dot: '#e06f90' },
  looks: {
    low: [
      standing(84, 78, (p) => {
        p.shape(star(0, -36, 12, 42, 26), '#6f5bd0');
        p.fill(ellipse(0, -34, 46, 42), '#9685ea');
        p.face(0, -34, 0.9, 'mad');
      }, 0.95),
      standing(88, 70, (p) => {
        p.shape(path('M-40-6Q-40-60 4-62Q42-58 40-20Q38 0 0 2Q-36 4-40-6Z'), '#ffb46b');
        p.line(path('M18-20Q30-34 16-44Q-4-50-8-32Q-4-18 8-26'), 5, '#e08a3c');
        p.face(-10, -14, 0.8, 'mad');
      }),
    ],
    tall: [standing(80, 152, (p) => {
      p.shape(path('M-16 0V-60Q-38-62-38-96Q-38-108-28-108Q-18-108-18-94Q-18-84-14-82V-136Q-14-150 0-150Q14-150 14-136V-100Q20-102 20-114Q20-126 30-126Q40-126 40-112Q38-80 16-76V0Q0 7-16 0Z'), '#ff7f98');
      p.face(0, -42, 0.75, 'mad');
    })],
    hang: [hanging('#d8b8ff', 52, (p) => {
      [-28, -10, 10, 28].forEach((x) => p.line(path(`M${x} 14Q${x + 8} 28 ${x} 44`), 12));
      [-28, -10, 10, 28].forEach((x) => p.line(path(`M${x} 14Q${x + 8} 28 ${x} 44`), 6, '#e6c8ff'));
      p.shape(path('M-54 14C-56-60 56-60 54 14Q40 26 27 14Q14 26 0 14Q-14 26-27 14Q-40 26-54 14Z'), '#c79bff', 9);
      p.shine(-24, -28, 20, 9);
      p.face(0, -10, 1.15, 'mad');
    }), hanging('#8a9bd6', 52, (p) => {
      p.line(path('M0-30V44M-44 4Q-40 46 0 48Q40 46 44 4M-24-14H24'), 24);
      p.line(path('M0-30V44M-44 4Q-40 46 0 48Q40 46 44 4M-24-14H24'), 14, '#a9b8f0');
      p.shape(ellipse(0, 6, 56, 46), '#c6d1fa', 7);
      p.face(0, 6, 0.9, 'dizzy');
    })],
    bob: [floater('#ffd451', (p) => {
      p.shape(path('M-22-26L-48-44V-8Z'), '#ffa032', 6);
      p.shape(path('M-4-50L8-66L14-48Z'), '#ffa032', 6);
    })],
    drop: [standing(72, 74, (p) => {
      p.shape(path('M-10 2L-36-34Q-34-66 0-68Q34-66 36-34L10 2Z'), '#ffa6c0');
      p.line(path('M-20-56L-10-42M20-56L10-42'), 4, '#e8789a');
      p.face(0, -30, 0.9, 'mad');
    })],
  },
}, jellyExtra);
