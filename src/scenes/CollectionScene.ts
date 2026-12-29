import * as Phaser from 'phaser';
import { ART_SCALE, bake } from '../art/bake';
import { PenguinView } from '../art/PenguinView';
import { C } from '../art/Pen';
import { PET_ART } from '../art/pets';
import { bakePortrait, SKINS } from '../art/skins';
import { PENGUIN_IDS, PENGUINS, type PenguinId, type Perk, type Rarity } from '../core/penguins';
import { PET_IDS, PETS, type PetId } from '../core/pets';
import { progress } from '../progress';
import { petKey } from './PetView';
import { Button, panel, text } from './ui';

export const RARITY_COLOR: Record<Rarity, number> = { N: 0x9fb0cf, R: 0x4fb3f0, SR: 0xa96cf0, SSR: 0xffb020 };
const CELL = { w: 108, h: 172 };
const DETAIL_X = 780;

export type Tab = 'penguin' | 'pet';
const TABS: [Tab, string][] = [['penguin', '企鵝'], ['pet', '寵物']];

interface Entry { id: string; perk: Perk; image: (scene: Phaser.Scene, x: number, y: number, scale: number) => Phaser.GameObjects.Image }
export const ENTRIES: Record<Tab, Entry[]> = {
  penguin: PENGUIN_IDS.map((id) => ({ id, perk: PENGUINS[id], image: (scene, x, y, scale) => scene.add.image(x, y, bakePortrait(scene, SKINS[id])).setScale(0.31 * scale) })),
  pet: PET_IDS.map((id) => ({ id, perk: PETS[id], image: (scene, x, y, scale) => {
    bake(scene, petKey(id), PET_ART[id]);
    return scene.add.image(x, y, petKey(id)).setScale((0.95 * scale) / ART_SCALE);
  } })),
};

/** 收藏：左邊清單、右邊詳細資料與出場設定 */
export class CollectionScene extends Phaser.Scene {
  private tab: Tab = 'penguin';
  private selected = '';
  private detail!: Phaser.GameObjects.Container;
  private cards = new Map<string, { box: Phaser.GameObjects.Graphics; tag: Phaser.GameObjects.Text; perk: Perk }>();

  constructor() {
    super('Collection');
  }

  preload(): void {
    PenguinView.preload(this);
  }

  create(data: { tab?: Tab }): void {
    this.cameras.main.setBackgroundColor('#bfe9fb');
    this.tab = data.tab ?? 'penguin';
    const entries = ENTRIES[this.tab];
    this.selected = progress.data[this.tab] ?? entries[0].id;
    this.cards.clear();
    new Button(this, 74, 42, '返回', () => this.scene.start('Title'), { w: 104, h: 44, size: 19, color: 0x8f95c4 });
    TABS.forEach(([tab, name], i) => new Button(this, 220 + i * 130, 42, name, () => this.scene.restart({ tab }), { w: 116, h: 44, size: 20, color: tab === this.tab ? 0xff5f8a : 0x8f95c4 }));
    entries.forEach((entry, i) => this.card(entry, 82 + (i % 5) * (CELL.w + 10), 178 + Math.floor(i / 5) * (CELL.h + 22)));
    this.detail = this.add.container(0, 0);
    this.refresh();
  }

  private card({ id, perk, image }: Entry, x: number, y: number): void {
    const box = this.add.graphics({ x, y });
    const picture = image(this, x, y - 26, 1);
    if (!this.level(id)) picture.setTint(0x59608f).setTintMode(Phaser.TintModes.FILL).setAlpha(0.35);
    text(this, x, y + 46, perk.name, { size: 18, color: this.level(id) ? C.ink : '#8f95c4' });
    const tag = text(this, x, y + 70, '', { size: 14, color: C.white });
    this.cards.set(id, { box, tag, perk });
    this.add.zone(x, y, CELL.w, CELL.h).setInteractive({ useHandCursor: true }).on('pointerup', () => {
      this.selected = id;
      this.refresh();
    });
  }

  /** 擁有的等級；沒有則為 0 */
  private level(id: string): number {
    const owned: Record<string, number | undefined> = this.tab === 'pet' ? progress.data.pets : progress.data.penguins;
    return owned[id] ?? 0;
  }

  private role(id: string): string {
    const { penguin, relay, pet } = progress.data;
    if (this.tab === 'pet') return id === pet ? '同行' : '';
    return id === penguin ? '出場' : id === relay ? '接力' : '';
  }

  private refresh(): void {
    for (const [id, { box, tag, perk }] of this.cards) {
      const { w, h } = CELL;
      box.clear().fillStyle(id === this.selected ? 0xff5f8a : 0x2c2f63).fillRoundedRect(-w / 2 - 4, -h / 2 - 4, w + 8, h + 8, 20);
      box.fillStyle(0xffffff).fillRoundedRect(-w / 2, -h / 2, w, h, 16);
      const role = this.role(id);
      box.fillStyle(role ? 0xff5f8a : RARITY_COLOR[perk.rarity]).fillRoundedRect(-30, h / 2 - 27, 60, 20, 10);
      tag.setText(role || perk.rarity);
    }
    this.showDetail();
  }

  private showDetail(): void {
    const entry = ENTRIES[this.tab].find((e) => e.id === this.selected);
    if (!entry) return;
    const { perk } = entry;
    this.detail.removeAll(true);
    this.detail.add([
      panel(this, DETAIL_X, 278, 312, 478),
      entry.image(this, DETAIL_X, 150, 1.8),
      text(this, DETAIL_X, 268, perk.name, { size: 28 }),
      text(this, DETAIL_X, 300, perk.rarity, { size: 18, color: `#${RARITY_COLOR[perk.rarity].toString(16).padStart(6, '0')}` }),
      text(this, DETAIL_X, 346, perk.note(1), { size: 18, wrap: 260 }),
      ...(!this.level(this.selected) ? this.missing() : this.tab === 'penguin' ? this.penguinButtons(this.selected as PenguinId) : this.petButtons(this.selected as PetId)),
    ]);
  }

  private missing(): Phaser.GameObjects.GameObject[] {
    return [
      text(this, DETAIL_X, 408, '還沒有獲得', { size: 18, color: '#8f95c4' }),
      new Button(this, DETAIL_X, 460, '去扭蛋機', () => this.scene.start('Gacha', { machine: this.tab }), { w: 240, h: 48, color: 0xffa032 }),
    ];
  }

  private action(y: number, label: string, color: number, change: Parameters<typeof progress.update>[0]): Button {
    return new Button(this, DETAIL_X, y, label, () => {
      progress.update(change);
      this.refresh();
    }, { w: 240, h: 48, color });
  }

  private penguinButtons(id: PenguinId): Button[] {
    const { penguin, relay } = progress.data;
    return [
      this.action(418, id === penguin ? '出場中' : '選為出場', 0xff5f8a, (d) => {
        if (d.relay === id) d.relay = null;
        d.penguin = id;
      }).setEnabled(id !== penguin),
      this.action(480, id === relay ? '取消接力' : '選為接力', 0x35cdb0, (d) => { d.relay = d.relay === id ? null : id; }).setEnabled(id !== penguin),
    ];
  }

  private petButtons(id: PetId): Button[] {
    return [this.action(450, id === progress.data.pet ? '讓牠休息' : '帶牠出門', 0xff5f8a, (d) => { d.pet = d.pet === id ? null : id; })];
  }
}
