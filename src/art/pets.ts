import type { PetId } from '../core/pets';
import type { ArtDef } from './bake';
import { C, ellipse, path, rect, star, type Face, type Pen } from './Pen';

/** 搭檔都畫成約 60x60 的小糰子，原點在底部中央 */
export const PET_BOX = { w: 116, h: 108, ox: 58, oy: 96 } as const;

const RUN_FRAMES = 6;
/** 依步伐畫出每一格；step、lift 為 -1～1 的前後與上下擺動 */
const runner = (draw: (p: Pen, step: number, lift: number) => void): ArtDef[] => Array.from({ length: RUN_FRAMES }, (_, i) => {
  const t = (i / RUN_FRAMES) * Math.PI * 2;
  return { ...PET_BOX, draw: (p) => draw(p, Math.sin(t), Math.cos(t)) };
});

interface Buddy {
  /** 手腳顏色：後側、前側 */
  limb: [back: string, front: string];
  body: (p: Pen, step: number, lift: number) => void;
  /** 隨步伐晃動的頭飾，原點在頭頂 */
  top?: { y: number; draw: (p: Pen) => void };
  face: [x: number, y: number, scale: number, mood?: Face];
  /** 前手拿的東西 */
  hold?: (p: Pen) => void;
}

/** 代表物長出小手小腳，邊跑邊擺動 */
const buddy = ({ limb: [back, front], body, top, face, hold }: Buddy): ArtDef[] => runner((p, step, lift) => {
  p.at(9, -9, step * 0.7, 1, () => p.shape(ellipse(3, 5, 18, 11), back, 5));
  p.at(-22, -30, 0.9 + step * 0.6, 1, () => p.shape(ellipse(-5, 3, 17, 10), back, 5));
  body(p, step, lift);
  p.at(-6, -8, -step * 0.7, 1, () => p.shape(ellipse(4, 5, 19, 12), front, 5));
  if (top) p.at(2, top.y, -0.08 - lift * 0.08, 1, () => top.draw(p));
  p.face(...face);
  p.at(28, -24, 0.2 + step * 0.25, 1, () => {
    hold?.(p);
    p.shape(ellipse(0, 1, 14, 10), front, 5);
  });
});

/** 一團圓球：先描全部外框再上色，看起來是一整朵 */
const fluff = (p: Pen, puffs: readonly (readonly [x: number, y: number, r: number, color: string])[]): void => {
  puffs.forEach(([x, y, r]) => p.line(ellipse(x, y, r, r), 6));
  puffs.forEach(([x, y, r, color]) => p.fill(ellipse(x, y, r + 1, r + 1), color));
};

const leaf = (p: Pen, color = '#6fcf62', vein = '#3f9a45'): void => {
  p.shape(path('M0 2C4-20 24-26 38-16C28 2 14 8 0 2Z'), color, 5);
  p.line(path('M7-3Q18-12 29-12'), 2.5, vein);
};

const SNOWBALL = buddy({
  limb: ['#a9d8f2', '#d3edfb'],
  body: (p) => {
    p.shape(ellipse(2, -33, 66, 60), '#fbfeff', 6);
    p.fill(ellipse(12, -14, 40, 16), '#cfe9f8', 0.7);
    [[-20, -44], [-24, -26], [-10, -14]].forEach(([x, y]) => p.fill(ellipse(x, y, 5, 5), '#bfe1f4'));
  },
  top: { y: -58, draw: (p) => {
    p.shape(ellipse(0, -20, 15, 13), C.white, 5);
    p.shape(path('M-24 4Q-22-16 0-16Q22-16 24 4Z'), '#6fc0f0', 5);
    p.shape(rect(-27, -2, 54, 11, 5), C.white, 5);
  } },
  face: [8, -32, 0.82],
});

const PEACH = buddy({
  limb: ['#ff94a2', '#ffc3b4'],
  body: (p) => {
    const body = path('M2-4C-24-4-36-24-32-42C-28-64-8-66 2-58C12-66 32-64 36-42C40-24 28-4 2-4Z');
    p.shape(body, '#ffb7a2', 6);
    p.clip(body, () => {
      p.fill(ellipse(-22, -36, 36, 50), '#ff8a98', 0.6);
      p.line(path('M2-60Q-8-48-6-36'), 4, '#ec7480');
    });
    p.shine(-18, -52, 12, 6);
  },
  top: { y: -58, draw: (p) => { p.line(path('M0 0V-8'), 6); leaf(p); p.at(0, 0, 0, 1, () => { p.ctx.scale(-1, 1); leaf(p); }); } },
  face: [9, -30, 0.82],
  // 大桃包
  hold: (p) => {
    p.shape(path('M10 9C-3 9-3-6 10-13C23-6 23 9 10 9Z'), '#fff6ee', 4);
    p.fill(path('M10-12C4-8 2-4 3 0Q10-5 17 0C18-4 16-8 10-12Z'), '#ffb0b8');
  },
});

