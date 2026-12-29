import { C, ellipse, path, rect, star, type Pen } from '../Pen';
import type { ArtDef } from '../bake';
import { OBSTACLES } from '../props';
import { bigTreat, cakeLooks, sprinkles, treats } from './cupcakeProps';
import { floater, scenery, sky, wings, wrap, TILE, type MapArt } from './kit';

const W = C.white;

// ---- 天空 ----
const puff = (color: string, shade: string, tilt = 0) => (p: Pen): void => p.at(0, 0, tilt, 1, () => {
  [[-58, 8, 62], [-20, -14, 84], [28, -8, 74], [64, 10, 54]].forEach(([x, y, d]) => p.fill(ellipse(x, y, d, d * 0.92), shade));
  p.fill(rect(-86, 4, 174, 32, 16), shade);
  [[-58, 2, 58], [-20, -20, 80], [28, -14, 70], [64, 4, 50]].forEach(([x, y, d]) => p.fill(ellipse(x, y, d, d * 0.88), color));
  p.fill(ellipse(-30, -36, 34, 14, -0.4), W, 0.8);
});
const balloon = (a: string, b: string) => (p: Pen): void => {
  p.line(path('M-20 34L-11 64M20 34L11 64'), 2.5, '#c98b57');
  const bag = path('M0-52C44-52 48-6 22 32H-22C-48-6-44-52 0-52Z');
  p.fill(bag, a);
  p.clip(bag, () => {
    p.fill(ellipse(0, -10, 34, 110), b);
    p.fill(ellipse(-42, -10, 26, 110), b);
    p.fill(ellipse(42, -10, 26, 110), b);
  });
  p.fill(ellipse(-18, -30, 14, 24, 0.4), W, 0.55);
  p.fill(path('M-15 62H15L11 82H-11Z'), '#e8ad66');
  p.fill(rect(-18, 58, 36, 7, 3.5), '#fff1dc');
};

// ---- 最遠：甜點城堡與聖代山 ----
const castle = (p: Pen): void => {
  const tower = (x: number, w: number, h: number, wall: string, roof: string): void => {
    p.fill(rect(x - w / 2, -h, w, h + 10, 6), wall);
    p.fill(path(`M${x - w / 2 - 8} ${-h + 4}Q${x - 6} ${-h - 20} ${x} ${-h - w * 1.25}Q${x + 6} ${-h - 20} ${x + w / 2 + 8} ${-h + 4}Q${x} ${-h + 16} ${x - w / 2 - 8} ${-h + 4}Z`), roof);
    p.fill(ellipse(x, -h - w * 1.25, 11, 11), '#ffe39a');
    p.fill(path(`M${x - 7} ${-h + 48}V${-h + 34}Q${x} ${-h + 22} ${x + 7} ${-h + 34}V${-h + 48}Z`), '#fff3c4');
  };
  tower(-86, 38, 96, '#ffdfe9', '#c3b0f7');
  tower(86, 38, 104, '#ffdfe9', '#c3b0f7');
  tower(-44, 46, 146, '#ffe9f0', '#ffabc5');
  tower(46, 44, 132, '#ffe9f0', '#ffabc5');
  p.fill(rect(-92, -76, 184, 88, 8), '#ffeef4');
  for (let i = 0; i < 7; i++) p.fill(ellipse(-78 + i * 26, -74, 26, 24), W);
  tower(0, 54, 186, '#fff4f8', '#ff9cbb');
  p.fill(path('M-22 10V-30Q0-62 22-30V10Z'), '#e6a9c4');
};
const sundae = (cream: string, sauce: string) => (p: Pen): void => {
  p.fill(path('M-150 20Q-96-20-70-98Q-40-176 0-176Q40-176 70-98Q96-20 150 20Z'), cream);
  p.fill(path('M-66-108Q-38-176 0-176Q38-176 66-108Q58-78 46-104Q36-60 22-98Q10-52-4-94Q-18-68-28-100Q-44-66-66-108Z'), sauce);
  p.fill(ellipse(0, -184, 32, 32), '#ff9db3');
  p.fill(ellipse(-26, -142, 14, 30, 0.6), W, 0.6);
};

