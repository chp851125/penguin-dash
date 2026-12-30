import { C, ellipse, path, rect, star, type Pen } from '../Pen';
import { dots, enrich, eyes, feast, floater, flyer, form, ground, hanging, hills, mote, scenery, sky, stars, standing, treat, wings, type MapArt } from './kit';

const giantCap = (cap: string, spot: string, stem = '#fbeedd') => (p: Pen): void => {
  p.fill(path('M-17 6Q-10-60-15-108H15Q10-60 17 6Z'), stem);
  p.fill(path('M-84-98Q-78-176 0-176Q78-176 84-98Q0-74-84-98Z'), cap);
  [[-42, -128, 24], [4, -152, 28], [46, -120, 20], [0, -110, 16]].forEach(([x, y, r]) => p.fill(ellipse(x, y, r, r * 0.8), spot));
};
const house = (cap: string) => (p: Pen): void => {
  p.fill(path('M-46 6Q-52-60-34-70H34Q52-60 46 6Z'), '#fff1dc');
  p.fill(path('M-78-58Q-66-132 0-132Q66-132 78-58Q0-42-78-58Z'), cap);
  [[-34, -84, 20], [8, -104, 24], [42, -78, 16]].forEach(([x, y, r]) => p.fill(ellipse(x, y, r, r * 0.8), '#fff6ea'));
  p.fill(path('M-13 6V-22Q-13-36 0-36Q13-36 13-22V6Z'), '#a8704f');
  [-30, 30].forEach((x) => p.fill(ellipse(x, -34, 18, 20), '#ffe27a'));
};
const fern = (color: string) => (p: Pen): void => {
  for (const [r, s] of [[-0.9, 0.85], [-0.4, 1], [0.1, 1.1], [0.55, 0.95], [1, 0.8]] as const) p.at(0, 4, r, s, () => p.fill(path('M-6 0Q-16-34 0-72Q16-34 6 0Z'), color));
};
const glowCaps = (color: string) => (p: Pen): void => ([[-22, 26], [4, 42], [26, 22]] as const).forEach(([x, h]) => {
  p.fill(ellipse(x, -h, 48, 40), color, 0.25);
  p.fill(rect(x - 3, -h, 6, h + 4, 3), '#f3ecff');
  p.fill(path(`M${x - 15} ${-h + 2}Q${x - 13} ${-h - 17} ${x} ${-h - 17}Q${x + 13} ${-h - 17} ${x + 15} ${-h + 2}Z`), color);
});
const root = (p: Pen): void => {
  p.line(path('M-50 6Q-34-34 0-26Q30-20 46 6'), 14, '#8a6f9f');
  p.fill(ellipse(-8, -30, 26, 12), '#8fd6a8');
};

