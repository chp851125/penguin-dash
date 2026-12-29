import * as Phaser from 'phaser';
import { FONT_FAMILY, GAME_WIDTH } from '../config';
import { view } from '../screen';
import { ART_SCALE, bake, placeArt, type ArtDef } from './bake';
import { C, path, rect } from './Pen';
import { ITEMS, type PropKey } from './props';

export interface PowerGauge { key: PropKey; left: number }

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
  private readonly root: Phaser.GameObjects.Container;
  /** 分數與金幣，貼齊畫面右邊 */
  private readonly corner: Phaser.GameObjects.Container;
  private readonly powerBars: Phaser.GameObjects.Graphics;
  private readonly skillBar: Phaser.GameObjects.Graphics;
  private readonly starIcons: Phaser.GameObjects.Image[] = [];
  private readonly powerIcons = new Map<PropKey, Phaser.GameObjects.Image>();
  private readonly gauge: Phaser.GameObjects.Image;
  private readonly score: Phaser.GameObjects.Text;
  private readonly coinImage: Phaser.GameObjects.Image;
  private readonly coins: Phaser.GameObjects.Text;

  constructor(private readonly scene: Phaser.Scene, depth = 0) {
    bake(scene, 'hud-frame', frame);
    bake(scene, 'hud-gauge', gauge);
    bake(scene, 'hud-heart', heart);
    bake(scene, 'coin', ITEMS.coin);
    this.root = scene.add.container(0, 0).setDepth(depth);
    this.corner = scene.add.container(0, 0).setDepth(depth);
    const frameImage = placeArt(scene, 'hud-frame', frame, BAR.x, BAR.y);
    this.gauge = placeArt(scene, 'hud-gauge', gauge, BAR.x + 4, BAR.y + 4);
    const heartImage = placeArt(scene, 'hud-heart', heart, BAR.x - 16, BAR.y + 14);
    const text = (y: number, size: number): Phaser.GameObjects.Text =>
      scene.add
        .text(GAME_WIDTH - 82, y, '0', {
          fontFamily: FONT_FAMILY, fontSize: `${size}px`, fontStyle: 'bold', color: C.white,
          stroke: C.ink, strokeThickness: 8, resolution: ART_SCALE,
        })
        .setOrigin(1, 0.5);
    this.score = text(40, 34);
    this.coins = text(86, 28);
    this.coinImage = placeArt(scene, 'coin', ITEMS.coin, 0, 86).setScale(0.9 / ART_SCALE);
    this.powerBars = scene.add.graphics();
    this.skillBar = scene.add.graphics();
    this.root.add([frameImage, this.gauge, heartImage, this.powerBars, this.skillBar]);
    this.corner.add([this.score, this.coins, this.coinImage]);
    this.layout();
    this.setCoins(0);
  }

  /** 左右兩組資訊貼齊目前畫面的兩側 */
  layout(): void {
    this.root.setX(view.left + view.inset);
    this.corner.setX(view.right - GAME_WIDTH - view.inset);
  }

  /** 已收集的獎勵星星 */
  setStars(have: number, need: number): void {
    while (this.starIcons.length < need) {
      const icon = placeArt(this.scene, 'bonusStar', ITEMS.bonusStar, BAR.x + 14 + this.starIcons.length * 32, 80).setScale(0.36 / ART_SCALE);
      this.starIcons.push(icon);
      this.root.add(icon);
    }
    this.starIcons.forEach((icon, i) => {
      icon.setVisible(i < need);
      if (i < have) icon.clearTint().setAlpha(1);
      else icon.setTint(0x9fb6d8).setAlpha(0.6);
    });
  }

  /** 進行中的威力道具：圖示與剩餘時間（0～1） */
  setPowers(list: PowerGauge[]): void {
    const g = this.powerBars.clear();
    this.powerIcons.forEach((icon) => icon.setVisible(false));
    list.forEach(({ key, left }, i) => {
      const x = BAR.x + 6 + i * 84;
      let icon = this.powerIcons.get(key);
      if (!icon) {
        icon = placeArt(this.scene, key, ITEMS[key as keyof typeof ITEMS], x, 0).setScale(0.42 / ART_SCALE);
        this.powerIcons.set(key, icon);
        this.root.add(icon);
      }
      icon.setVisible(true).setPosition(x, 116);
      g.fillStyle(0x2c2f63).fillRoundedRect(x + 18, 110, 48, 12, 6);
      g.fillStyle(0xffcf3a).fillRoundedRect(x + 20, 112, Math.max(8, 44 * Math.min(1, left)), 8, 4);
    });
  }

  /** 企鵝技能的集氣條；發動中變色並倒數 */
  setSkill(progress: number, active: boolean): void {
    const g = this.skillBar.clear();
    const [x, y, w] = [BAR.x + 178, 73, 122];
    g.fillStyle(0x2c2f63).fillRoundedRect(x - 3, y - 3, w + 6, 20, 10);
    g.fillStyle(0xffffff, 0.9).fillRoundedRect(x, y, w, 14, 7);
    g.fillStyle(active ? 0xff5f8a : progress >= 1 ? 0x35cdb0 : 0x6fc8f2).fillRoundedRect(x, y, Math.max(14, w * Phaser.Math.Clamp(progress, 0, 1)), 14, 7);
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
