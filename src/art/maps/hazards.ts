import type { MapId } from '../../core/maps';
import { C, ellipse, path, rect, star, type Pen } from '../Pen';
import { form, type HazardKind, type Look } from './kit';

type Ceil = 'spike' | 'drip' | 'vine' | 'pipe';
type Roll = 'swirl' | 'rock' | 'log' | 'snow' | 'gear' | 'fruit';
type Shot = 'comet' | 'ball' | 'leaf' | 'bolt';
type Pop = 'spike' | 'sprout' | 'toast' | 'flame' | 'bubble';
type Stack = 'crate' | 'cake' | 'stone' | 'barrel' | 'jelly';
/** 主色給地上與低空的機關，副色給頭部高度飛來的，一眼就分得出要跳還是要蹲 */
type Style = readonly [main: string, accent: string, ceil: Ceil, roll: Roll, shot: Shot, pop: Pop];

const STYLE: Record<MapId, Style> = {
  cupcake: ['#ff8fae', '#a98bff', 'drip', 'swirl', 'ball', 'sprout'],
  matcha: ['#8cc65a', '#e58a4a', 'vine', 'log', 'leaf', 'sprout'],
  beach: ['#ff8f66', '#4aa8e8', 'spike', 'fruit', 'ball', 'bubble'],
  maple: ['#d98a4a', '#e8553f', 'vine', 'log', 'leaf', 'spike'],
  snow: ['#8fd0f5', '#8f86e8', 'spike', 'snow', 'ball', 'spike'],
  night: ['#ff6b8a', '#ffb02e', 'pipe', 'swirl', 'comet', 'flame'],
  jelly: ['#ff8fb8', '#5a8fe8', 'vine', 'fruit', 'ball', 'bubble'],
  volcano: ['#ff6a3d', '#c04a5a', 'spike', 'rock', 'comet', 'flame'],
  cloudcity: ['#9fa8e8', '#ff9a5c', 'drip', 'snow', 'bolt', 'bubble'],
  galaxy: ['#6fd8e8', '#ff6fa8', 'spike', 'rock', 'comet', 'bubble'],
  meadow: ['#ff9a45', '#b07fe0', 'vine', 'fruit', 'leaf', 'sprout'],
  desert: ['#7fbf6a', '#e8705a', 'spike', 'rock', 'bolt', 'spike'],
  onsen: ['#8fc46a', '#e8604f', 'pipe', 'rock', 'leaf', 'sprout'],
  mushroom: ['#7fd8b0', '#c08ff0', 'vine', 'fruit', 'ball', 'sprout'],
  toybox: ['#5fa8e8', '#ff7a7a', 'pipe', 'swirl', 'bolt', 'toast'],
  castle: ['#b98ae0', '#e8704f', 'spike', 'gear', 'bolt', 'spike'],
  bakery: ['#f0b565', '#e8604f', 'drip', 'swirl', 'ball', 'toast'],
  harbor: ['#7a86a8', '#e8604f', 'pipe', 'log', 'comet', 'bubble'],
  jungle: ['#c98a55', '#ffb52e', 'vine', 'fruit', 'leaf', 'sprout'],
  crystal: ['#7fe0f0', '#ff8fd8', 'spike', 'rock', 'bolt', 'spike'],
  circus: ['#ff6f7f', '#5f9ff0', 'pipe', 'swirl', 'bolt', 'flame'],
  rainy: ['#6fb0e8', '#ffa84d', 'drip', 'fruit', 'ball', 'bubble'],
  orchard: ['#ff6f6a', '#8a6fd8', 'vine', 'fruit', 'leaf', 'sprout'],
  clock: ['#d9a04a', '#5f9f9a', 'pipe', 'gear', 'bolt', 'spike'],
  pumpkin: ['#ff9a3c', '#9f86f0', 'vine', 'fruit', 'comet', 'flame'],
  lab: ['#6fd8a0', '#ff86b0', 'pipe', 'swirl', 'ball', 'bubble'],
  music: ['#ff86b8', '#5fb8e8', 'pipe', 'swirl', 'bolt', 'spike'],
  rail: ['#8a94b8', '#ff9040', 'pipe', 'gear', 'bolt', 'spike'],
  storm: ['#8fa0f0', '#ffa030', 'spike', 'rock', 'bolt', 'spike'],
  wish: ['#8f9cf5', '#ff8fb0', 'drip', 'swirl', 'comet', 'flame'],
};

const W = C.white;

