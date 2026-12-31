import * as Phaser from 'phaser';
import { sound } from '../audio/sound';
import { bake, placeArt, type ArtDef } from '../art/bake';
import { C, ellipse, path, rect } from '../art/Pen';
import { PenguinView } from '../art/PenguinView';
import { COVER, GAME_HEIGHT, GAME_WIDTH } from '../config';
import { draw, ODDS, PITY, PRICE, SSR_PITY, type Machine, type Prize } from '../core/gacha';
import type { Rarity } from '../core/penguins';
import { progress } from '../progress';
import { ENTRIES, RARITY_COLOR } from './CollectionScene';
import { Button, coinBadge, DIALOG_DEPTH, panel, text, toast } from './ui';

const BALLS = ['#ff5f8a', '#ffcf3a', '#35cdb0', '#a98bff', '#6fc8f2', '#ffa032'];

const machineArt = (body: string): ArtDef => ({
  w: 300, h: 400, ox: 150, oy: 385,
  draw: (p) => {
    p.shape(rect(-96, -30, 192, 30, 12), '#4a4f8f');
    p.shape(path('M-104-30L-92-170H92L104-30Z'), body, 9);
    p.shape(ellipse(0, -258, 236, 224), '#dff6ff', 9);
    const glass = ellipse(0, -258, 224, 212);
    p.clip(glass, () => {
      for (let i = 0; i < 22; i++) {
        const row = Math.floor(i / 6);
        const x = -92 + (i % 6) * 37 + (row % 2) * 18;
        const y = -172 - row * 31;
        p.shape(ellipse(x, y, 36, 36), BALLS[(i * 5) % BALLS.length], 5);
        p.fill(path(`M${x - 18} ${y}A18 18 0 0 1 ${x + 18} ${y}Z`), C.white, 0.55);
      }
    });
    p.fill(ellipse(-58, -314, 54, 26, -0.6), C.white, 0.7);
    p.shape(rect(-46, -380, 92, 24, 12), body, 8);
    p.shape(ellipse(-44, -104, 62, 62), C.white, 7);
    p.shape(rect(-72, -111, 56, 14, 7), C.yellow, 6);
    p.shape(rect(10, -132, 66, 68, 14), '#4a4f8f', 7);
    p.face(0, -44, 1.1);
  },
});
const MACHINES: Record<Machine, { name: string; art: ArtDef }> = {
  penguin: { name: '企鵝扭蛋', art: machineArt('#ff8fae') },
  pet: { name: '搭檔扭蛋', art: machineArt('#7fd8c8') },
};
const capsule = (color: string): ArtDef => ({
  w: 92, h: 92, ox: 46, oy: 46,
  draw: (p) => {
    const ball = ellipse(0, 0, 74, 74);
    p.shape(ball, color, 8);
    p.clip(ball, () => p.fill(rect(-40, -40, 80, 38), C.white));
    p.line(path('M-36-2H36'), 5);
    p.shine(-15, -20, 16, 8);
  },
});

/** SSR 演出的蓄力時間（毫秒），和音效 ssrCharge 一樣長 */
const CHARGE = 900;
const CONFETTI = [0xffcf3a, 0xff5f8a, 0x35cdb0, 0xffffff, 0xa98bff];

const hex = (color: number): string => `#${color.toString(16).padStart(6, '0')}`;

/** 扭蛋機：只用遊戲內金幣 */
export class GachaScene extends Phaser.Scene {
  private machine: Machine = 'penguin';
  private image!: Phaser.GameObjects.Image;
  private busy = false;
  private refreshCoins!: () => void;
  private pityText!: Phaser.GameObjects.Text;

  constructor() {
    super('Gacha');
  }

  preload(): void {
    PenguinView.preload(this);
  }

