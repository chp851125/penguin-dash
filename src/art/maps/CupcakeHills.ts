import * as Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../../config';
import { ART_SCALE, bake, type ArtDef } from '../bake';
import { C, ellipse, path, rect, type Pen } from '../Pen';

const TILE = 1280;

/** 畫在可左右無縫重複的圖磚上：靠邊的東西會在另一側補畫 */
function wrap(p: Pen, x: number, y: number, scale: number, draw: () => void): void {
  for (const dx of [-TILE, 0, TILE]) p.at(x + dx, y, 0, scale, draw);
}

const cloud = (p: Pen, mood: 'smile' | 'sleep'): void => {
  p.fill(rect(-80, -6, 160, 42, 21), C.white);
  p.fill(ellipse(-22, -6, 80, 76), C.white);
  p.fill(ellipse(32, 0, 60, 56), C.white);
  p.fill(rect(-70, 26, 140, 10, 5), '#e6f5ff');
  p.face(0, 10, 0.7, mood);
};

const cupcake = (p: Pen, icing: string, shade: string, mood: 'smile' | 'sleep'): void => {
  const cup = path('M-50 0L-60-66H60L50 0Z');
  p.fill(cup, '#ffd9bd');
  p.clip(cup, () => [-40, -14, 12, 38].forEach((x) => p.fill(rect(x, -70, 11, 74), '#ffcdaa')));
  p.fill(ellipse(-34, -78, 74, 64), icing);
  p.fill(ellipse(34, -78, 74, 64), icing);
  p.fill(ellipse(0, -104, 92, 78), icing);
  p.fill(ellipse(-16, -122, 30, 14, -0.4), C.white, 0.45);
  p.fill(ellipse(0, -148, 26, 26), shade);
  p.face(0, -30, 1, mood);
};

const softCream = (p: Pen): void => {
  const cone = path('M-34-70H34L4 0Q0 6-4 0Z');
  p.fill(cone, '#f6cf9c');
  p.clip(cone, () => {
    for (let i = -4; i < 5; i++) p.line(path(`M${i * 16 - 30} 0L${i * 16 + 30}-76M${i * 16 + 30} 0L${i * 16 - 30}-76`), 2.5, '#ecb877');
  });
  p.fill(rect(-46, -92, 92, 32, 16), '#fff6ea');
  p.fill(rect(-36, -118, 72, 34, 17), '#fffaf3');
  p.fill(rect(-24, -142, 48, 32, 16), '#fff6ea');
  p.fill(path('M-13-134Q-8-158 8-166Q4-152 14-134Z'), '#fffaf3');
};

const candyTree = (p: Pen, color: string): void => {
  p.fill(rect(-4, -70, 8, 74, 4), '#f4fffb');
  p.fill(ellipse(0, -88, 58, 58), color);
  p.line(path('M0-108C20-108 22-74 2-70C-14-68-18-88-6-92'), 5, C.white, 0.6);
};

const sky: ArtDef = {
  w: GAME_WIDTH, h: GAME_HEIGHT, ox: 0, oy: 0,
  draw: (p) => {
    const g = p.ctx.createLinearGradient(0, 0, 0, 440);
    g.addColorStop(0, '#6fd0fa');
    g.addColorStop(1, '#e2f9ff');
    p.fill(rect(0, 0, GAME_WIDTH, GAME_HEIGHT), g);
    // 汽水泡泡
    for (let i = 0; i < 26; i++) {
      const r = 5 + ((i * 7) % 5) * 4;
      const x = (i * 167) % GAME_WIDTH;
      const y = 40 + ((i * 97) % 350);
      p.fill(ellipse(x, y, r, r), C.white, 0.28);
    }
  },
};

const clouds: ArtDef = {
  w: TILE, h: 240, ox: 0, oy: 0,
  draw: (p) => {
    wrap(p, 170, 150, 1, () => cloud(p, 'sleep'));
    wrap(p, 560, 92, 0.72, () => cloud(p, 'smile'));
    wrap(p, 900, 160, 0.92, () => cloud(p, 'smile'));
    wrap(p, 1190, 84, 0.6, () => cloud(p, 'sleep'));
  },
};