const MINT = buddy({
  limb: ['#58cdb2', '#a9f0dc'],
  body: (p, step) => {
    // 糖果紙隨步伐開合
    p.at(-26, -34, step * 0.1, 1, () => p.shape(path('M0 0L-24-17L-20-3L-26 15Z'), '#d9fff3', 5));
    p.at(30, -40, -step * 0.1, 1, () => p.shape(path('M0 0L22-20L20-4L26 10Z'), '#d9fff3', 5));
    const ball = ellipse(2, -34, 60, 58);
    p.shape(ball, '#fafffd', 6);
    p.clip(ball, () => {
      for (let i = 0; i < 6; i++) p.at(2, -34, (i * Math.PI) / 3, 1, () => p.fill(path('M0 0Q14-14 6-36H-10Q4-16 0 0Z'), '#4fd6b8'));
      p.fill(ellipse(8, -28, 46, 32), '#f0fffa');
    });
    p.shine(-14, -54, 14, 6);
  },
  top: { y: -62, draw: (p) => leaf(p, '#4fcf86', '#2a9a5c') },
  face: [8, -31, 0.8],
});

const LEMON = buddy({
  limb: ['#efb51f', '#ffe67a'],
  body: (p) => {
    p.shape(path('M-40-36Q-34-42-28-46C-16-66 20-66 32-46Q40-42 46-34Q38-28 32-24C20-2-16-2-28-24Q-34-30-40-36Z'), '#ffdb40', 6);
    [[-22, -40], [-16, -22], [0, -12], [20, -14]].forEach(([x, y]) => p.fill(ellipse(x, y, 4, 4), '#e8ad1c'));
    p.shine(-12, -54, 14, 6);
  },
  top: { y: -60, draw: (p) => leaf(p) },
  face: [8, -34, 0.82],
  hold: (p) => p.shape(path('M12-17L1 2H9L6 14L21-4H12Z'), '#fff07a', 4),
});

const GRAPE = buddy({
  limb: ['#7b4cc4', '#b48bf0'],
  body: (p) => {
    const balls = [[-20, -52], [2, -56], [24, -52], [-26, -34], [32, -34], [-14, -18], [20, -18], [3, -10], [3, -34]] as const;
    balls.forEach(([x, y]) => p.line(ellipse(x, y, 28, 28), 6));
    balls.forEach(([x, y], i) => {
      p.shape(ellipse(x, y, 28, 28), i % 2 ? '#a878ec' : '#8f5cd8', 2.5);
      p.shine(x - 5, y - 6, 7, 5);
    });
    p.fill(ellipse(7, -32, 46, 30), '#b48bf0');
  },
  top: { y: -64, draw: (p) => {
    p.line(path('M0 2Q0-10-8-14'), 6);
    leaf(p, '#7ccf5e');
  } },
  face: [8, -34, 0.8],
  // 葡萄汁
  hold: (p) => {
    p.line(path('M14-10L18-22'), 4, C.pink);
    p.shape(path('M4-11H22L19 11H7Z'), '#eafaff', 4);
    p.fill(path('M6-4H20L18 9H8Z'), '#9563dd');
  },
});

/** 小水母用漂的，觸手擺動 */
const JELLYFISH = runner((p, step, lift) => {
  [-18, -6, 7, 19].forEach((x, i) => {
    const sway = (i % 2 ? step : lift) * 7;
    const d = path(`M${x}-26Q${x - 9 + sway}-14 ${x - 6 - sway * 0.6} ${-2 + Math.abs(sway) * 0.4}`);
    p.line(d, 10);
    p.line(d, 5, i % 2 ? '#d3f6ff' : '#ffd3e2');
  });
  p.at(0, lift * 2, 0, 1, () => {
    const dome = path('M-34-26C-38-78 42-78 38-26Q28-17 18-26Q8-17-2-26Q-12-17-20-26Q-28-18-34-26Z');
    p.shape(dome, '#86d6fa', 6);
    p.clip(dome, () => p.line(path('M-40-29Q0-40 42-29'), 7, '#c9f0ff'));
    p.shine(-14, -56, 15, 7);
    p.shape(star(-20, -62, 5, 13, 7), '#ffb0c4', 4);
    p.face(8, -42, 0.82);
  });
});

