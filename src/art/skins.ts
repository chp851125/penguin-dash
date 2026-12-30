import * as Phaser from 'phaser';
import type { ClassicId, PenguinId } from '../core/penguins';
import { CAST_ART } from './cast';
import { OUTFITS } from './outfits';
import { Pen } from './Pen';

/** 企鵝底圖：所有角色共用這 13 格，換色與配件由程式畫上去 */
export const SHEET = { key: 'penguin', url: 'assets/penguin.webp', w: 360, h: 400, cols: 5 } as const;

/** 體力歸零時趴倒的圖（使用者提供，已去背、縮到和圖集相同比例）；上方留空間給帽子 */
export const FAINT = { key: 'penguin-lying', url: 'assets/penguin-faint.webp', w: 440, h: 275, x: 10, y: 55, foot: 262 } as const;
const FAINT_ANCHOR = { head: [302, 163, 0.1], neck: [186, 177], sweat: [228, 147] } as const;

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
const HAT_HEIGHT = 0.76;
/** 帽子左右收窄，帽沿才會貼合頭型 */
const HAT_WIDTH = 0.88;
const HAT_BRIM = -46;

const run = (headY: number, neckY: number): Anchor => ({
  head: [208, headY, 0.06],
  neck: [234, neckY],
  mouth: [256, headY + 11],
});

/** 每一格的定位點，順序同圖集：0–7 奔跑、8 站立、9 跳躍、10 滑行、11 衝刺、12 受傷 */
const ANCHORS: Anchor[] = [
  run(209, 262), run(216, 271), run(214, 271), run(213, 270), run(210, 263), run(217, 273), run(217, 274), run(213, 270),
  { head: [211, 248, 0], neck: [211, 303], mouth: [209, 251] },
  { head: [212, 197, 0.06], neck: [241, 251], mouth: [247, 202] },
  { head: [212, 271, 0.2], neck: [228, 349], mouth: [262, 301] },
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

/** only：整張圖就是某一格時給格號，趴倒的圖給 'faint'，否則依位置判斷 */
function recolor(image: ImageData, skin: Skin, only?: number | 'faint'): void {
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
    if (body && b === max && b - r > 8) {
      // 汗滴維持水藍色
      const n = i / 4;
      const [sx, sy] = FAINT_ANCHOR.sweat;
      if (only === 'faint' && luma(r, g, b) > 125 && Math.hypot((n % image.width) - sx, Math.floor(n / image.width) - sy) < 22) continue;
      tint(d, i, body, BODY_LUMA, weight);
    }
    else if (scarf && r === max && sat > 0.4 && g - b < span * 0.2) {
      if (only === 'faint') {
        tint(d, i, scarf, SCARF_LUMA, 1);
        continue;
      }
      const n = i / 4;
      const x = n % image.width;
      const y = (n - x) / image.width;
      const cell = only ?? Math.floor(y / SHEET.h) * SHEET.cols + Math.floor(x / SHEET.w);
      const mouth = ANCHORS[cell]?.mouth;
      if (mouth && Math.hypot((x % SHEET.w) - mouth[0] + (only === undefined ? 0 : IDLE_SHIFT), (y % SHEET.h) - mouth[1]) < 29) continue;
      tint(d, i, scarf, SCARF_LUMA, 1);
    }
  }
}

/** 在某一格畫上配件；x、y 是那一格的左上角 */
function dress(pen: Pen, skin: Skin, { head, neck }: { head: readonly [number, number, number]; neck: readonly [number, number] }, x: number, y: number): void {
  if (skin.charm) pen.at(x + neck[0], y + neck[1], head[2], 1, () => skin.charm?.(pen));
  if (skin.hat) pen.at(x + head[0], y + head[1], head[2], 1, () => {
    // 以帽沿為準壓低，避免滑行時帽子頂到懸掛的障礙
    pen.ctx.transform(HAT_WIDTH, 0, 0, HAT_HEIGHT, 0, HAT_BRIM * (1 - HAT_HEIGHT));
    skin.hat?.(pen);
  });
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
  ANCHORS.forEach((anchor, i) => {
    const x = (i % SHEET.cols) * SHEET.w;
    const y = Math.floor(i / SHEET.cols) * SHEET.h;
    tex.add(i, 0, x, y, SHEET.w, SHEET.h);
    dress(pen, skin, anchor, x, y);
  });
  tex.refresh();
  return key;
}