/** 14 蘑菇秘境 */
export const mushroomArt: MapArt = enrich({
  sky: sky('#4a4a9c', '#a8d8d0', (p) => {
    stars(p, 40, '#e8ffe0');
    p.fill(ellipse(700, 120, 150, 150), '#d8fff0', 0.18);
    p.fill(ellipse(700, 120, 84, 84), '#eafff4', 0.9);
    dots(p, '#b8ffd8', 0.35, 0.6, 18);
  }),
  layers: [
    hills('#7fb0b0', '#6f9fa8', [[320, -40, 0.75, house('#ff8f9f')], [900, -46, 0.8, house('#ffb35c')]]),
    { speed: 0.32, alpha: 0.88, art: scenery(230, [[110, 6, 1.05, giantCap('#e8708f', '#ffd9e2')], [340, 6, 1, house('#8f7fe0')], [590, 6, 1.15, giantCap('#7f8fe8', '#d6dcff')], [840, 6, 0.95, giantCap('#f0a050', '#ffe6c0')], [1080, 6, 1, house('#e8708f')]]) },
  ],
  ground: ground({ top: '#5fc49a', shade: '#a8f0c8', base: '#6f5a8c', spot: '#5a4878', bands: ['#8fe8d0', '#4a3a68'], deep: '#574575', edge: 'tuft' }),
  pit: ['#4a3f78', '#2a2450'],
  platform: { base: '#e8708f', top: '#ffb3c4', dot: '#fff0f4' },
  looks: {
    low: [
      // 紅菇
      standing(84, 70, (p) => {
        p.shape(rect(-20, -34, 40, 36, 13), '#fff1dc', 7);
        form(p, 'M-42-26Q-40-66 0-66Q40-66 42-26Q0-14-42-26Z', '#ff5f78', 8);
        [[-20, -44, 13], [4, -54, 15], [24, -38, 11]].forEach(([x, y, r]) => p.fill(ellipse(x, y, r, r * 0.8), C.white));
        p.face(0, -12, 0.75, 'mad');
      }),
      // 蝸牛
      standing(92, 68, (p) => {
        form(p, 'M-42 0Q-46-26-34-32Q-22-32-22-14H36Q46-2 36 2Q0 5-42 0Z', '#c8e89a', 7);
        p.line(path('M-38-32L-42-46M-28-32L-26-46'), 5);
        p.shape(ellipse(12, -34, 58, 54), '#b98cf0', 8);
        p.line(path('M30-32C24-8-6-16-4-36C-2-56 24-54 24-38C22-26 8-28 10-38'), 5, '#7f55c4');
        p.face(-24, -11, 0.5, 'mad');
      }, 0.98),
      // 刺刺藤球
      standing(78, 70, (p) => {
        p.shape(star(0, -32, 11, 38, 27), '#4fb58c', 7);
        p.fill(ellipse(0, -31, 44, 40), '#8fe0b4');
        p.face(0, -31, 0.92, 'mad');
      }),
    ],
    tall: [
      // 三層菇塔
      standing(82, 156, (p) => {
        p.shape(path('M-15 0Q-9-70-13-120H13Q9-70 15 0Q0 5-15 0Z'), '#fff1dc', 7);
        ([[-24, 76, '#7f8fe8'], [-72, 64, '#a98bff'], [-118, 52, '#ff8fae']] as const).forEach(([y, w, c]) => {
          form(p, `M${-w / 2} ${y}Q${-w / 2 + 4} ${y - 36} 0 ${y - 36}Q${w / 2 - 4} ${y - 36} ${w / 2} ${y}Q0 ${y + 10} ${-w / 2} ${y}Z`, c, 7);
          p.fill(ellipse(-w * 0.2, y - 20, 11, 8), C.white, 0.8);
        });
        p.face(0, -84, 0.75, 'mad');
      }),
      // 老樹樁
      standing(78, 150, (p) => {
        form(p, 'M-36 0Q-24-20-26-60L-24-138Q0-150 24-138L26-60Q24-20 36 0Q0 6-36 0Z', '#a87f9c', 8);
        p.shape(ellipse(0, -140, 48, 17), '#e8cfd8', 6);
        p.line(ellipse(0, -140, 24, 7), 3, '#b98fa8');
        form(p, 'M24-72Q50-78 50-60Q36-56 25-60Z', '#ffb35c', 5);
        form(p, 'M-25-106Q-50-112-50-94Q-36-90-25-94Z', '#ffb35c', 5);
        p.face(0, -82, 0.95, 'mad');
      }),
    ],
    hang: [
      // 發光鈴蘭
      hanging('#6fb58a', 52, (p) => {
        form(p, 'M0-50Q38-46 42 4Q46 24 54 34Q36 46 24 36Q12 50 0 38Q-12 50-24 36Q-36 46-54 34Q-46 24-42 4Q-38-46 0-50Z', '#b8e8ff', 9);
        p.shine(-18, -22, 16, 26, 0.3);
        p.fill(ellipse(0, 42, 18, 16), '#fff09a');
        p.face(0, 4, 1.15, 'mad');
      }),
      // 蜘蛛
      hanging('#e8e0ff', 44, (p) => {
        p.line(path('M-30-14L-58-30L-64-10M-34 4L-62 6L-66 26M30-14L58-30L64-10M34 4L62 6L66 26'), 7);
        p.shape(ellipse(0, 0, 80, 74), '#7f5fc0', 9);
        p.fill(star(0, -24, 5, 10, 5), '#ffe27a');
        p.face(0, 4, 1.15, 'mad');
      }, 76),
    ],
    bob: [
      floater('#8ff0c0', wings('#e8fff4')),
      // 螢火蟲
      flyer((p) => {
        p.fill(ellipse(20, -20, 60, 54), '#fff09a', 0.4);
        [-1, 1].forEach((s) => p.shape(ellipse(s * 14, -52, 18, 32, s * 0.5), '#e8f8ff', 5));
        p.shape(ellipse(16, -22, 40, 34), '#ffe85a', 6);
        p.shape(ellipse(-10, -26, 40, 40), '#6f5fa8', 7);
        p.line(path('M-18-44Q-24-56-32-54'), 5);
        p.face(-11, -25, 0.66, 'mad');
      }),
    ],
    drop: [
      // 橡果殼蘑菇彈
      standing(74, 72, (p) => {
        p.shape(ellipse(0, -24, 50, 48), '#fff1dc', 7);
        form(p, 'M-36-32Q-32-68 0-68Q32-68 36-32Q0-20-36-32Z', '#a98bff', 8);
        [[-14, -46, 11], [10, -54, 12]].forEach(([x, y, r]) => p.fill(ellipse(x, y, r, r * 0.8), '#e8dcff'));
        p.face(0, -16, 0.78, 'mad');
      }),
    ],
  },
}, {
  treats: [
    // 蘑菇餅
    treat((p) => { p.shape(rect(-8, -2, 16, 21, 6), '#f6dcae', 4); form(p, 'M-20 2Q-18-20 0-20Q18-20 20 2Q0 8-20 2Z', '#8a5236'); p.shine(-7, -11, 9, 5); }),
    // 藍莓
    treat((p) => { p.shape(ellipse(0, 1, 36, 35), '#6f7fe8'); p.fill(star(0, -10, 5, 9, 4.5), '#3f4fae'); eyes(p, 5); }),
    // 露珠果凍
    treat((p) => { form(p, 'M0-22Q19 0 17 8Q14 20 0 20Q-14 20-17 8Q-19 0 0-22Z', '#8fe8f0'); p.shine(-6, 0, 6, 10, 0.3); eyes(p, 8); }),
    // 樹果塔
    treat((p) => { form(p, 'M-20 2H20L14 19H-14Z', '#e0a45c'); [[-10, '#ff5f78'], [2, '#a98bff'], [12, '#ff5f78']].forEach(([x, c]) => p.shape(ellipse(x as number, -4, 15, 15), c as string, 4)); eyes(p, 10, 5); }),
    // 星星孢子糖
    treat((p) => { p.shape(star(0, 0, 6, 22, 15), '#b8ffb0', 6); eyes(p, 0, 5); }),
  ],
  // 森林濃湯
  bigTreat: feast((p) => {
    form(p, 'M-36-6H36Q34 32 0 32Q-34 32-36-6Z', '#a8704f', 7);
    p.shape(ellipse(0, -7, 72, 24), '#ffe6b0', 6);
    form(p, 'M-22-10Q-20-30-6-30Q8-30 10-10Q-6-4-22-10Z', '#ff6f82', 5);
    p.fill(ellipse(-8, -22, 9, 7), C.white);
    p.shape(ellipse(20, -12, 14, 13), '#8fd36a', 4);
    p.face(0, 14, 0.85);
  }),
  ambient: ['#c8ffb8', '#fff09a', '#b8f0ff'].map((color) => mote((p) => { p.fill(ellipse(0, 0, 22, 22), color, 0.28); p.fill(ellipse(0, 0, 8, 8), color); })),
  far: [[180, -10, 1.35, giantCap('#6a7fb8', '#8fa4d0', '#8fa4d0')], [520, -10, 1.6, giantCap('#7078b8', '#98a0d4', '#98a0d4')], [860, -10, 1.3, giantCap('#6a7fb8', '#8fa4d0', '#8fa4d0')], [1150, -10, 1.55, giantCap('#7078b8', '#98a0d4', '#98a0d4')]],
  mid: [[220, -26, 0.95, fern('#6fb8a8')], [470, -24, 0.7, giantCap('#b080d0', '#ecd6ff')], [720, -26, 1, fern('#7fc4b0')], [980, -24, 0.75, giantCap('#e88f8f', '#ffe0d8')], [1200, -26, 0.9, fern('#6fb8a8')]],
  road: [[70, 4, 0.95, glowCaps('#8ff0d0')], [260, 4, 0.8, root], [450, 4, 0.95, glowCaps('#ffb0e0')], [640, 4, 0.6, fern('#4fae88')], [830, 4, 0.95, glowCaps('#fff09a')], [1020, 4, 0.8, root], [1190, 4, 0.95, glowCaps('#a8c0ff')]],
  looks: {},
});
