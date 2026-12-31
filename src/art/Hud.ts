import * as Phaser from 'phaser';
import { FONT_FAMILY, GAME_WIDTH } from '../config';
import { view } from '../screen';
import { ART_SCALE, bake, placeArt, type ArtDef } from './bake';
import { C, path, rect } from './Pen';
import { ITEMS, type PropKey } from './props';

export interface PowerGauge { key: PropKey; left: number }

/** 數字外框的粗細 */
const STROKE = 8;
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

const GLYPHS = '0123456789,';

/** 靠右對齊的數字。字形只畫一次，之後換圖片就好；分數每幀都在變，用一般文字會每幀重畫並重傳貼圖 */
class Digits extends Phaser.GameObjects.Container {
  /** 每個字兩張圖：外框全部墊在下面，才不會蓋到隔壁的字（逗號很窄，會整個被蓋掉） */
  private readonly glyphs: { edge: Phaser.GameObjects.Image; face: Phaser.GameObjects.Image }[] = [];
  private readonly key: string;
  private shown = '';
  /** 目前整串數字的寬度 */
  span = 0;

  constructor(scene: Phaser.Scene, x: number, y: number, private readonly size: number) {
    super(scene, x, y);
    this.key = `digits-${size}`;
    if (!scene.textures.exists(this.key)) this.draw();
    scene.add.existing(this);
  }

  setValue(value: number): this {
    const label = value.toLocaleString('en-US');
    if (label === this.shown) return this;
    this.shown = label;
    let x = 0;
    for (let i = 0; i < Math.max(label.length, this.glyphs.length); i++) {
      let glyph = this.glyphs[i];
      if (!glyph) {
        const image = (): Phaser.GameObjects.Image => this.scene.add.image(0, 0, this.key).setScale(1 / ART_SCALE);
        glyph = { edge: image(), face: image() };
        this.glyphs.push(glyph);
        this.addAt(glyph.edge, 0);
        this.add(glyph.face);
      }
      const { edge, face } = glyph;
      const char = label[label.length - 1 - i];
      edge.setVisible(Boolean(char));
      face.setVisible(Boolean(char));
      if (!char) continue;
      edge.setFrame(`edge${char}`).setOrigin(1, 0.5).setX(x);
      face.setFrame(`face${char}`).setOrigin(1, 0.5).setX(x);
      x -= face.frame.width / ART_SCALE - STROKE;
    }
    this.span = -x + STROKE;
    return this;
  }

  private draw(): void {
    const [cell, h] = [this.size + STROKE * 2, this.size * 1.4 + STROKE];
    const tex = this.scene.textures.createCanvas(this.key, Math.ceil(cell * GLYPHS.length * ART_SCALE), Math.ceil(h * ART_SCALE) * 2);
    if (!tex) throw new Error('無法建立數字貼圖');
    const row = tex.height / 2;
    const ctx = tex.getContext();
    ctx.scale(ART_SCALE, ART_SCALE);
    Object.assign(ctx, { font: `bold ${this.size}px ${FONT_FAMILY}`, textBaseline: 'middle', lineJoin: 'round', lineWidth: STROKE, strokeStyle: C.ink, fillStyle: C.white });
    [...GLYPHS].forEach((char, i) => {
      const x = i * cell;
      ctx.strokeText(char, x + STROKE / 2, h / 2);
      ctx.fillText(char, x + STROKE / 2, h / 2 + row / ART_SCALE);
      const [left, width] = [Math.round(x * ART_SCALE), Math.ceil((ctx.measureText(char).width + STROKE) * ART_SCALE)];
      tex.add(`edge${char}`, 0, left, 0, width, row);
      tex.add(`face${char}`, 0, left, row, width, row);
    });
    tex.refresh();
  }
}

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
  private readonly score: Digits;
  private readonly coinImage: Phaser.GameObjects.Image;
  private readonly coins: Digits;
  private readonly rate: Phaser.GameObjects.Text;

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
    this.score = new Digits(scene, GAME_WIDTH - 82, 40, 34);
    this.coins = new Digits(scene, GAME_WIDTH - 82, 86, 28);
    this.coinImage = placeArt(scene, 'coin', ITEMS.coin, 0, 86).setScale(0.9 / ART_SCALE);
    this.powerBars = scene.add.graphics();
    this.skillBar = scene.add.graphics();
    this.root.add([frameImage, this.gauge, heartImage, this.powerBars, this.skillBar]);
    this.rate = scene.add.text(GAME_WIDTH - 40, 86, '', { fontFamily: FONT_FAMILY, fontSize: '19px', fontStyle: 'bold', color: C.yellow, stroke: C.ink, strokeThickness: 6, resolution: ART_SCALE }).setOrigin(0.5);
    this.corner.add([this.score, this.coins, this.coinImage, this.rate]);
    this.layout();
    this.setCoins(0);
  }

  /** 左右兩組資訊貼齊目前畫面的兩側 */
  layout(): void {
    this.root.setX(view.left + view.inset);
    this.corner.setX(view.right - GAME_WIDTH - view.inset);
  }

  /** 企鵝跳到資訊列後面時，把它變淡 */
  fade(on: boolean, dt: number): void {
    this.root.alpha += ((on ? 0.35 : 1) - this.root.alpha) * Math.min(1, dt * 10);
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

  /** 金幣倍率，跑越遠越高；1 倍時不顯示 */
  setRate(rate: number): void {
    this.rate.setText(rate > 1 ? `×${rate.toFixed(1)}` : '');
  }

  setScore(value: number): void {
    this.score.setValue(value);
  }

  setCoins(value: number): void {
    this.coins.setValue(value);
    this.coinImage.setX(this.coins.x - this.coins.span - 18);
  }
}