  create(data: { machine?: Machine }): void {
    sound.music('title');
    this.machine = data.machine ?? 'penguin';
    this.busy = false;
    this.cameras.main.setBackgroundColor(this.machine === 'penguin' ? '#ffe3ec' : '#d8f7ef');
    (Object.keys(RARITY_COLOR) as Rarity[]).forEach((r) => bake(this, `capsule-${r}`, capsule(hex(RARITY_COLOR[r]))));
    new Button(this, 74, 42, '返回', () => this.scene.start('Title'), { w: 104, h: 44, size: 19, color: 0x8f95c4 });
    (Object.keys(MACHINES) as Machine[]).forEach((m, i) => new Button(this, 226 + i * 150, 42, MACHINES[m].name, () => this.scene.restart({ machine: m }), { w: 136, h: 44, size: 19, color: m === this.machine ? 0xff5f8a : 0x8f95c4 }));
    new Button(this, 526, 42, '票券兌換', () => this.scene.start('Collection', { tab: this.machine }), { w: 136, h: 44, size: 19, color: 0x35cdb0 });
    this.refreshCoins = coinBadge(this);

    const { art } = MACHINES[this.machine];
    bake(this, `machine-${this.machine}`, art);
    this.add.ellipse(270, 512, 260, 26, 0x2c2f63, 0.15);
    this.image = placeArt(this, `machine-${this.machine}`, art, 270, 508);

    panel(this, 690, 210, 400, 240);
    text(this, 690, 122, '出現機率', { size: 22 });
    (Object.keys(ODDS) as Rarity[]).forEach((r, i) => {
      const x = 560 + i * 87;
      text(this, x, 164, r, { size: 24, color: hex(RARITY_COLOR[r]) });
      text(this, x, 196, `${Math.round(ODDS[r] * 100)}%`, { size: 20 });
    });
    text(this, 690, 246, '抽 10 次至少一個 SR 以上。重複的會換成糖屑，用來升級。', { size: 16, wrap: 340, color: '#6a6fa8' });
    this.pityText = text(this, 690, 296, '', { size: 16, color: '#ff5f8a' });
    const n = (v: number): string => v.toLocaleString('en-US');
    new Button(this, 690, 386, `抽 1 次　${n(PRICE.one)} 金幣`, () => this.pull(1), { w: 320, h: 58, size: 23 });
    new Button(this, 690, 464, `抽 10 次　${n(PRICE.ten)} 金幣`, () => this.pull(10), { w: 320, h: 58, size: 23, color: 0xffa032 });
    this.refresh();
  }

  private refresh(): void {
    this.refreshCoins();
    const { pity, ssrPity } = progress.data;
    const left = (limit: number, count: number): number => Math.max(1, limit - count);
    this.pityText.setText(`再抽 ${left(SSR_PITY, ssrPity[this.machine])} 次內必得 SSR，${left(PITY, pity[this.machine])} 次內必得 SR 以上\n票券 ${progress.data.tickets.toLocaleString('en-US')} 張（每抽 1 次得 1 張）`);
  }

  private pull(count: 1 | 10): void {
    if (this.busy) return;
    let prizes: Prize[] | null = null;
    progress.update((d) => { prizes = draw(d, this.machine, count, Math.random); });
    if (!prizes) {
      sound.play('error');
      toast(this, '金幣不夠，再去跑幾場吧！');
      return;
    }
    const result: Prize[] = prizes;
    this.busy = true;
    sound.play('crank');
    this.refresh();
    this.tweens.add({ targets: this.image, angle: { from: -3, to: 3 }, duration: 70, yoyo: true, repeat: 5, onComplete: () => {
      this.image.setAngle(0);
      this.reveal(result);
    } });
  }

