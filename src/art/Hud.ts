import * as Phaser from 'phaser';
import { FONT_FAMILY, GAME_WIDTH } from '../config';
import { ART_SCALE, bake, placeArt, type ArtDef } from './bake';
import { C, path, rect } from './Pen';
import { ITEMS } from './props';

const BAR = { x: 70, y: 28, w: 300, h: 26 };

const frame: ArtDef = {
  w: BAR.w + 16, h: BAR.h + 16, ox: 8, oy: 8,
  draw: (p) => {
    p.line(rect(0, 0, BAR.w, BAR.h, 13), 8);
    p.fill(rect(0, 0, BAR.w, BAR.h, 13), C.white);
  },
};
const gauge: ArtDef = {
  w: BAR.w - 8, h: BAR.h - 8, ox: 0, oy: 0,
  draw: (p) => {
    p.fill(rect(0, 0, BAR.w - 8, BAR.h - 8, 9), C.pink);
    p.fill(rect(10, 3, BAR.w - 28, 5, 2.5), C.white, 0.45);
  },
};
const heart: ArtDef = {
  w: 60, h: 56, ox: 30, oy: 28,
  draw: (p) => {
    p.shape(path('M0 21C-44-8-20-36 0-16C20-36 44-8 0 21Z'), C.pink, 8);
    p.shine(-13, -13, 10, 7);
  },
};

/** 上方資訊列：體力條、分數、金幣 */
export class Hud {
  private readonly gauge: Phaser.GameObjects.Image;
  private readonly score: Phaser.GameObjects.Text;
  private readonly coinImage: Phaser.GameObjects.Image;
  private readonly coins: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene, depth = 0) {
    bake(scene, 'hud-frame', frame);
    bake(scene, 'hud-gauge', gauge);
    bake(scene, 'hud-heart', heart);
    bake(scene, 'coin', ITEMS.coin);
    const root = scene.add.container(0, 0).setDepth(depth);
    const frameImage = placeArt(scene, 'hud-frame', frame, BAR.x, BAR.y);
    this.gauge = placeArt(scene, 'hud-gauge', gauge, BAR.x + 4, BAR.y + 4);
    const heartImage = placeArt(scene, 'hud-heart', heart, BAR.x - 16, BAR.y + 14);
    const text = (y: number, size: number): Phaser.GameObjects.Text =>
      scene.add
        .text(GAME_WIDTH - 82, y, '0', {
          fontFamily: FONT_FAMILY, fontSize: `${size}px`, fontStyle: 'bold', color: C.white,
          stroke: C.ink, strokeThickness: 8, resolution: 2,
        })
        .setOrigin(1, 0.5);
    this.score = text(40, 34);
    this.coins = text(86, 28);
    this.coinImage = placeArt(scene, 'coin', ITEMS.coin, 0, 86).setScale(0.9 / ART_SCALE);
    root.add([frameImage, this.gauge, heartImage, this.score, this.coins, this.coinImage]);
    this.setCoins(0);
  }

  setHp(ratio: number): void {
    const r = Phaser.Math.Clamp(ratio, 0, 1);
    this.gauge.setCrop(0, 0, this.gauge.width * r, this.gauge.height);
  }

  setScore(value: number): void {
    this.score.setText(value.toLocaleString('en-US'));
  }

  setCoins(value: number): void {
    this.coins.setText(value.toLocaleString('en-US'));
    this.coinImage.setX(this.coins.x - this.coins.width - 18);
  }
}
