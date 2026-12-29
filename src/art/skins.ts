import * as Phaser from 'phaser';
import { C, ellipse, path, Pen } from './Pen';

/** 企鵝底圖：所有角色共用這 13 格，換色與配件由程式畫上去 */
export const SHEET = { key: 'penguin', url: 'assets/penguin.webp', w: 360, h: 400, cols: 5 } as const;

interface Anchor {
  /** 頭部圓心與傾斜；頭約是半徑 HEAD_R 的圓 */
  head: [x: number, y: number, tilt: number];
  /** 圍巾正面中央（領結、別針） */
  neck: [x: number, y: number];
  /** 嘴巴中心：換圍巾色時避開 */
  mouth: [x: number, y: number];
}

/** 頭的半徑（含外框）。畫帽子時外緣要略大於它，才會包住頭 */
export const HEAD_R = 94;

const run = (headY: number, neckY: number): Anchor => ({
  head: [208, headY, 0.06],
  neck: [234, neckY],
  mouth: [256, headY + 11],
});

/** 每一格的定位點，順序同圖集：0–7 奔跑、8 站立、9 跳躍、10 滑行、11 衝刺、12 受傷 */
const ANCHORS: Anchor[] = [
  run(209, 262), run(216, 271), run(214, 271), run(213, 270), run(210, 263), run(217, 273), run(217, 274), run(213, 270),
  { head: [211, 248, 0], neck: [211, 303], mouth: [209, 251] },
  { head: [208, 212, 0.08], neck: [232, 266], mouth: [257, 226] },
  { head: [211, 267, 0.2], neck: [222, 334], mouth: [263, 293] },
  run(217, 274),
  run(213, 270),
];

export interface Skin {
  key: string;
  body?: string;
  scarf?: string;
  /** 以頭部圓心為原點畫帽子 */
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
    const brim = 'C82-48 50-63 4-63C-46-63-82-48-96-18';
    p.clip(ellipse(0, 0, HEAD_R * 2 - 6, HEAD_R * 2 - 6), () => p.line(path(`M96-18${brim}`), 20, C.ink, 0.16));
    const hood = path(`M-96-18C-102-78-62-130 0-132C62-130 102-78 96-18${brim}Z`);
    p.shape(hood, '#ff4f6d', 9);
    p.clip(hood, () => {
      ([[-76, -52], [-52, -80], [-18, -76], [20, -80], [54, -78], [78, -50], [-34, -106], [2, -104], [38, -106]] as const).forEach(
        ([x, y]) => p.fill(ellipse(x, y, 7, 11, x / 110), '#ffe08a'),
      );
      p.line(path(`M96-18${brim}`), 15, '#ff8ba0');
    });
    p.shine(-58, -98, 22, 10, -0.8);
    p.at(0, -52, 0, 1, () => {
      p.shape(path('M0-74C-14-92-38-90-46-78C-32-74-26-62-30-52C-16-54-6-60 0-70C6-60 16-54 30-52C26-62 32-74 46-78C38-90 14-92 0-74Z'), '#57c26a', 7);
      p.line(path('M0-78Q2-92 10-98'), 13);
      p.line(path('M0-78Q2-92 10-98'), 6, '#57c26a');
    });
  },
  charm: (p) => {
    for (let i = 0; i < 5; i++) p.at(0, 0, (i / 5) * Math.PI * 2, 1, () => p.shape(ellipse(0, -11, 15, 17), C.white, 5));
    p.fill(ellipse(0, 0, 14, 14), C.yellow);
  },
};
