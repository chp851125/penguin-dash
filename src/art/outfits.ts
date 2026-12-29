import type { PenguinId } from '../core/penguins';
import { C, ellipse, path, type Pen } from './Pen';

export interface Outfit {
  /** 以頭部圓心為原點；頭是半徑約 94 的圓，臉從 y = -48 往下 */
  hat?: (pen: Pen) => void;
  /** 以圍巾正面為原點 */
  charm?: (pen: Pen) => void;
}

const LINE = 9;

/** 企鵝的帽子與配件 */
export const OUTFITS: Partial<Record<PenguinId, Outfit>> = {
  strawberry: {
    // 倒扣的草莓帽：籽、葉片帽沿、頂端的蒂
    hat: (p) => {
      const cap = path('M-93-46C-108-108-58-150 0-150C58-150 108-108 93-46Q0-74-93-46Z');
      p.shape(cap, '#ff3f62', LINE);
      p.clip(cap, () => {
        p.fill(ellipse(66, -80, 80, 110), '#d92650', 0.35);
        [[-68, -86], [-36, -114], [-34, -80], [2, -98], [2, -132], [38, -112], [36, -78], [70, -88]].forEach(([x, y]) => p.fill(ellipse(x, y, 9, 14, x / 160), '#ffe08a'));
      });
      p.shine(-52, -112, 32, 14, -0.7);
      p.line(path('M0-146Q0-162 12-170'), 14);
      p.line(path('M0-146Q0-162 12-170'), 6, '#3f9e58');
      p.shape(path('M0-138L-42-128L-24-150L-40-164L-10-158L0-172L10-158L40-164L24-150L42-128Z'), '#5fd07c', LINE - 1);
      p.shape(path('M-97-42L-92-62Q0-88 92-62L97-42L76-50L60-34L44-54L24-40L2-58L-22-40L-42-54L-60-34L-76-50Z'), '#5fd07c', LINE - 1);
    },
    // 草莓花
    charm: (p) => {
      for (const pass of [0, 1]) for (let i = 0; i < 5; i++) p.at(0, 0, (i * Math.PI * 2) / 5, 1, () => (pass ? p.fill(ellipse(0, -13, 17, 18), C.white) : p.shape(ellipse(0, -14, 19, 20), C.white, 6)));
      p.fill(ellipse(0, 0, 15, 15), C.yellow);
    },
  },
  peach: {
    // 水蜜桃帽：葉子、桃子縫線、鮮奶油帽沿
    hat: (p) => {
      const cap = path('M-92-44C-104-116-44-142-4-122C40-144 104-114 92-44Q0-76-92-44Z');
      p.shape(cap, '#ffb199', LINE);
      p.clip(cap, () => {
        p.fill(ellipse(58, -76, 92, 78), '#ff8a94', 0.55);
        p.line(path('M-4-122Q-24-92-10-58'), 6, '#e8707c');
      });
      p.shine(-50, -100, 34, 16, -0.6);
      p.line(path('M-3-122Q-4-138 8-148'), 13);
      p.line(path('M-3-122Q-4-138 8-148'), 6, '#a8623c');
      p.shape(path('M4-134C20-166 56-160 68-140C48-122 22-120 4-134Z'), '#7ed36f', LINE - 1);
      p.line(path('M14-136Q36-146 54-140'), 4, '#4fae52');
      p.shape(path('M-96-42C-104-62-82-70-74-60C-66-80-42-80-36-66C-26-84-2-84 4-68C14-84 38-82 42-66C54-78 74-74 78-58C92-66 104-54 96-42C60-60-56-60-96-42Z'), '#fff8f2', LINE - 1);
    },
    // 小桃花
    charm: (p) => {
      for (let i = 0; i < 5; i++) p.at(0, 0, (i * Math.PI * 2) / 5, 1, () => p.shape(ellipse(0, -14, 17, 20), '#ff8fb0', 6));
      for (let i = 0; i < 5; i++) p.at(0, 0, (i * Math.PI * 2) / 5, 1, () => p.fill(ellipse(0, -13, 15, 18), '#ff8fb0'));
      p.fill(ellipse(0, 0, 13, 13), C.yellow);
    },
  },
};