/** 從上方伸下來的障礙：原點在最下端，往上延伸到畫面外 */
const CEIL: Record<Ceil, (p: Pen, color: string) => void> = {
  spike: (p, c) => {
    form(p, 'M-46-330V-120L-28-56L-20-104L0-2L20-104L30-64L46-120V-330Z', c, 8);
    p.fill(path('M-6-90L0-24L4-90Z'), W, 0.5);
  },
  drip: (p, c) => {
    form(p, 'M-44-330V-96Q-44-62-31-62Q-19-62-19-84Q-19-2 0-2Q19-2 19-84Q20-50 32-50Q44-50 44-96V-330Z', c, 8);
    p.shine(-6, -30, 8, 18, 0);
  },
  vine: (p, c) => {
    p.line(path('M-26-330Q-40-200-22-120Q-8-80 0-34M26-330Q40-220 20-130Q8-90 0-34'), 16);
    p.line(path('M-26-330Q-40-200-22-120Q-8-80 0-34M26-330Q40-220 20-130Q8-90 0-34'), 8, c);
    [[-34, -170, 0.6], [32, -200, -0.6], [-30, -250, 0.5]].forEach(([x, y, r]) => p.shape(ellipse(x, y, 34, 18, r), c, 5));
    p.shape(ellipse(0, -74, 62, 60), c, 8);
    form(p, 'M-14-48L-7-26L0-44L8-2L14-48Z', '#fff6dc', 5);
  },
  pipe: (p, c) => {
    p.shape(rect(-22, -330, 44, 250, 4), '#dfe6f2', 8);
    [-280, -220, -160].forEach((y) => p.fill(rect(-18, y, 36, 9), c, 0.8));
    p.shape(rect(-40, -100, 80, 84, 14), c, 8);
    form(p, 'M-34-20L-24-2L-12-18L0-2L12-18L24-2L34-20Z', '#fff6dc', 5);
  },
};

/** 滾過來的大球：原點在球心，直徑約 88 */
const ROLL: Record<Roll, (p: Pen, color: string) => void> = {
  swirl: (p, c) => {
    const ball = ellipse(0, 0, 86, 86);
    p.shape(ball, W);
    p.clip(ball, () => { for (let i = 0; i < 6; i++) p.at(0, 0, (i * Math.PI) / 3, 1, () => p.fill(path('M0 0Q30-14 34-50L62-20Q34-8 0 0Z'), c)); });
  },
  rock: (p, c) => {
    form(p, 'M-40-10Q-44-34-18-40Q4-50 26-36Q46-24 42 4Q44 30 18 40Q-8 48-28 34Q-46 18-40-10Z', c, 8);
    p.line(path('M-30-14L-18-26M20 26L32 14M24-28L30-20M-22 28L-12 34'), 5, C.ink, 0.35);
  },
  log: (p, c) => {
    p.shape(ellipse(0, 0, 86, 86), c);
    p.shape(ellipse(0, 0, 68, 68), '#ffe3b8', 4);
    p.line(ellipse(0, 0, 50, 48), 3, c, 0.8);
    p.line(ellipse(2, 1, 32, 30), 3, c, 0.6);
  },
  snow: (p, c) => {
    p.shape(ellipse(0, 0, 86, 86), '#fafdff');
    [[-24, -18, 18], [22, 20, 22], [20, -26, 12], [-16, 26, 14]].forEach(([x, y, r]) => p.fill(ellipse(x, y, r, r * 0.8), c, 0.45));
  },
  gear: (p, c) => {
    p.shape(star(0, 0, 10, 45, 35), c);
    p.shape(ellipse(0, 0, 58, 58), '#fff0cf', 5);
  },
  fruit: (p, c) => {
    const ball = ellipse(0, 0, 86, 86);
    p.shape(ball, c);
    p.clip(ball, () => [-30, 0, 30].forEach((x) => p.line(path(`M${x}-46Q${x * 1.7} 0 ${x} 46`), 6, W, 0.35)));
  },
};

/** 飛過來的東西：原點在底部中央，本體約 44 寬，右邊拖著尾巴 */
const shot = (shape: Shot, color: string): Look => ({
  art: {
    w: 150, h: 72, ox: 44, oy: 58,
    draw: (p) => {
      p.fill(path('M6-42Q56-36 98-22Q56-8 6-2Z'), color, 0.35);
      p.fill(path('M6-34Q36-30 66-22Q36-14 6-10Z'), W, 0.6);
      if (shape === 'comet') form(p, 'M-24-20Q-24-42 0-43Q14-43 34-40L22-31L40-22L22-13L32-2Q14 2 0 1Q-24 0-24-20Z', color, 7);
      else if (shape === 'leaf') {
        form(p, 'M-30-20Q-8-48 26-40Q38-22 24-4Q-8 6-30-20Z', color, 7);
        p.line(path('M4-21H28'), 4, C.ink, 0.35);
      } else if (shape === 'bolt') form(p, 'M-32-21L-4-42H30L20-28H36L22-14H30L18 0H-4Z', color, 7);
      else p.shape(ellipse(0, -21, 46, 44), color, 7);
      p.face(-5, -21, 0.72, 'mad');
    },
  },
});