const PUDDING = buddy({
  limb: ['#e8a83c', '#ffe08a'],
  body: (p) => {
    p.shape(path('M-34-6Q-28-50-22-56Q2-64 26-56Q32-50 38-6Q2 2-34-6Z'), '#ffd968', 6);
    p.shape(path('M-26-46Q-24-61 2-61Q28-61 30-46Q28-34 21-40Q12-28 4-38Q-6-26-12-38Q-22-32-26-46Z'), '#b8622f', 4);
    p.shine(-8, -55, 14, 4, -0.1);
  },
  top: { y: -64, draw: (p) => {
    p.shape(path('M-15 4C-20-8-8-10-6-8C-4-17 6-17 7-8C12-11 21-6 16 4Z'), '#fffaf0', 5);
    p.shape(ellipse(1, -14, 12, 12), '#f0483e', 4);
  } },
  face: [8, -25, 0.8],
  // 飛盤鬆餅
  hold: (p) => {
    p.shape(ellipse(13, -6, 28, 13, -0.3), '#e8a552', 4);
    p.fill(ellipse(13, -8, 18, 6, -0.3), '#fff0a8');
  },
});

const COTTON = buddy({
  limb: ['#f29cc6', '#ffd3e8'],
  body: (p) => {
    fluff(p, [[-22, -24, 32, '#ffc6e0'], [26, -24, 34, '#c4e0ff'], [-20, -44, 36, '#ffd6ea'], [24, -44, 36, '#cfe6ff'], [2, -54, 38, '#ead9ff'], [2, -20, 40, '#f6dcf3'], [4, -36, 48, '#fbe9f8']]);
    p.line(path('M-24-50Q-18-58-10-54M4-64Q14-68 20-60'), 3.5, C.white);
    // 郵差包
    p.line(path('M-26-46Q-6-22 16-10'), 6);
    p.line(path('M-26-46Q-6-22 16-10'), 3, '#b8784a');
  },
  face: [9, -38, 0.8],
  hold: (p) => {
    p.shape(rect(0, -16, 27, 20, 3), '#fffaf4', 4);
    p.line(path('M2-14L13-5L25-14'), 2.5, '#e6a3bf');
    p.fill(ellipse(13, -4, 7, 7), C.pink);
  },
});

const MELON = buddy({
  limb: ['#ff5d70', '#ff97a3'],
  body: (p) => {
    const ball = ellipse(2, -33, 68, 60);
    p.shape(ball, '#74d46c', 6);
    p.clip(ball, () => [-28, -12, 14, 32].forEach((x) => p.line(path(`M${x * 0.3 + 2}-66L${x - 4}-48L${x + 5}-34L${x - 4}-20L${x * 0.4 + 2} 0`), 8, '#2f8f4a')));
    p.fill(ellipse(8, -29, 48, 30), '#a4e88f');
    p.shine(-16, -54, 14, 6);
  },
  top: { y: -61, draw: (p) => {
    p.line(path('M0 2Q-2-12 9-16'), 9);
    p.line(path('M0 2Q-2-12 9-16'), 4, '#3f9e58');
    p.shape(star(-13, -4, 5, 12, 6), C.yellow, 4);
  } },
  face: [8, -32, 0.82],
  hold: (p) => {
    p.shape(path('M2-6L24-12Q26 6 12 10Z'), '#5fc863', 4);
    p.fill(path('M5-5L20-9Q21 2 12 6Z'), '#ff5d70');
  },
});

const TEAPOT = buddy({
  limb: ['#5d9440', '#b5dc86'],
  body: (p) => {
    p.line(path('M-28-48C-56-52-54-14-28-18'), 14);
    p.line(path('M-28-48C-56-52-54-14-28-18'), 6, '#7ab552');
    p.shape(path('M28-22Q44-24 44-46L54-50Q56-14 28-8Z'), '#8fca62', 6);
    const pot = path('M-32-30C-32-56 36-56 36-30C36-8 24-4 2-4C-20-4-32-8-32-30Z');
    p.shape(pot, '#a5da78', 6);
    p.clip(pot, () => p.line(path('M-36-10Q2 0 40-10'), 9, '#6fae45'));
    p.shine(-18, -44, 13, 6);
  },
  top: { y: -50, draw: (p) => {
    p.shape(path('M-24 4Q-20-12 0-12Q20-12 24 4Z'), '#7ab552', 5);
    p.shape(ellipse(0, -15, 13, 11), '#ffb0c8', 5);
    p.line(path('M-6-25Q-12-31-5-36M7-25Q1-31 8-37'), 3, C.white);
  } },
  face: [5, -28, 0.82],
});