// ---- 中間：丘陵小鎮 ----
const candyTree = (a: string, b: string) => (p: Pen): void => {
  p.fill(rect(-4, -62, 8, 66, 4), '#fff6ee');
  p.fill(ellipse(0, -82, 60, 60), a);
  p.line(path('M0-104C24-104 24-64 0-62C-18-62-20-88-4-90'), 7, b);
};
const gumTree = (leaf: string, dot: string) => (p: Pen): void => {
  p.fill(path('M-8 4L-5-44H5L8 4Z'), '#d9a273');
  [[-22, -56, 46], [22, -56, 46], [0, -82, 54]].forEach(([x, y, d]) => p.fill(ellipse(x, y, d, d), leaf));
  [[-24, -60], [-4, -92], [14, -72], [26, -52], [-6, -56]].forEach(([x, y]) => p.fill(ellipse(x, y, 9, 9), dot));
};
const cottage = (wall: string, roof: string) => (p: Pen): void => {
  p.fill(rect(-34, -48, 68, 52, 6), wall);
  p.fill(path('M-46-44L0-90L46-44Q40-32 34-42Q26-30 18-42Q9-30 0-42Q-9-30-18-42Q-26-30-34-42Q-40-32-46-44Z'), roof);
  p.fill(path('M-9 4V-18Q0-30 9-18V4Z'), '#a8623c');
  [-24, 24].forEach((x) => p.fill(ellipse(x, -22, 14, 14), '#fff3b0'));
  p.fill(rect(18, -86, 10, 26, 3), '#fff1dc');
};