/** 從地上冒出來的東西：高約 84 */
const POP: Record<Pop, (p: Pen, color: string) => void> = {
  spike: (p, c) => {
    form(p, 'M-34 4L-28-44L-16-24L0-86L16-24L28-48L34 4Z', c);
    p.fill(path('M-3-66L-8-30H-2Z'), W, 0.55);
    p.face(0, -18, 0.8, 'mad');
  },
  sprout: (p, c) => {
    form(p, 'M-3-58Q-34-84-34-56Q-22-44-3-50Z', c, 6);
    form(p, 'M3-60Q34-90 36-60Q24-46 3-50Z', c, 6);
    form(p, 'M-22 4Q-28-52 0-58Q28-52 22 4Z', '#fff1d0', 8);
    p.face(0, -24, 0.85, 'mad');
  },
  toast: (p, c) => {
    form(p, 'M-26 4V-46Q-42-52-34-70Q-24-86 0-84Q24-86 34-70Q42-52 26-46V4Z', c);
    form(p, 'M-18-4V-50Q-28-58-20-68Q0-78 20-68Q28-58 18-50V-4Z', '#fff0c8', 3);
    p.face(0, -36, 0.9, 'mad');
  },
  flame: (p, c) => {
    form(p, 'M-28 4Q-42-30-22-50Q-20-36-12-38Q-16-70 6-88Q6-66 20-54Q38-30 28 4Z', c);
    p.fill(path('M-16 2Q-22-22-4-42Q16-26 16 2Z'), '#ffe59a');
    p.face(0, -16, 0.75, 'mad');
  },
  bubble: (p, c) => {
    p.shape(ellipse(-20, -14, 32, 32), c, 6);
    p.shape(ellipse(22, -16, 28, 30), c, 6);
    p.shape(ellipse(0, -50, 58, 60), c, 8);
    p.shine(-12, -66, 14, 8);
    p.face(0, -48, 0.9, 'mad');
  },
};

/** 兩層疊高的障礙由哪種東西疊成，跟著滾球的材質走才搭 */
const STACK_OF: Record<Roll, Stack> = { swirl: 'cake', rock: 'stone', log: 'barrel', snow: 'stone', gear: 'crate', fruit: 'jelly' };

/** 疊起來的其中一層：底部中央為原點，約 72x92 */
const LAYER: Record<Stack, (p: Pen, color: string) => void> = {
  crate: (p, c) => {
    p.shape(rect(-34, -92, 68, 92, 9), c);
    p.shape(rect(-23, -81, 46, 70, 5), '#fff0cf', 4);
    [[-28, -86], [28, -86], [-28, -6], [28, -6]].forEach(([x, y]) => p.fill(ellipse(x, y, 6, 6), C.ink, 0.5));
  },
  cake: (p, c) => {
    p.shape(rect(-33, -80, 66, 80, 10), '#ffe9c4');
    p.fill(rect(-33, -28, 66, 11), c, 0.75);
    form(p, 'M-37-72Q-37-92-20-92H20Q37-92 37-72Q37-56 27-56Q19-56 18-66Q17-50 6-50Q-6-50-7-64Q-9-56-19-56Q-37-54-37-72Z', c, 7);
    p.shine(-20, -80, 14, 7, 0);
  },
  stone: (p, c) => {
    form(p, 'M-32-2Q-40-22-34-46Q-40-74-24-88Q0-96 24-89Q40-76 34-48Q40-22 32-2Q0 4-32-2Z', c);
    p.line(path('M-26-70L-14-80M22-18L30-30M-28-16L-18-10'), 5, C.ink, 0.3);
  },
  barrel: (p, c) => {
    form(p, 'M-28 0Q-42-46-28-92H28Q42-46 28 0Z', c);
    p.line(path('M-34-74H34M-34-18H34'), 9, '#ffe3b8');
    p.line(path('M-34-80H34M-34-68H34M-34-24H34M-34-12H34'), 3, C.ink, 0.5);
  },
  jelly: (p, c) => {
    form(p, 'M-36 0Q-34-60-26-80Q-20-92 0-92Q20-92 26-80Q34-60 36 0Z', c);
    p.fill(path('M-24-14Q-23-56-16-72L-8-72Q-14-50-14-14Z'), W, 0.35);
  },
};

export function hazards(id: MapId): Record<HazardKind, Look[]> {
  const [main, accent, ceil, roll, fly, pop] = STYLE[id];
  return {
    ceil: [{ art: { w: 112, h: 300, ox: 56, oy: 290, draw: (p) => { CEIL[ceil](p, main); p.face(0, ceil === 'spike' ? -128 : ceil === 'drip' ? -102 : ceil === 'vine' ? -78 : -62, 1, 'mad'); } } }],
    dart: [shot(fly, main)],
    arrow: [shot(fly, accent)],
    roll: [{ art: { w: 104, h: 104, ox: 52, oy: 52, draw: (p) => { ROLL[roll](p, main); p.shine(-20, -26, 16, 8); p.face(0, 0, 1.15, 'mad'); } } }],
    stack: [{
      art: {
        w: 96, h: 214, ox: 48, oy: 204,
        draw: (p) => {
          const layer = LAYER[STACK_OF[roll]];
          p.at(0, 2, 0, 1.03, () => layer(p, main));
          p.at(0, -96, 0, 1, () => layer(p, accent));
          p.face(0, -40, 0.95, 'mad');
          p.face(0, -136, 0.95, 'mad');
        },
      },
    }],
    pop: [{ art: { w: 96, h: 108, ox: 48, oy: 98, draw: (p) => POP[pop](p, main) } }],
  };
}