const hills: ArtDef = {
  w: TILE, h: 220, ox: 0, oy: 220,
  draw: (p) => {
    [[160, 1.05], [600, 0.9], [1010, 1.1]].forEach(([x, s]) => wrap(p, x, 60, s, () => p.fill(ellipse(0, 0, 460, 330), '#c9f3e4')));
    ([[330, -76, 0.8, '#ffc9d9'], [770, -84, 0.95, '#d9ccff'], [1240, -66, 0.75, '#ffe7a3']] as const).forEach(([x, y, s, color]) => wrap(p, x, y, s, () => candyTree(p, color)));
    [[0, 1], [390, 0.86], [820, 1.05]].forEach(([x, s]) => wrap(p, x, 74, s, () => {
      p.fill(ellipse(0, 0, 500, 280), '#aeebd4');
      [-120, -50, 30, 110].forEach((d, i) => p.at(d, -76 - (i % 2) * 28, i, 1, () => p.fill(rect(-7, -2.5, 14, 5, 2.5), C.white, 0.6)));
    }));
  },
};

const sweets: ArtDef = {
  w: TILE, h: 230, ox: 0, oy: 220,
  draw: (p) => {
    wrap(p, 130, 6, 1.1, () => cupcake(p, '#ffc3d6', '#ff94b2', 'smile'));
    wrap(p, 400, 6, 1, () => softCream(p));
    wrap(p, 640, 6, 0.95, () => cupcake(p, '#d8caff', '#b49cff', 'sleep'));
    wrap(p, 900, 6, 1.15, () => cupcake(p, '#ffe3a6', '#ffb45e', 'smile'));
    wrap(p, 1130, 6, 0.85, () => softCream(p));
  },
};

/** 地面：糖霜滴落＋海綿蛋糕夾層，寬 320 可重複 */
const GROUND_TILE = 320;
export const GROUND_DEPTH = 116;
const ground: ArtDef = {
  w: GROUND_TILE, h: GROUND_DEPTH, ox: 0, oy: 6,
  draw: (p) => {
    p.fill(rect(0, 0, GROUND_TILE, GROUND_DEPTH), C.cake);
    for (let i = 0; i < 6; i++) p.fill(ellipse(28 + i * 53, 54 + (i % 2) * 8, 20, 8), C.cakeDark, 0.7);
    p.fill(rect(-4, 72, GROUND_TILE + 8, 9), '#fff1dc');
    p.fill(rect(-4, 81, GROUND_TILE + 8, 6), '#f2768c');
    p.fill(rect(-4, 87, GROUND_TILE + 8, 40), '#eb935a');
    let d = 'M-160 0H480V24';
    for (let x = 480; x > -160; x -= 80) d += `Q${x - 20} 54 ${x - 40} 26Q${x - 60} 8 ${x - 80} 24`;
    p.line(path(`${d}Z`), 7);
    p.fill(path(`${d}Z`), C.white);
    p.line(path('M-10 10H330'), 6, '#e3f3ff');
  },
};

const LAYERS = [
  { key: 'cupcake-clouds', def: clouds, y: 0, speed: 0.06, alpha: 1 },
  { key: 'cupcake-hills', def: hills, y: -220, speed: 0.14, alpha: 1 },
  { key: 'cupcake-sweets', def: sweets, y: -220, speed: 0.32, alpha: 0.72 },
  { key: 'cupcake-ground', def: ground, y: -6, speed: 1, alpha: 1 },
] as const;

/** 第一張地圖：杯子蛋糕丘 */
export class CupcakeHills {
  private readonly tiles: Phaser.GameObjects.TileSprite[];

  constructor(scene: Phaser.Scene, groundY: number) {
    bake(scene, 'cupcake-sky', sky);
    scene.add.image(0, 0, 'cupcake-sky').setOrigin(0).setScale(1 / ART_SCALE);
    this.tiles = LAYERS.map(({ key, def, y, alpha }) => {
      bake(scene, key, def);
      const top = key === 'cupcake-clouds' ? y : groundY + y;
      return scene.add.tileSprite(0, top, GAME_WIDTH, def.h, key).setOrigin(0).setTileScale(1 / ART_SCALE).setAlpha(alpha);
    });
  }

  /** distance：鏡頭已前進的距離（遊戲座標） */
  scrollTo(distance: number): void {
    this.tiles.forEach((tile, i) => {
      tile.tilePositionX = distance * LAYERS[i].speed * ART_SCALE;
    });
  }
}