// ---- 近景：大型甜點 ----
const layerCake = (p: Pen): void => {
  const tier = (w: number, y: number, h: number, body: string, icing: string): void => {
    p.fill(rect(-w / 2, y - h, w, h, 10), body);
    let d = `M${-w / 2} ${y - h + 8}Q${-w / 2} ${y - h - 6} 0 ${y - h - 6}Q${w / 2} ${y - h - 6} ${w / 2} ${y - h + 8}`;
    const n = Math.round(w / 24);
    for (let i = 0; i < n; i++) {
      const x = w / 2 - (i * w) / n;
      d += `Q${x - w / n / 2} ${y - h + 22 + (i % 2) * 14} ${x - w / n} ${y - h + 10}`;
    }
    p.fill(path(`${d}Z`), icing);
    p.fill(rect(-w / 2, y - 9, w, 9, 4), icing);
  };
  tier(184, 6, 70, '#ffd9a8', '#ffb3c8');
  tier(132, -64, 56, '#ffe6c2', '#fff8f2');
  tier(84, -120, 46, '#ffd9a8', '#a9e8dc');
  [-70, -35, 0, 35, 70].forEach((x) => p.fill(ellipse(x, -24, 13, 13), '#ff7f9f'));
  [-44, -15, 15, 44].forEach((x) => p.fill(star(x, -84, 5, 9, 4.5), '#ffcf5e'));
  p.fill(path('M0-166C-18-180-14-196 0-192C14-196 18-180 0-166Z'), '#ff6b8f');
  [-26, 26].forEach((x) => {
    p.fill(rect(x - 3, -194, 6, 28, 3), '#8fdcf5');
    p.fill(path(`M${x}-208Q${x + 9}-196 ${x}-193Q${x - 9}-196 ${x}-208Z`), '#ffc24d');
  });
};
const cupcake = (icing: string, light: string, wrapA: string, wrapB: string, mood: 'smile' | 'sleep') => (p: Pen): void => {
  const cup = path('M-50 4L-62-66H62L50 4Z');
  p.fill(cup, wrapA);
  p.clip(cup, () => [-56, -32, -8, 16, 40].forEach((x) => p.fill(rect(x, -70, 12, 80), wrapB)));
  [[0, -76, 140, 46], [2, -104, 108, 44], [-2, -130, 74, 40]].forEach(([x, y, w, h], i) => {
    p.fill(ellipse(x, y, w, h), icing);
    p.line(path(`M${x - w * 0.4} ${y + 5}Q${x} ${y + h * 0.5} ${x + w * 0.4} ${y - 2 + i}`), 4.5, light);
  });
  p.fill(path('M-22-140Q-16-170 12-176Q4-160 24-140Z'), icing);
  ([[-42, -80, '#ffd76b', 0.6], [30, -84, '#7fe0d0', -0.5], [-18, -108, '#ff7f9f', -0.3], [26, -112, '#ffd76b', 0.8], [4, -134, '#8fdcf5', 0.2]] as const).forEach(([x, y, color, r]) => p.at(x, y, r, 1, () => p.fill(rect(-7, -2.5, 14, 5, 2.5), color)));
  p.fill(ellipse(6, -178, 28, 28), '#ff5f7e');
  p.fill(ellipse(0, -184, 8, 6), W, 0.7);
  p.face(0, -30, 0.95, mood);
};
const softCream = (a: string, b: string) => (p: Pen): void => {
  const cone = path('M-38-82H38L6 4Q0 10-6 4Z');
  p.fill(cone, '#f6c88c');
  p.clip(cone, () => {
    for (let i = -5; i < 6; i++) p.line(path(`M${i * 15 - 30} 4L${i * 15 + 30}-86M${i * 15 + 30} 4L${i * 15 - 30}-86`), 2.5, '#e2a562');
  });
  [[104, -94, 34], [84, -118, 32], [60, -141, 28], [36, -161, 24]].forEach(([w, y, h], i) => p.at(0, y, -0.1, 1, () => p.fill(rect(-w / 2, -h / 2, w, h, h / 2), i % 2 ? b : a)));
  p.fill(path('M-15-164Q-10-190 10-198Q4-184 15-166Z'), a);
  p.at(34, -152, 0.5, 1, () => p.fill(rect(-7, -34, 14, 60, 5), '#a8623c'));
};
const gumball = (p: Pen): void => {
  p.fill(path('M-34 6L-26-36H26L34 6Z'), '#ff7f9f');
  p.fill(rect(-32, -46, 64, 14, 6), '#ffd76b');
  p.fill(ellipse(0, -92, 104, 104), '#dff6ff');
  const colors = ['#ff8fae', '#ffd76b', '#7fe0d0', '#c5adff', '#8fdcf5'];
  p.clip(ellipse(0, -92, 98, 98), () => {
    for (let i = 0; i < 22; i++) p.fill(ellipse(-42 + (i % 6) * 17 + (Math.floor(i / 6) % 2) * 8, -56 - Math.floor(i / 6) * 15, 17, 17), colors[(i * 3) % 5]);
  });
  p.fill(ellipse(-22, -116, 18, 34, 0.5), W, 0.7);
  p.fill(rect(-26, -152, 52, 14, 6), '#ff7f9f');
  p.fill(ellipse(0, -18, 24, 24), '#fff1dc');
  p.fill(rect(-9, -21, 18, 6, 3), '#d0809a');
};
const donutArch = (p: Pen): void => {
  const ring = new Path2D();
  ring.addPath(ellipse(0, -74, 176, 176));
  ring.addPath(ellipse(0, -74, 70, 70));
  p.ctx.fillStyle = '#f0b872';
  p.ctx.fill(ring, 'evenodd');
  const icing = path('M-80-74C-80-184 80-184 80-74C78-52 66-62 60-44C52-26 44-48 34-32C26-18 14-36 0-26C-14-16-24-34-34-30C-46-24-50-48-60-42C-70-36-78-52-80-74Z');
  icing.addPath(ellipse(0, -74, 82, 82));
  p.ctx.fillStyle = '#c5adff';
  p.ctx.fill(icing, 'evenodd');
  ([[-60, -100, C.yellow, 0.5], [-34, -132, W, -0.6], [2, -144, '#ff8fae', 0.1], [38, -130, C.yellow, 0.7], [62, -98, '#7fe0d0', -0.4], [-62, -70, '#7fe0d0', 0.2]] as const).forEach(([x, y, color, r]) => p.at(x, y, r, 1, () => p.fill(rect(-9, -3.5, 18, 7, 3.5), color)));
};

// ---- 路邊：矮籬笆、草叢、路牌 ----
const bush = (leaf: string, fruit: string) => (p: Pen): void => {
  [[-28, -12, 40], [0, -22, 50], [28, -12, 40]].forEach(([x, y, d]) => p.fill(ellipse(x, y, d, d), leaf));
  p.fill(rect(-46, -12, 92, 18, 6), leaf);
  [[-26, -18], [0, -32], [14, -12], [32, -16]].forEach(([x, y]) => p.fill(ellipse(x, y, 10, 10), fruit));
};
const cane = (flip: number) => (p: Pen): void => {
  const d = `M0 4V-54Q0-76 ${flip * 16}-76Q${flip * 30}-76 ${flip * 30}-58`;
  p.line(path(d), 12, W);
  p.ctx.setLineDash([9, 13]);
  p.ctx.lineCap = 'butt';
  p.line(path(d), 12, '#ff9ab4');
  p.ctx.setLineDash([]);
  p.ctx.lineCap = 'round';
};
const fence = (p: Pen): void => {
  p.fill(rect(-62, -30, 124, 9, 4), '#ffe2c0');
  [-50, -25, 0, 25, 50].forEach((x) => {
    p.fill(rect(x - 7, -44, 14, 48, 6), '#fff4e4');
    p.fill(ellipse(x, -44, 12, 10), '#ffc3d4');
  });
};
const signpost = (p: Pen): void => {
  p.fill(rect(-5, -52, 10, 56, 4), '#d9a273');
  p.fill(path('M-36-80H26L42-64L26-48H-36Q-42-64-36-80Z'), '#fff1dc');
  p.fill(path('M-4-58C-18-68-10-77-4-71C2-77 10-68-4-58Z'), '#ff8fae');
};