const MOCHI = buddy({
  limb: ['#f59ac0', '#ffd6e6'],
  body: (p) => {
    p.shape(path('M-36-14C-38-52-20-62 2-62C26-62 42-50 40-14Q36-3 2-3Q-32-3-36-14Z'), '#ffc6dd', 6);
    // 櫻葉包住底部
    p.shape(path('M-37-24Q-8-14 2-3Q-22-2-33-7Q-39-14-37-24ZM41-24Q14-14 2-3Q26-2 37-7Q43-14 41-24Z'), '#86c25c', 5);
    p.shine(-15, -51, 15, 7);
  },
  top: { y: -62, draw: (p) => {
    for (const pass of [0, 1]) for (let i = 0; i < 5; i++) p.at(0, -5, (i * Math.PI * 2) / 5, 1, () => (pass ? p.fill(ellipse(0, -8, 11, 13), '#fff0f6') : p.line(ellipse(0, -8, 11, 13), 5)));
    p.fill(ellipse(0, -5, 8, 8), '#ff7fae');
  } },
  face: [8, -37, 0.84],
  // 茶杯
  hold: (p) => {
    p.shape(path('M2-10H24Q23 8 13 8Q3 8 2-10Z'), '#fffaf4', 4);
    p.fill(ellipse(13, -9, 17, 5), '#ffb3d1');
  },
});

const BUCKET = buddy({
  limb: ['#ffb52e', '#ffe08a'],
  body: (p) => {
    fluff(p, [[-20, -58, 24, '#fff3c4'], [24, -58, 24, '#fff3c4'], [-6, -66, 26, '#fffdf0'], [13, -67, 26, '#fff3c4'], [3, -56, 26, '#fffdf0']]);
    p.line(path('M-24-58Q-18-64-13-57M-6-70Q1-76 6-69M18-64Q25-70 29-61'), 3, '#efc04c');
    const cup = path('M-34-52H38L30-6Q2 0-26-6Z');
    p.shape(cup, '#fffaf4', 6);
    p.clip(cup, () => [-26, -3, 20, 40].forEach((x) => p.fill(path(`M${x - 5}-56H${x + 7}L${x * 0.8 + 6} 2H${x * 0.8 - 4}Z`), '#f0483e')));
    p.fill(ellipse(7, -27, 48, 30), '#fffaf4');
  },
  face: [7, -29, 0.84],
});

const COIN = buddy({
  limb: ['#7a4a33', '#a5683f'],
  body: (p) => {
    // 掀開的金箔露出巧克力
    p.shape(ellipse(-3, -34, 66, 62), '#e8a21c', 6);
    p.shape(ellipse(4, -34, 62, 62), '#ffd24a', 4);
    p.line(ellipse(4, -34, 49, 49), 3, '#e8a21c');
    p.shape(path('M-14-60Q8-70 28-54Q18-50 14-42Q6-50-2-46Q-6-56-14-60Z'), '#7a4a33', 4);
    p.shape(path('M14-42Q20-36 32-40Q34-50 28-55Q18-51 14-42Z'), '#fff0a8', 3);
    p.shine(-15, -48, 8, 13, 0.5);
  },
  face: [7, -29, 0.84],
  hold: (p) => p.shape(rect(3, -15, 20, 17, 6), '#fffaf4', 4),
});

/** 小月亮戴著睡帽打瞌睡 */
const MOON = buddy({
  limb: ['#e8b83c', '#ffeaa0'],
  body: (p) => {
    p.shape(path('M16-66C-24-70-40-46-34-26C-28-4 4 2 26-10C4-10-4-24-2-38C0-52 8-62 16-66Z'), '#ffdf6e', 6);
    p.shape(ellipse(5, -32, 58, 54), '#ffe88f', 6);
    [[-14, -48], [24, -46], [26, -20]].forEach(([x, y]) => p.fill(ellipse(x, y, 8, 6), '#f3c955'));
  },
  top: { y: -54, draw: (p) => {
    p.shape(path('M-22 4C-18-22 8-30-24-34C-46-30-40-14-36-8C-30-16-24-10-22 4Z'), '#5a4fc0', 5);
    p.shape(path('M-24 4C-20-24 18-26 24 4Z'), '#5a4fc0', 5);
    p.fill(star(3, -9, 5, 7, 3.5), C.yellow);
    p.shape(rect(-27, -2, 54, 10, 5), '#fffaf4', 5);
    p.shape(ellipse(-37, -6, 12, 12), C.white, 4);
  } },
  face: [8, -28, 0.84, 'sleep'],
  hold: (p) => p.shape(star(13, -7, 5, 13, 6.5), C.yellow, 4),
});

