import type { PetId } from '../core/pets';
import type { ArtDef } from './bake';
import { C, ellipse, path, rect, star, type Pen } from './Pen';

/** 寵物都畫成約 60x60 的小糰子，原點在底部中央 */
const pet = (draw: (p: Pen) => void): ArtDef => ({ w: 116, h: 108, ox: 58, oy: 96, draw });

const blob = (p: Pen, color: string, w = 58, h = 48): void => {
  p.shape(path(`M${-w / 2} ${-h * 0.4}Q${-w / 2} ${-h} 0 ${-h}Q${w / 2} ${-h} ${w / 2} ${-h * 0.4}Q${w / 2} 0 0 0Q${-w / 2} 0 ${-w / 2} ${-h * 0.4}Z`), color, 7);
};

const RUN_FRAMES = 6;
/** 全身會跑的寵物：依步伐畫出每一格；step 為 -1～1 的前後擺動 */
const runner = (draw: (p: Pen, step: number, lift: number) => void): ArtDef[] => Array.from({ length: RUN_FRAMES }, (_, i) => {
  const t = (i / RUN_FRAMES) * Math.PI * 2;
  return pet((p) => draw(p, Math.sin(t), Math.cos(t)));
});

const BUNNY = runner((p, step, lift) => {
  const [fur, dark, cream] = ['#ffc2d6', '#ff94b4', '#fff6f0'];
  // 後側的手腳先畫，被身體擋住
  p.at(6, -9, step * 0.7, 1, () => p.shape(ellipse(3, 5, 17, 11), dark, 5));
  p.shape(ellipse(-23, -17, 17, 17), cream, 5);
  // 馬卡龍背包
  p.shape(rect(-31, -36, 18, 26, 8), '#b79bff', 5);
  p.line(path('M-30-23H-14'), 4, cream);
  p.shape(ellipse(-2, -19, 36, 32), fur, 6);
  p.fill(ellipse(5, -15, 19, 20), cream);
  p.at(-7, -8, -step * 0.7, 1, () => p.shape(ellipse(4, 5, 19, 12), fur, 5));
  // 耳朵隨步伐往後甩
  [[-13, -0.55], [4, -0.2]].forEach(([x, r]) => p.at(x, -62, r - lift * 0.12, 1, () => {
    p.shape(path('M-7 4C-15-34 13-34 8 4Z'), fur, 6);
    p.fill(path('M-3 0C-7-24 7-24 4 0Z'), dark);
  }));
  p.shape(path('M-27-45C-27-70 29-70 31-45C32-28 18-24 3-24C-14-24-27-28-27-45Z'), fur, 6);
  p.fill(ellipse(-6, -36, 10, 6), dark);
  p.fill(ellipse(25, -36, 9, 6), dark);
  [[1, -44], [20, -44]].forEach(([x, y]) => {
    p.fill(ellipse(x, y, 8, 11), C.ink);
    p.fill(ellipse(x + 1.5, y - 3, 3.5, 4), C.white);
  });
  p.fill(ellipse(11, -38, 5, 4), '#e2557f');
  p.line(path('M7-34Q11-30 15-34'), 2.8);
  // 頭上的小蝴蝶結
  p.shape(path('M-13-63L-25-71V-55ZM-13-63L-1-71V-55Z'), C.yellow, 4);
  p.fill(ellipse(-13, -63, 7, 7), C.orange);
  p.at(12, -20, 0.5 + step * 0.5, 1, () => p.shape(ellipse(3, 2, 14, 9), fur, 5));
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

/** 有跑步動畫的寵物；沒有列在這裡的只彈跳 */
export const PET_RUN: Partial<Record<PetId, ArtDef[]>> = { bunny: BUNNY, berry: BERRY };

export const PET_ART: Record<PetId, ArtDef> = {
  bunny: BUNNY[0],
  sheep: pet((p) => {
    const wool = new Path2D();
    for (let i = 0; i < 9; i++) {
      const t = (i / 9) * Math.PI * 2;
      wool.addPath(ellipse(Math.cos(t) * 24, -30 + Math.sin(t) * 20, 26, 26));
    }
    p.line(wool, 7);
    p.fill(wool, C.white);
    p.fill(ellipse(0, -30, 56, 48), C.white);
    p.shape(ellipse(4, -26, 42, 34), '#ffe2cf', 5);
    p.face(4, -26, 0.75, 'sleep');
  }),
  mouse: pet((p) => {
    [-1, 1].forEach((s) => {
      p.shape(ellipse(s * 22, -48, 28, 28), '#e7b06b', 6);
      p.fill(ellipse(s * 22, -48, 14, 14), '#ffd9a3');
    });
    p.line(path('M26-8Q46-10 46-28'), 5);
    blob(p, '#e7b06b');
    [[-18, -36], [16, -38], [22, -10]].forEach(([x, y]) => p.fill(ellipse(x, y, 5, 5), '#9c6230'));
    p.face(0, -20, 0.9);
  }),
  turtle: pet((p) => {
    p.shape(ellipse(30, -24, 32, 30), '#9fe0b0', 6);
    [-20, 14].forEach((x) => p.shape(rect(x, -10, 14, 12, 5), '#9fe0b0', 6));
    p.shape(path('M-36-12Q-36-56-2-56Q30-56 30-12Z'), '#ff9fbe', 7);
    p.shape(rect(-38, -20, 70, 10, 5), '#fff3e0', 5);
    p.fill(ellipse(-10, -42, 20, 10, -0.3), C.white, 0.6);
    p.fill(ellipse(28, -27, 5, 7), C.ink);
    p.fill(ellipse(39, -27, 5, 7), C.ink);
    p.line(path('M31-19Q34-16 37-19'), 3);
  }),
  berry: BERRY[0],
  dog: pet((p) => {
    blob(p, '#ffe08a', 60, 50);
    [-1, 1].forEach((s) => p.shape(path(`M${s * 20}-50Q${s * 42}-50 ${s * 38}-20Q${s * 28}-16 ${s * 24}-34Z`), '#b8683c', 6));
    p.fill(path('M-20-46Q0-56 20-46Q12-34 4-42Q-6-32-20-46Z'), '#b8683c');
    p.face(0, -22, 0.9);
    p.fill(path('M-3-10Q2 2 6-10Z'), C.pink);
  }),
  bird: pet((p) => {
    p.shape(ellipse(0, -30, 58, 54), '#ffb0cd', 7);
    p.fill(ellipse(0, -22, 30, 28), '#ffe3ee');
    ([[-18, -46, C.yellow, 0.5], [2, -52, C.mint, -0.3], [18, -44, C.white, 0.7]] as const).forEach(([x, y, color, r]) => p.at(x, y, r, 1, () => p.fill(rect(-5, -2, 10, 4, 2), color)));
    p.shape(ellipse(-28, -26, 16, 26, 0.4), '#ff86b0', 6);
    p.fill(ellipse(-6, -32, 6, 8), C.ink);
    p.fill(ellipse(16, -32, 6, 8), C.ink);
    p.shape(path('M0-28H12L6-19Z'), C.orange, 4);
  }),
  jellyfish: pet((p) => {
    [-16, -5, 6, 17].forEach((x) => {
      p.line(path(`M${x}-24Q${x + 7}-14 ${x} 0`), 9);
      p.line(path(`M${x}-24Q${x + 7}-14 ${x} 0`), 4.5, '#c9f3ff');
    });
    p.shape(path('M-32-24C-34-72 34-72 32-24Q22-16 11-24Q0-16-11-24Q-22-16-32-24Z'), '#8fdcfa', 7);
    p.shine(-14, -50, 14, 7);
    p.face(0, -38, 0.85);
  }),
  dragon: pet((p) => {
    p.shape(path('M-22-30Q-50-56-46-22Q-36-26-22-14Z'), '#c6fbe6', 6);
    [-12, 6].forEach((x) => p.shape(path(`M${x - 6}-46L${x}-66L${x + 8}-46Z`), '#fff0b5', 5));
    blob(p, '#56cfae', 60, 50);
    p.fill(ellipse(4, -8, 30, 14), '#c6fbe6');
    p.face(4, -26, 0.95);
  }),
  fox: pet((p) => {
    p.shape(path('M-22-8Q-56-4-46-44Q-34-34-18-22Z'), '#ff9b4a', 6);
    p.fill(path('M-47-43Q-52-24-42-18Q-36-28-47-43Z'), '#fff3dc');
    [-1, 1].forEach((s) => p.shape(path(`M${s * 8}-46L${s * 26}-68L${s * 28}-36Z`), '#ff9b4a', 6));
    blob(p, '#ff9b4a');
    p.fill(ellipse(0, -10, 34, 18), '#fff3dc');
    p.face(0, -24, 0.85);
    p.shape(star(0, -46, 5, 9, 4.5), C.yellow, 4);
  }),
  cat: pet((p) => {
    p.line(path('M-24-8Q-50-10-42-40'), 13);
    p.line(path('M-24-8Q-50-10-42-40'), 7, '#6a5fc4');
    [-1, 1].forEach((s) => p.shape(path(`M${s * 8}-44L${s * 24}-66L${s * 28}-34Z`), '#6a5fc4', 6));
    blob(p, '#6a5fc4');
    p.fill(path('M4-52A10 10 0 1 0 10-38A8 8 0 0 1 4-52Z'), '#ffe07a');
    p.fill(ellipse(0, -20, 46, 26), '#8d82e0');
    p.face(0, -22, 0.9);
  }),
};