// ---- 地面：鮮奶油、海綿蛋糕、草莓夾層 ----
const G = 640;
const cakeGround: ArtDef = {
  w: G, h: 116, ox: 0, oy: 6,
  draw: (p) => {
    p.fill(rect(0, 0, G, 116), '#f9b26f');
    for (let i = 0; i < 26; i++) p.fill(ellipse(14 + i * 24.6, 46 + ((i * 37) % 19), 7 + (i % 3) * 4, 5), '#ea9650', 0.75);
    p.fill(rect(0, 68, G, 20), '#fff4e4');
    for (let i = 0; i < 8; i++) {
      const x = 40 + i * 80;
      p.fill(path(`M${x - 20} 86Q${x - 20} 66 ${x} 66Q${x + 20} 66 ${x + 20} 86Z`), '#ff5f7e');
      p.fill(path(`M${x - 11} 86Q${x - 11} 73 ${x} 73Q${x + 11} 73 ${x + 11} 86Z`), '#ffc2cd');
    }
    p.fill(rect(0, 86, G, 34), '#e8914f');
    for (let i = 0; i < 20; i++) p.fill(ellipse(20 + i * 32, 100 + (i % 2) * 7, 8, 4), '#d67f3f', 0.7);
    // 深淺不一的奶油滴落，左右可接
    const drips = [22, 38, 18, 30, 46, 20, 34, 24, 42, 18];
    let d = 'M-64 0H704V20';
    for (let i = 11; i >= 0; i--) {
      const x = (i - 1) * 64;
      const deep = drips[(i + 9) % 10];
      d += `C${x + 58} ${20 + deep} ${x + 30} ${20 + deep} ${x + 26} 22Q${x + 13} 10 ${x} 20`;
    }
    p.line(path(`${d}Z`), 7);
    p.fill(path(`${d}Z`), W);
    p.line(path('M-10 9H650'), 5, '#ffe3ee');
    const colors = ['#ff7f9f', '#ffcf5e', '#5fd8c2', '#b79bff', '#6fcff5'];
    for (let i = 0; i < 20; i++) p.at(18 + i * 32, 17 + ((i * 7) % 8), i * 1.3, 1, () => p.fill(rect(-6, -2, 12, 4, 2), colors[i % 5]));
  },
};

