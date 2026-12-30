import type * as Phaser from 'phaser';
import type { ArtDef } from '../src/art/bake';
import { MAP_ART } from '../src/art/maps';
import { Pen } from '../src/art/Pen';
import type { MapId } from '../src/core/maps';
import type { driver } from './drive';

type Drive = ReturnType<typeof driver>;

/** 只在開發時用：把幾張地圖的畫面、食物、障礙排在同一張圖上檢查 */
export async function sheet(game: Phaser.Game, D: Drive, maps: MapId[], mode: 'view' | 'props', skip = 420): Promise<void> {
  document.getElementById('sheet')?.remove();
  const canvas = document.createElement('canvas');
  const [w, h] = [1338, 1752];
  Object.assign(canvas, { width: w, height: h, id: 'sheet' });
  canvas.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;width:100vw;height:100vh';
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
  ctx.fillStyle = '#dfeef5';
  ctx.fillRect(0, 0, w, h);
  const put = (def: ArtDef, x: number, y: number, k: number): void => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(k, k);
    def.draw(new Pen(ctx));
    ctx.restore();
  };
  const row = h / maps.length;
  for (const [i, id] of maps.entries()) {
    const art = MAP_ART[id];
    const y = i * row;
    if (mode === 'view') {
      const { progress } = window as unknown as { progress: { data: { map: string } } };
      progress.data.map = id;
      D.go('Game');
      D.frames(skip, true);
      await new Promise<void>((done) => {
        game.renderer.snapshot((image) => {
          ctx.drawImage(image as HTMLImageElement, 0, y, (row - 8) * (16 / 9), row - 8);
          done();
        });
        D.frames(1);
        setTimeout(done, 1500);
      });
      [...(art.treats ?? [])].forEach((t, n) => put(t, 1120 + (n % 2) * 130, y + 60 + Math.floor(n / 2) * 110, 2));
      if (art.bigTreat) put(art.bigTreat, 1185, y + 470, 1.8);
      continue;
    }
    Object.values(art.looks).flat().forEach((look, n) => {
      const hang = art.looks.hang.includes(look) || art.looks.roll.includes(look);
      ctx.save();
      ctx.beginPath();
      ctx.rect((n % 8) * 167, y + Math.floor(n / 8) * 290, 165, 286);
      ctx.fillStyle = '#c9e4ef';
      ctx.fill();
      ctx.clip();
      put(look.art, (n % 8) * 167 + 83, y + Math.floor(n / 8) * 290 + (hang ? 150 : 268), 1.45 * (look.scale ?? 1) * (hang ? 0.9 : 1));
      ctx.restore();
    });
  }
  document.body.append(canvas);
}
