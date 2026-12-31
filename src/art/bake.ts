import * as Phaser from 'phaser';
import { DETAIL } from '../screen';
import { Pen } from './Pen';

/** 貼圖與文字的烘焙倍率，依裝置螢幕決定（2～3 倍） */
export const ART_SCALE = DETAIL;

export interface ArtDef {
  /** 貼圖尺寸（遊戲座標） */
  w: number;
  h: number;
  /** 原點在貼圖內的位置；繪圖時以此為 (0,0) */
  ox: number;
  oy: number;
  draw: (pen: Pen) => void;
}

export function bake(scene: Phaser.Scene, key: string, def: ArtDef, scale: number = ART_SCALE): void {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, def.w * scale, def.h * scale);
  if (!tex) throw new Error(`無法建立貼圖 ${key}`);
  const ctx = tex.getContext();
  ctx.setTransform(scale, 0, 0, scale, def.ox * scale, def.oy * scale);
  def.draw(new Pen(ctx));
  tex.refresh();
}

/** 和 bake 結果相同，但把一大張切成幾條，一次只畫一條，分散到好幾個畫面 */
export function bakeStrips(scene: Phaser.Scene, key: string, def: ArtDef, scale: number, strips: number): (() => void)[] {
  if (scene.textures.exists(key)) return [];
  const canvas = document.createElement('canvas');
  const [w, h] = [Math.floor(def.w * scale), Math.floor(def.h * scale)];
  Object.assign(canvas, { width: w, height: h });
  // 用 CPU 畫：每一條畫完就是畫完，不會全部累積到上傳那一刻
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return [() => bake(scene, key, def, scale)];
  const edge = (i: number): number => Math.round((w * i) / strips);
  return [
    ...Array.from({ length: strips }, (_, i) => () => {
      ctx.save();
      ctx.beginPath();
      ctx.rect(edge(i), 0, edge(i + 1) - edge(i), h);
      ctx.clip();
      ctx.setTransform(scale, 0, 0, scale, def.ox * scale, def.oy * scale);
      def.draw(new Pen(ctx));
      ctx.restore();
    }),
    () => {
      if (!scene.textures.exists(key)) scene.textures.addCanvas(key, canvas);
    },
  ];
}

export function placeArt(scene: Phaser.Scene, key: string, def: Pick<ArtDef, 'w' | 'h' | 'ox' | 'oy'>, x: number, y: number): Phaser.GameObjects.Image {
  return scene.add
    .image(x, y, key)
    .setOrigin(def.ox / def.w, def.oy / def.h)
    .setScale(1 / ART_SCALE);
}