const CLOUD = runner((p, step, lift) => {
  // 彩虹尾巴跟著飄
  (['#ff6f8b', '#ffc04a', '#6fdc9a', '#6fb8ff'] as const).forEach((color, i, all) => {
    const y = -46 + i * 9;
    const d = path(`M-10 ${y}Q-32 ${y - 8 + step * 6} -50 ${y + 4 - lift * 5}`);
    if (!i) p.line(path(`M-10 ${y + 13}Q-32 ${y + 5 + step * 6} -50 ${y + 17 - lift * 5}`), all.length * 9 + 6);
    p.line(d, 10, color);
  });
  p.at(0, lift * 2, 0, 1, () => {
    fluff(p, [[-16, -26, 34, '#ffffff'], [32, -26, 32, '#ffffff'], [-6, -46, 38, '#ffffff'], [22, -46, 36, '#ffffff'], [8, -26, 44, '#ffffff']]);
    p.fill(ellipse(8, -14, 48, 10), '#d5e6fb', 0.8);
    p.shape(star(28, -62, 5, 12, 6), C.yellow, 4);
    p.face(10, -34, 0.88);
  });
  p.at(38, -22, step * 0.4, 1, () => p.shape(ellipse(0, 0, 14, 10), '#eef5ff', 5));
});

/** 小草莓：代表物本身長出小手小腳，手上拿著藥水 */
const BERRY = runner((p, step, lift) => {
  p.at(9, -9, step * 0.7, 1, () => p.shape(ellipse(3, 5, 18, 11), '#ffb7c2', 5));
  p.at(-20, -30, 0.9 + step * 0.6, 1, () => p.shape(ellipse(-5, 3, 17, 10), '#ff6b85', 5));
  p.shape(path('M2-4C-20-4-38-34-32-54C-27-70-10-68 2-64C14-68 31-70 36-54C42-34 24-4 2-4Z'), '#ff4767', 6);
  [[-22, -52], [-24, -36], [-14, -20], [2, -12], [18, -20], [30, -34]].forEach(([x, y]) => p.fill(ellipse(x, y, 4, 6), '#ffe08a'));
  p.shine(-16, -58, 12, 6, -0.5);
  p.at(-6, -8, -step * 0.7, 1, () => p.shape(ellipse(4, 5, 19, 12), '#ffb7c2', 5));
  // 葉子帽隨步伐晃動
  p.at(2, -62, -0.08 - lift * 0.08, 1, () => {
    p.line(path('M0-6Q0-18 8-22'), 9);
    p.line(path('M0-6Q0-18 8-22'), 4, '#3f9e58');
    p.shape(path('M0 8L-10-1L-30 4L-20-9L-26-18L-7-13L0-20L7-13L26-18L20-9L30 4L10-1Z'), '#5fd07c', 5);
  });
  p.face(8, -38, 0.82);
  p.at(27, -24, 0.2 + step * 0.25, 1, () => {
    p.shape(path('M7-15H15V-8Q23-3 21 5Q19 12 11 12Q3 12 1 5Q-1-3 7-8Z'), '#ffd1dc', 4);
    p.fill(ellipse(11, 5, 13, 9), C.pink);
    p.shape(ellipse(0, 1, 14, 10), '#ff6b85', 5);
  });
});

/** 每隻搭檔的跑步動畫 */
export const PET_RUN: Record<PetId, ArtDef[]> = {
  bobo: SNOWBALL, peach: PEACH, mint: MINT, lemon: LEMON, strawberry: BERRY,
  grape: GRAPE, sea: JELLYFISH, caramel: PUDDING, cotton: COTTON, melon: MELON,
  matcha: TEAPOT, sakura: MOCHI, popcorn: BUCKET, cocoa: COIN,
  star: MOON, rainbow: CLOUD,
};