  private reveal(prizes: Prize[]): void {
    const box = this.add.container(0, 0).setDepth(DIALOG_DEPTH);
    let close: (() => void) | null = null;
    box.setData('back', () => close?.());
    const shade = this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, COVER.w * 1.1, COVER.h * 1.1, 0x2c2f63, 0.92).setInteractive();
    const title = text(this, GAME_WIDTH / 2, 40, '恭喜獲得', { size: 32, color: C.white });
    box.add([shade, title]);
    const single = prizes.length === 1;
    const scale = single ? 1.7 : 1;
    const finish = (): void => {
      close = () => {
        box.destroy();
        this.busy = false;
      };
      box.add(new Button(this, GAME_WIDTH / 2, 498, '太棒了', close, { w: 200 }));
    };
    // 依序揭曉；遇到 SSR 先停下來播專屬演出，看完再接著開
    const next = (i: number): void => {
      if (i >= prizes.length) {
        this.time.delayedCall(560, finish);
        return;
      }
      // 兩排各 5 個，各自置中
      const top = Math.ceil(prizes.length / 2);
      const [row, column] = i < top ? [0, i] : [1, i - top];
      const size = row ? prizes.length - top : top;
      const x = single ? GAME_WIDTH / 2 : GAME_WIDTH / 2 + (column - (size - 1) / 2) * 150;
      const y = single ? 262 : 174 + row * 188;
      if (prizes[i].rarity !== 'SSR') {
        this.openCapsule(box, prizes[i], x, y, scale);
        this.time.delayedCall(140, () => next(i + 1));
        return;
      }
      this.time.delayedCall(i ? 520 : 0, () => this.showcase(prizes[i], () => {
        this.settle(box, prizes[i], x, y, scale);
        this.time.delayedCall(300, () => next(i + 1));
      }));
    };
    next(0);
  }

  private openCapsule(box: Phaser.GameObjects.Container, prize: Prize, x: number, y: number, scale: number): void {
    const ball = placeArt(this, `capsule-${prize.rarity}`, capsule(''), x, y - 260);
    box.add(ball);
    this.tweens.add({ targets: ball, y, duration: 320, ease: 'Bounce.easeOut', onComplete: () => {
      sound.play(prize.rarity === 'SR' ? 'rare' : 'capsule');
      ball.destroy();
      this.settle(box, prize, x, y, scale);
    } });
  }

  /** 把抽到的夥伴放進結果畫面 */
  private settle(box: Phaser.GameObjects.Container, prize: Prize, x: number, y: number, scale: number): void {
    const entry = this.entry(prize);
    const glow = this.add.star(x, y, 12, 40 * scale, 74 * scale, RARITY_COLOR[prize.rarity], prize.rarity === 'N' ? 0.25 : 0.65);
    const image = entry.image(this, x, y - 4, scale);
    const label = text(this, x, y + 62 * scale, entry.perk.name, { size: single(scale) ? 28 : 18, color: C.white });
    const note = text(this, x, y + 62 * scale + (single(scale) ? 32 : 22), noteOf(prize), { size: single(scale) ? 20 : 14, color: prize.isNew ? '#ffe27a' : '#c9cdf0' });
    box.add([glow, image, label, note, this.rank(prize.rarity, x, y - 62 * scale, single(scale) ? 1.5 : 1)]);
    this.tweens.add({ targets: glow, angle: 360, duration: 9000, repeat: -1 });
    this.tweens.add({ targets: image, scale: { from: image.scale * 0.3, to: image.scale }, duration: 260, ease: 'Back.easeOut' });
  }

  private entry(prize: Prize): (typeof ENTRIES)[Machine][number] {
    return ENTRIES[this.machine].find((e) => e.id === prize.id)!;
  }

  /** SSR 專屬演出：金色扭蛋蓄力後爆開，光芒中登場。點一下或等幾秒就繼續 */
  private showcase(prize: Prize, done: () => void): void {
    const [cx, cy] = [GAME_WIDTH / 2, 250];
    const gold = RARITY_COLOR.SSR;
    const shade = this.add.rectangle(cx, GAME_HEIGHT / 2, COVER.w * 1.1, COVER.h * 1.1, 0x1a1238).setInteractive();
    const layer = this.add.container(0, 0, [shade]).setDepth(DIALOG_DEPTH + 1).setAlpha(0);
    this.tweens.add({ targets: layer, alpha: 1, duration: 160 });
    sound.duck(true);
    sound.play('ssrCharge');

    // 蓄力：光點往中間聚集，扭蛋越抖越大
    const ball = placeArt(this, 'capsule-SSR', capsule(''), cx, cy);
    const halo = this.add.circle(cx, cy, 70, gold, 0.35);
    const sparks = Array.from({ length: 18 }, (_, i) => {
      const angle = (i / 18) * Math.PI * 2;
      const spark = this.add.star(cx + Math.cos(angle) * 420, cy + Math.sin(angle) * 420, 4, 4, 13, i % 3 ? 0xffe27a : 0xffffff);
      this.tweens.add({ targets: spark, x: cx, y: cy, scale: 0.3, delay: (i % 6) * 70, duration: 520, ease: 'Quad.easeIn', onComplete: () => spark.setVisible(false) });
      return spark;
    });
    layer.add([halo, ...sparks, ball]);
    this.tweens.add({ targets: halo, scale: 2.1, duration: CHARGE, ease: 'Quad.easeIn' });
    this.tweens.add({ targets: ball, scale: ball.scale * 1.7, duration: CHARGE, ease: 'Quad.easeIn' });
    this.tweens.add({ targets: ball, angle: { from: -9, to: 9 }, duration: 50, yoyo: true, repeat: -1 });
    this.time.delayedCall(CHARGE, () => {
      this.tweens.killTweensOf([ball, halo, ...sparks]);
      [ball, halo, ...sparks].forEach((o) => o.destroy());
      this.burst(layer, prize, cx, cy);
      let ended = false;
      const end = (): void => {
        if (ended) return;
        ended = true;
        sound.duck(false);
        this.tweens.add({ targets: layer, alpha: 0, duration: 220, onComplete: () => {
          layer.destroy();
          done();
        } });
      };
      this.time.delayedCall(700, () => {
        layer.add(text(this, cx, 512, '點一下繼續', { size: 18, color: '#c9cdf0' }));
        shade.once('pointerup', end);
      });
      this.time.delayedCall(4000, end);
    });
  }

  /** 爆開的瞬間：號角、光芒、光圈和彩帶同時出現 */
  private burst(layer: Phaser.GameObjects.Container, prize: Prize, cx: number, cy: number): void {
    const gold = RARITY_COLOR.SSR;
    const entry = this.entry(prize);
    sound.play('ssr');
    const rays = this.add.graphics({ x: cx, y: cy });
    for (let i = 0; i < 16; i++) {
      const [a, half] = [(i / 16) * Math.PI * 2, i % 2 ? 0.07 : 0.12];
      rays.fillStyle(i % 2 ? 0xff8fae : gold, i % 2 ? 0.3 : 0.42).fillTriangle(0, 0, Math.cos(a - half) * 1300, Math.sin(a - half) * 1300, Math.cos(a + half) * 1300, Math.sin(a + half) * 1300);
    }
    const glow = this.add.star(cx, cy, 14, 118, 176, 0xffe27a, 0.85);
    const rings = [0, 1].map((i) => {
      const ring = this.add.circle(cx, cy, 90).setStrokeStyle(12 - i * 5, i ? 0xffffff : gold);
      this.tweens.add({ targets: ring, scale: 6, alpha: 0, delay: i * 130, duration: 750, ease: 'Quad.easeOut' });
      return ring;
    });
    const confetti = Array.from({ length: 36 }, (_, i) => {
      const [angle, far] = [(i / 36) * Math.PI * 2, 220 + (i % 5) * 62];
      const bit = this.add.star(cx, cy, i % 2 ? 5 : 4, 5, 12, CONFETTI[i % CONFETTI.length]);
      this.tweens.add({ targets: bit, x: cx + Math.cos(angle) * far * 1.25, y: cy + Math.sin(angle) * far, angle: 360, duration: 800, ease: 'Cubic.easeOut' });
      this.tweens.add({ targets: bit, y: '+=170', alpha: 0, delay: 820, duration: 1500, ease: 'Quad.easeIn' });
      return bit;
    });
    const image = entry.image(this, cx, cy - 4, 2.7);
    const title = text(this, cx, 66, 'SSR', { size: 76, color: '#ffe27a', stroke: 14, strokeColor: '#b4470f' });
    const name = text(this, cx, 424, entry.perk.name, { size: 40, color: C.white, stroke: 9 });
    const note = text(this, cx, 468, noteOf(prize), { size: 22, color: '#ffe27a', stroke: 6 });
    const flash = this.add.rectangle(cx, GAME_HEIGHT / 2, COVER.w * 1.1, COVER.h * 1.1, 0xfff3c4, 0.9);
    layer.add([rays, glow, ...rings, ...confetti, image, title, name, note, flash]);
    this.tweens.add({ targets: flash, alpha: 0, duration: 420, ease: 'Quad.easeOut' });
    this.tweens.add({ targets: rays, angle: 360, duration: 24000, repeat: -1 });
    this.tweens.add({ targets: glow, angle: -360, duration: 12000, repeat: -1 });
    this.tweens.add({ targets: image, scale: { from: image.scale * 0.3, to: image.scale }, duration: 420, ease: 'Back.easeOut' });
    this.tweens.add({ targets: title, scale: { from: 2.4, to: 1 }, duration: 320, ease: 'Back.easeOut' });
    this.tweens.add({ targets: [name, note], alpha: { from: 0, to: 1 }, delay: 260, duration: 240 });
  }

  /** 階級標籤；SR 以上會一閃一閃 */
  private rank(rarity: Rarity, x: number, y: number, scale: number): Phaser.GameObjects.Container {
    const [w, h] = [rarity === 'SSR' ? 66 : 54, 27];
    const g = this.add.graphics();
    g.fillStyle(0xffffff).fillRoundedRect(-w / 2 - 3, -h / 2 - 3, w + 6, h + 6, h / 2 + 3);
    g.fillStyle(RARITY_COLOR[rarity]).fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
    const tag = this.add.container(x, y, [g, text(this, 0, 0, rarity, { size: 19, color: C.white, stroke: 4 })]).setScale(scale);
    if (rarity === 'SR' || rarity === 'SSR') this.tweens.add({ targets: tag, scale: scale * 1.14, duration: 420, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    return tag;
  }
}

const single = (scale: number): boolean => scale > 1;
const noteOf = (prize: Prize): string => (prize.isNew ? '新夥伴！' : `重複　糖屑 +${prize.crumbs}`);
