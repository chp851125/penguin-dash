import type * as Phaser from 'phaser';
import { bakePortrait, SKINS } from '../src/art/skins';
import { Pen } from '../src/art/Pen';
import { PET_RUN } from '../src/art/pets';
import { RIDES, SKILL_TREATS } from '../src/art/skillArt';
import { TREASURE_ART } from '../src/art/treasures';
import type { ArtDef } from '../src/art/bake';
import type { PenguinId } from '../src/core/penguins';

/** 只在開發時用：把角色、搭檔、點心、坐騎或寶物排成一張圖檢查 */
export function castSheet(game: Phaser.Game, ids: PenguinId[] | 'treasures', columns = 6): void {
  document.getElementById('sheet')?.remove();
  const canvas = document.createElement('canvas');
  const [w, h] = [1500, 900];
  Object.assign(canvas, { width: w, height: h, id: 'sheet' });
  canvas.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;width:100vw;height:100vh;object-fit:contain;background:#cfe9f5';
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
  const put = (def: ArtDef, x: number, y: number, k: number): void => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(k, k);
    def.draw(new Pen(ctx));
    ctx.restore();
  };
  const cw = w / columns;
  if (ids === 'treasures') Object.values(TREASURE_ART).forEach((def, i) => put(def, (i % columns + 0.5) * cw, 100 + Math.floor(i / columns) * 170, 1.4));
  else {
    const scene = game.scene.getScene('Collection') as Phaser.Scene;
    const rh = h / Math.ceil(ids.length / columns);
    ids.forEach((id, i) => {
      const [x, y] = [(i % columns) * cw, Math.floor(i / columns) * rh];
      const image = scene.textures.get(bakePortrait(scene, SKINS[id])).getSourceImage() as HTMLCanvasElement;
      const k = (rh - 6) / 300;
      ctx.drawImage(image, 40, 100, 280, 300, x, y, 280 * k * 0.68, rh * 0.72);
      put(PET_RUN[id][1], x + cw - 58, y + rh * 0.5, 1.15);
      const treat = SKILL_TREATS[id];
      if (treat) put(treat, x + cw - 40, y + rh * 0.68, 1);
      const ride = RIDES[id];
      if (ride) put(ride, x + cw * 0.36, y + rh * 0.76, 0.7);
    });
  }
  document.body.append(canvas);
}