/** 1 杯子蛋糕丘 */
export const cupcakeArt: MapArt = {
  sky: sky('#5cc6fb', '#ffe9f3', (p) => {
    p.fill(ellipse(770, 118, 260, 260), '#fff7d6', 0.28);
    p.fill(ellipse(770, 118, 170, 170), '#fff7d6', 0.45);
    p.at(770, 118, 0.2, 1, () => p.fill(star(0, 0, 14, 74, 58), '#ffe28a'));
    p.fill(ellipse(770, 118, 96, 96), '#fff1b0');
    ['#ffb3c8', '#ffe08a', '#a9ecd8', '#a9d8ff', '#d2c0ff'].forEach((color, i) => p.line(ellipse(270, 470, 700 - i * 26, 700 - i * 26), 13, color, 0.34));
  }),
  layers: [
    { speed: 0.05, top: 0, art: { w: TILE, h: 300, ox: 0, oy: 0, draw: (p) => {
      wrap(p, 150, 178, 0.9, () => puff(W, '#e3f3ff')(p));
      wrap(p, 395, 104, 0.62, () => puff('#ffe3ee', '#ffc9dc')(p));
      wrap(p, 560, 210, 0.7, () => balloon('#ff9ab4', '#ffe39a')(p));
      wrap(p, 760, 150, 1.05, () => puff('#fff6fa', '#ffd9e7')(p));
      wrap(p, 985, 96, 0.52, () => balloon('#8fdcf5', '#ffffff')(p));
      wrap(p, 1150, 190, 0.78, () => puff(W, '#e3f3ff')(p));
    } } },
    { speed: 0.1, alpha: 0.8, art: scenery(300, [
      [140, -30, 1.05, sundae('#e9defc', '#cdb8f5')], [420, -34, 1, castle], [690, -30, 0.85, sundae('#ffe6d2', '#e8b996')],
      [910, -30, 1.15, sundae('#d9f3fb', '#ffc3d6')], [1150, -34, 0.7, castle],
    ]) },
    { speed: 0.2, art: scenery(210, [
      ...([[120, 1], [560, 0.9], [980, 1.08]] as const).map(([x, s]) => [x, 70, s, (p: Pen) => p.fill(ellipse(0, 0, 560, 320), '#c4efdc')] as const),
      [90, -84, 0.7, cottage('#ffd9b0', '#ff9ab4')], [190, -76, 0.62, gumTree('#8fdcb6', '#ff9ab4')], [560, -70, 0.72, cottage('#ffe6c2', '#a98bff')],
      [650, -62, 0.7, candyTree('#ffb3c8', '#fff')], [930, -96, 0.75, gumTree('#9be0c0', '#ffd76b')], [1030, -98, 0.72, cottage('#ffd9b0', '#5fcfe8')], [1110, -88, 0.6, candyTree('#ffe08a', '#fff')],
      ...([[330, 0.95], [780, 1.05], [1240, 0.9]] as const).map(([x, s]) => [x, 84, s, (p: Pen) => {
        p.fill(ellipse(0, 0, 520, 290), '#a3e3c6');
        [[-120, -104], [-40, -130], [60, -126], [130, -100]].forEach(([dx, dy]) => p.fill(ellipse(dx, dy, 22, 8), '#8ed8b7'));
      }] as const),
    ]) },
    { speed: 0.36, alpha: 0.78, art: scenery(230, [
      [110, 6, 1, layerCake], [292, 6, 0.86, candyTree('#ffa9c0', '#ffe3ec')], [410, 6, 0.95, cupcake('#ffc0d6', '#ffe0ea', '#8fdcf5', '#b9ebfb', 'smile')],
      [585, 6, 0.9, softCream('#fff6ea', '#ffe4d2')], [735, 6, 0.95, donutArch], [905, 6, 0.95, gumball],
      [1055, 6, 0.9, cupcake('#cbb6ff', '#e6dbff', '#ffd76b', '#ffe6a3', 'sleep')], [1195, 6, 0.8, softCream('#c9f3e4', '#a9e8d4')],
    ]) },
    { speed: 0.62, alpha: 0.85, art: scenery(90, [
      [60, 4, 0.8, bush('#86d9a8', '#ff8fae')], [190, 4, 0.8, fence], [292, 4, 0.8, cane(1)], [470, 4, 0.7, bush('#9be3b4', '#ffd76b')],
      [600, 4, 0.8, signpost], [760, 4, 0.8, fence], [862, 4, 0.8, bush('#86d9a8', '#c5adff')], [1010, 4, 0.8, cane(-1)], [1050, 4, 0.8, cane(1)], [1190, 4, 0.7, bush('#9be3b4', '#ff8fae')],
    ]) },
  ],
  ground: cakeGround,
  ambient: sprinkles,
  treats,
  bigTreat,
  pit: ['#a8562c', '#7a3a1e'],
  platform: { base: '#e8ad66', top: '#ffb3c8', dot: '#bd7a3c' },
  looks: {
    low: [cakeLooks.berryMonster, { art: OBSTACLES.pudding, scale: 0.92, dy: 2 }, cakeLooks.fork, cakeLooks.cakeSlice, { art: OBSTACLES.thornCandy, scale: 0.8, dy: 4 }],
    tall: [cakeLooks.candle, { art: OBSTACLES.gummyStack, scale: 0.95, dy: 2 }, cakeLooks.macaronTower, { art: OBSTACLES.chocoTower, scale: 0.92, dy: 2 }],
    hang: [cakeLooks.pipingBag, { art: OBSTACLES.lollipop, lift: 57 }, cakeLooks.whisk, { art: OBSTACLES.donut, lift: 61 }],
    bob: [cakeLooks.flyingCup, floater(C.pink, wings(C.white))],
    drop: [cakeLooks.fallingDonut, cakeLooks.sugarStar],
  },
};