const IDLE = 8;
/** 站立圖的身體中心比格子中心偏右，頭像要移回來 */
const IDLE_SHIFT = ANCHORS[IDLE].head[0] - SHEET.w / 2;

/** 只畫站立那一格，給選角畫面用，比整張圖集省記憶體 */
export function bakePortrait(scene: Phaser.Scene, skin: Skin): string {
  const key = `portrait-${skin.key}`;
  if (scene.textures.exists(key)) return key;
  const tex = scene.textures.createCanvas(key, SHEET.w, SHEET.h);
  if (!tex) throw new Error(`無法建立頭像 ${skin.key}`);
  const ctx = tex.getContext();
  const source = scene.textures.get(SHEET.key).getSourceImage() as HTMLImageElement;
  ctx.drawImage(source, -(IDLE % SHEET.cols) * SHEET.w - IDLE_SHIFT, -Math.floor(IDLE / SHEET.cols) * SHEET.h);
  if (skin.body || skin.scarf) {
    const pixels = ctx.getImageData(0, 0, SHEET.w, SHEET.h);
    recolor(pixels, skin, IDLE);
    ctx.putImageData(pixels, 0, 0);
  }
  dress(new Pen(ctx), skin, ANCHORS[IDLE], -IDLE_SHIFT, 0);
  tex.refresh();
  return key;
}

/** 趴倒的樣子，用到時才產生 */
export function bakeFaint(scene: Phaser.Scene, skin: Skin): string {
  const key = `${SHEET.key}-${skin.key}-faint`;
  if (scene.textures.exists(key)) return key;
  const tex = scene.textures.createCanvas(key, FAINT.w, FAINT.h);
  if (!tex) throw new Error(`無法建立造型 ${skin.key}`);
  const ctx = tex.getContext();
  ctx.drawImage(scene.textures.get(FAINT.key).getSourceImage() as HTMLImageElement, FAINT.x, FAINT.y);
  if (skin.body || skin.scarf) {
    const pixels = ctx.getImageData(0, 0, FAINT.w, FAINT.h);
    recolor(pixels, skin, 'faint');
    ctx.putImageData(pixels, 0, 0);
  }
  dress(new Pen(ctx), skin, FAINT_ANCHOR, 0, 0);
  tex.refresh();
  return key;
}

/** 釋放目前用不到的造型圖集 */
export function releaseSkins(scene: Phaser.Scene, keep: readonly Skin[]): void {
  const used = new Set(keep.map((skin) => `${SHEET.key}-${skin.key}`));
  for (const key of scene.textures.getTextureKeys()) {
    if (key === FAINT.key || !key.startsWith(`${SHEET.key}-`) || used.has(key)) continue;
    scene.anims.remove(`${key}-run`);
    scene.textures.remove(key);
  }
}

const skin = (key: ClassicId, body?: string, scarf?: string): Skin => ({ key, body, scarf, ...OUTFITS[key] });

/** 企鵝的配色；帽子與配件在 outfits.ts 與 cast/ */
export const SKINS: Record<PenguinId, Skin> = {
  bobo: skin('bobo'),
  peach: skin('peach', '#f28a9e', '#f3ecff'),
  mint: skin('mint', '#33b597', '#3f7fe0'),
  lemon: skin('lemon', '#e6ad1e', '#46b06a'),
  strawberry: skin('strawberry', '#de5467', '#5cc277'),
  grape: skin('grape', '#8a5fd0', '#ffc93a'),
  sea: skin('sea', '#45a6e6', '#f2f6ff'),
  caramel: skin('caramel', '#a7683c', '#ff9636'),
  cotton: skin('cotton', '#8db4ee', '#ff9ccb'),
  melon: skin('melon', '#3f9f58', '#ff5468'),
  matcha: skin('matcha', '#7bab49', '#ff9cba'),
  sakura: skin('sakura', '#df7cc0', '#e2485a'),
  popcorn: skin('popcorn', '#ec6238', '#ffd24a'),
  cocoa: skin('cocoa', '#7d4d38', '#fff0dc'),
  star: skin('star', '#392e88', '#ffc93a'),
  rainbow: skin('rainbow', '#7f74ee', '#ff86c4'),
  ...Object.fromEntries(Object.entries(CAST_ART).map(([key, { body, scarf, hat, emblem }]) => [key, { key, body, scarf, hat, charm: emblem }])),
} as Record<PenguinId, Skin>;
