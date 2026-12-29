import * as Phaser from 'phaser';
import { C } from '../art/Pen';
import { bakePortrait, SKINS } from '../art/skins';
import { PENGUIN_IDS, PENGUINS, type PenguinId, type Rarity } from '../core/penguins';
import { progress } from '../progress';
import { Button, panel, text } from './ui';

const RARITY_COLOR: Record<Rarity, number> = { N: 0x9fb0cf, R: 0x4fb3f0, SR: 0xa96cf0, SSR: 0xffb020 };
const CELL = { w: 108, h: 172 };

/** 選擇出場與接力的企鵝：左邊清單、右邊詳細資料 */
export class CollectionScene extends Phaser.Scene {
  private selected: PenguinId = 'bobo';
  private detail!: Phaser.GameObjects.Container;
  private cards = new Map<PenguinId, { box: Phaser.GameObjects.Graphics; tag: Phaser.GameObjects.Text }>();

  constructor() {
    super('Collection');
  }

  create(): void {
    this.cameras.main.setBackgroundColor('#bfe9fb');
    this.selected = progress.data.penguin;
    this.cards.clear();
    new Button(this, 74, 42, '返回', () => this.scene.start('Title'), { w: 104, h: 44, size: 19, color: 0x8f95c4 });
    text(this, 310, 42, '選擇企鵝', { size: 32 });
    PENGUIN_IDS.forEach((id, i) => this.card(id, 82 + (i % 5) * (CELL.w + 10), 178 + Math.floor(i / 5) * (CELL.h + 22)));
    this.detail = this.add.container(0, 0);
    this.refresh();
  }

  private card(id: PenguinId, x: number, y: number): void {
    const perk = PENGUINS[id];
    const box = this.add.graphics({ x, y });
    this.add.image(x, y - 26, bakePortrait(this, SKINS[id])).setScale(0.31);
    text(this, x, y + 46, perk.name, { size: 18 });
    const tag = text(this, x, y + 70, '', { size: 14, color: C.white });
    this.cards.set(id, { box, tag });
    this.add.zone(x, y, CELL.w, CELL.h).setInteractive({ useHandCursor: true }).on('pointerup', () => {
      this.selected = id;
      this.refresh();
    });
  }

  private refresh(): void {
    const { penguin, relay } = progress.data;
    for (const [id, { box, tag }] of this.cards) {
      const { w, h } = CELL;
      const on = id === this.selected;
      box.clear().fillStyle(on ? 0xff5f8a : 0x2c2f63).fillRoundedRect(-w / 2 - 4, -h / 2 - 4, w + 8, h + 8, 20);
      box.fillStyle(0xffffff).fillRoundedRect(-w / 2, -h / 2, w, h, 16);
      const role = id === penguin ? '出場' : id === relay ? '接力' : '';
      box.fillStyle(role ? 0xff5f8a : RARITY_COLOR[PENGUINS[id].rarity]).fillRoundedRect(-30, h / 2 - 27, 60, 20, 10);
      tag.setText(role || PENGUINS[id].rarity);
    }
    this.showDetail();
  }

  private showDetail(): void {
    const id = this.selected;
    const perk = PENGUINS[id];
    const { penguin, relay } = progress.data;
    const x = 780;
    this.detail.removeAll(true);
    this.detail.add([
      panel(this, x, 278, 312, 478),
      this.add.image(x, 150, bakePortrait(this, SKINS[id])).setScale(0.55),
      text(this, x, 268, perk.name, { size: 28 }),
      text(this, x, 300, perk.rarity, { size: 18, color: `#${RARITY_COLOR[perk.rarity].toString(16).padStart(6, '0')}` }),
      text(this, x, 346, perk.note(1), { size: 18, wrap: 260 }),
    ]);
    const main = new Button(this, x, 418, id === penguin ? '出場中' : '選為出場', () => {
      progress.update((d) => {
        if (d.relay === id) d.relay = null;
        d.penguin = id;
      });
      this.refresh();
    }, { w: 240, h: 48 }).setEnabled(id !== penguin);
    const second = new Button(this, x, 480, id === relay ? '取消接力' : '選為接力', () => {
      progress.update((d) => { d.relay = d.relay === id ? null : id; });
      this.refresh();
    }, { w: 240, h: 48, color: 0x35cdb0 }).setEnabled(id !== penguin);
    this.detail.add([main, second]);
  }
}
