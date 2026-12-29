import * as Phaser from 'phaser';
import { C, ellipse, path, Pen } from './Pen';

/** 企鵝底圖：所有角色共用這 12 格，換色與配件由程式畫上去 */
export const SHEET = { key: 'penguin', url: 'assets/penguin.webp', w: 360, h: 400, cols: 5 } as const;

interface Anchor {
  /** 頭頂（帽子底邊中央）與傾斜 */
  head: [x: number, y: number, tilt: number];
  /** 圍巾正面中央（領結、別針） */
  neck: [x: number, y: number];
  /** 嘴巴中心：換圍巾色時避開 */
  mouth: [x: number, y: number];
}

const run = (headY: number, neckY: number): Anchor => ({
  head: [208, headY, 0.06],
  neck: [234, neckY],
  mouth: [256, headY + 95],
});

/** 每一格的定位點，順序同圖集：0–7 奔跑、8 站立、9 跳躍、10 滑行、11 衝刺 */
const ANCHORS: Anchor[] = [
  run(123, 262), run(132, 271), run(130, 271), run(129, 270), run(124, 263), run(133, 273), run(133, 274), run(129, 270),
  { head: [211, 154, 0], neck: [211, 303], mouth: [209, 251] },
  { head: [210, 144, 0.04], neck: [233, 244], mouth: [249, 213] },
  { head: [218, 173, 0.2], neck: [222, 334], mouth: [263, 293] },
  run(133, 274),
];

export interface Skin {
  key: string;
  body?: string;
  scarf?: string;
  /** 以頭頂為原點畫帽子；頭寬約 190 */
  hat?: (pen: Pen) => void;
  /** 以圍巾正面為原點畫配件 */
  charm?: (pen: Pen) => void;
}

type Rgb = [number, number, number];
const rgb = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb;
const luma = (r: number, g: number, b: number): number => r * 0.3 + g * 0.59 + b * 0.11;

// 底圖的身體藍與圍巾紅，換色時以它們的亮度為基準保留明暗
const BODY_LUMA = luma(76, 91, 148);
const SCARF_LUMA = luma(226, 88, 84);

function tint(d: Uint8ClampedArray, i: number, to: Rgb, base: number, weight: number): void {
  const t = luma(d[i], d[i + 1], d[i + 2]) / base;
  for (let k = 0; k < 3; k++) {
    const c = t <= 1 ? to[k] * t : to[k] + (255 - to[k]) * Math.min(1, (t - 1) * 0.7);
    d[i + k] += (c - d[i + k]) * weight;
  }
}

function recolor(image: ImageData, skin: Skin): void {
  const d = image.data;
  const body = skin.body ? rgb(skin.body) : null;
  const scarf = skin.scarf ? rgb(skin.scarf) : null;
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const [r, g, b] = [d[i], d[i + 1], d[i + 2]];
    const max = Math.max(r, g, b);
    const span = max - Math.min(r, g, b);
    const sat = max ? span / max : 0;
    const weight = Phaser.Math.Clamp((sat - 0.14) / 0.14, 0, 1);
    if (!weight) continue;
    if (body && b === max && b - r > 8) tint(d, i, body, BODY_LUMA, weight);
    else if (scarf && r === max && sat > 0.4 && g - b < span * 0.2) {
      const n = i / 4;
      const x = n % image.width;
      const y = (n - x) / image.width;
      const cell = Math.floor(y / SHEET.h) * SHEET.cols + Math.floor(x / SHEET.w);
      const mouth = ANCHORS[cell]?.mouth;
      if (mouth && Math.hypot((x % SHEET.w) - mouth[0], (y % SHEET.h) - mouth[1]) < 29) continue;
      tint(d, i, scarf, SCARF_LUMA, 1);
    }
  }
}

/** 產生某個造型的圖集，回傳貼圖 key；重複呼叫會沿用 */
export function bakeSkin(scene: Phaser.Scene, skin: Skin): string {
  const key = `${SHEET.key}-${skin.key}`;
  if (scene.textures.exists(key)) return key;
  const source = scene.textures.get(SHEET.key).getSourceImage() as HTMLImageElement;
  const tex = scene.textures.createCanvas(key, source.width, source.height);
  if (!tex) throw new Error(`無法建立造型 ${skin.key}`);
  const ctx = tex.getContext();
  ctx.drawImage(source, 0, 0);
  if (skin.body || skin.scarf) {
    const pixels = ctx.getImageData(0, 0, source.width, source.height);
    recolor(pixels, skin);
    ctx.putImageData(pixels, 0, 0);
  }
  const pen = new Pen(ctx);
  ANCHORS.forEach(({ head, neck }, i) => {
    const x = (i % SHEET.cols) * SHEET.w;
    const y = Math.floor(i / SHEET.cols) * SHEET.h;
    tex.add(i, 0, x, y, SHEET.w, SHEET.h);
    if (skin.charm) pen.at(x + neck[0], y + neck[1], head[2], 1, () => skin.charm?.(pen));
    if (skin.hat) pen.at(x + head[0], y + head[1], head[2], 1, () => skin.hat?.(pen));
  });
  tex.refresh();
  return key;
}

export const CLASSIC: Skin = { key: 'classic' };

export const STRAWBERRY: Skin = {
  key: 'strawberry',
  body: '#f2809c',
  scarf: '#35bfa0',
  hat: (p) => {
    const cap = path('M-84 24C-86-22-48-78 0-80C48-78 86-22 84 24C56 4-56 4-84 24Z');
    p.shape(cap, '#ff4f6d', 9);
    p.clip(cap, () => ([[-52, -12], [-22, -34], [16, -26], [48, -14], [-8, -58], [28, -54], [-66, 10], [68, 10]] as const).forEach(
      ([x, y]) => p.fill(ellipse(x, y, 7, 11, x / 160), '#ffe08a'),
    ));
    p.shine(-38, -48, 24, 11, -0.8);
    p.shape(path('M0-74C-14-92-38-90-46-78C-32-74-26-62-30-52C-16-54-6-60 0-70C6-60 16-54 30-52C26-62 32-74 46-78C38-90 14-92 0-74Z'), '#57c26a', 7);
    p.line(path('M0-78Q2-92 10-98'), 13);
    p.line(path('M0-78Q2-92 10-98'), 6, '#57c26a');
  },
  charm: (p) => {
    for (let i = 0; i < 5; i++) p.at(0, 0, (i / 5) * Math.PI * 2, 1, () => p.shape(ellipse(0, -11, 15, 17), C.white, 5));
    p.fill(ellipse(0, 0, 14, 14), C.yellow);
  },
};
