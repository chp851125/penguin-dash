import * as Phaser from 'phaser';
import { sound } from '../audio/sound';
import { bake, placeArt, type ArtDef } from '../art/bake';
import { C, ellipse, path, rect } from '../art/Pen';
import { PenguinView } from '../art/PenguinView';
import { COVER, GAME_HEIGHT, GAME_WIDTH } from '../config';
import { draw, ODDS, PITY, PRICE, TEN_DRAWS, type Machine, type Prize } from '../core/gacha';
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
    text(this, 690, 246, `抽 10 次再送 ${TEN_DRAWS - 10} 次，至少一個 R 以上。重複的會換成糖屑，用來升級。`, { size: 16, wrap: 340, color: '#6a6fa8' });
    this.pityText = text(this, 690, 296, '', { size: 16, color: '#ff5f8a' });
    const n = (v: number): string => v.toLocaleString('en-US');
    new Button(this, 690, 386, `抽 1 次　${n(PRICE.one)} 金幣`, () => this.pull(1), { w: 320, h: 58, size: 23 });
    new Button(this, 690, 464, `抽 10 送 ${TEN_DRAWS - 10}　${n(PRICE.ten)} 金幣`, () => this.pull(10), { w: 320, h: 58, size: 23, color: 0xffa032 });
    this.refresh();
  }

  private refresh(): void {
    this.refreshCoins();
    this.pityText.setText(`再抽 ${PITY - progress.data.pity[this.machine]} 次內必得 SR 以上\n票券 ${progress.data.tickets.toLocaleString('en-US')} 張（每抽 1 次得 1 張）`);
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
    prizes.forEach((prize, i) => {
      // 上排 6 個、下排 5 個，各自置中
      const top = Math.ceil(prizes.length / 2);
      const [row, column] = i < top ? [0, i] : [1, i - top];
      const size = row ? prizes.length - top : top;
      const x = single ? GAME_WIDTH / 2 : GAME_WIDTH / 2 + (column - (size - 1) / 2) * 150;
      const y = single ? 262 : 174 + row * 188;
      this.time.delayedCall(i * 140, () => this.openCapsule(box, prize, x, y, single ? 1.7 : 1));
    });
    this.time.delayedCall(prizes.length * 140 + 700, () => {
      close = () => {
        box.destroy();
        this.busy = false;
      };
      box.add(new Button(this, GAME_WIDTH / 2, 498, '太棒了', close, { w: 200 }));
    });
  }

  private openCapsule(box: Phaser.GameObjects.Container, prize: Prize, x: number, y: number, scale: number): void {
    const entry = ENTRIES[this.machine].find((e) => e.id === prize.id);
    if (!entry) return;
    const ball = placeArt(this, `capsule-${prize.rarity}`, capsule(''), x, y - 260);
    box.add(ball);
    this.tweens.add({ targets: ball, y, duration: 320, ease: 'Bounce.easeOut', onComplete: () => {
      sound.play(prize.rarity === 'SR' || prize.rarity === 'SSR' ? 'rare' : 'capsule');
      const glow = this.add.star(x, y, 12, 40 * scale, 74 * scale, RARITY_COLOR[prize.rarity], prize.rarity === 'N' ? 0.25 : 0.65);
      const image = entry.image(this, x, y - 4, scale);
      const label = text(this, x, y + 62 * scale, entry.perk.name, { size: single(scale) ? 28 : 18, color: C.white });
      const note = text(this, x, y + 62 * scale + (single(scale) ? 32 : 22), prize.isNew ? '新夥伴！' : `重複　糖屑 +${prize.crumbs}`, { size: single(scale) ? 20 : 14, color: prize.isNew ? '#ffe27a' : '#c9cdf0' });
      box.add([glow, image, label, note, this.rank(prize.rarity, x, y - 62 * scale, single(scale) ? 1.5 : 1)]);
      ball.destroy();
      this.tweens.add({ targets: glow, angle: 360, duration: 9000, repeat: -1 });
      this.tweens.add({ targets: image, scale: { from: image.scale * 0.3, to: image.scale }, duration: 260, ease: 'Back.easeOut' });
    } });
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
