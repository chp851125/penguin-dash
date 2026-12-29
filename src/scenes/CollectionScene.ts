import * as Phaser from 'phaser';
import { sound } from '../audio/sound';
import { ART_SCALE, bake } from '../art/bake';
import { PenguinView } from '../art/PenguinView';
import { C } from '../art/Pen';
import { PET_ART } from '../art/pets';
import { bakePortrait, SKINS } from '../art/skins';
import { TREASURE_ART } from '../art/treasures';
import { PAIR_BONUS, PAIRS, partnerOf } from '../core/pairs';
import { PENGUIN_IDS, levelPower, PENGUINS, type PenguinId, type Perk, type Rarity } from '../core/penguins';
import { PET_IDS, PETS, type PetId } from '../core/pets';
import { TREASURE_IDS, TREASURES, type TreasureId } from '../core/treasures';
import { buyTreasure, levelOf, toggleTreasure, upgrade, upgradeCost, type Kind } from '../core/upgrade';
import { progress } from '../progress';
import { petKey } from './PetView';
import { Button, coinBadge, panel, text, toast } from './ui';

export const RARITY_COLOR: Record<Rarity, number> = { N: 0x9fb0cf, R: 0x4fb3f0, SR: 0xa96cf0, SSR: 0xffb020 };
const CELL = { w: 108, h: 172 };
const DETAIL_X = 780;
const PAGE = 10;

type Tab = Kind;
const TABS: [Tab, string][] = [['penguin', '企鵝'], ['pet', '寵物'], ['treasure', '寶物']];

interface Entry { id: string; perk: Perk; image: (scene: Phaser.Scene, x: number, y: number, scale: number) => Phaser.GameObjects.Image }
export const ENTRIES: Record<Tab, Entry[]> = {
  penguin: PENGUIN_IDS.map((id) => ({ id, perk: PENGUINS[id], image: (scene, x, y, scale) => scene.add.image(x, y, bakePortrait(scene, SKINS[id])).setScale(0.31 * scale) })),
  pet: PET_IDS.map((id) => ({ id, perk: PETS[id], image: (scene, x, y, scale) => {
    bake(scene, petKey(id), PET_ART[id]);
    return scene.add.image(x, y, petKey(id)).setScale((0.95 * scale) / ART_SCALE);
  } })),
  treasure: TREASURE_IDS.map((id) => ({ id, perk: TREASURES[id], image: (scene, x, y, scale) => {
    bake(scene, `treasure-${id}`, TREASURE_ART[id]);
    return scene.add.image(x, y, `treasure-${id}`).setScale((0.9 * scale) / ART_SCALE);
  } })),
};

/** 收藏：左邊清單、右邊詳細資料與出場設定 */
export class CollectionScene extends Phaser.Scene {
  private tab: Tab = 'penguin';
  private selected = '';
  private refreshCoins!: () => void;
  private crumbs!: Phaser.GameObjects.Text;
  private detail!: Phaser.GameObjects.Container;
  private cards = new Map<string, { box: Phaser.GameObjects.Graphics; tag: Phaser.GameObjects.Text; perk: Perk }>();

  constructor() {
    super('Collection');
  }

  preload(): void {
    PenguinView.preload(this);
  }

  create(data: { tab?: Tab; page?: number }): void {
    sound.music('title');
    this.cameras.main.setBackgroundColor('#bfe9fb');
    this.tab = data.tab ?? 'penguin';
    const entries = ENTRIES[this.tab];
    const { penguin, pet, equipped } = progress.data;
    this.selected = { penguin, pet, treasure: equipped[0] }[this.tab] ?? entries[0].id;
    this.cards.clear();
    const page = data.page ?? Math.max(0, Math.floor(entries.findIndex((e) => e.id === this.selected) / PAGE));
    const pages = Math.ceil(entries.length / PAGE);
    const shown = entries.slice(page * PAGE, (page + 1) * PAGE);
    if (data.page !== undefined && !shown.some((e) => e.id === this.selected)) this.selected = shown[0].id;
    new Button(this, 74, 42, '返回', () => this.scene.start('Title'), { w: 104, h: 44, size: 19, color: 0x8f95c4 });
    TABS.forEach(([tab, name], i) => new Button(this, 220 + i * 130, 42, name, () => this.scene.restart({ tab }), { w: 116, h: 44, size: 20, color: tab === this.tab ? 0xff5f8a : 0x8f95c4 }));
    if (pages > 1) {
      const turn = (x: number, label: string, to: number): void => {
        new Button(this, x, 506, label, () => this.scene.restart({ tab: this.tab, page: to }), { w: 104, h: 42, size: 18, color: 0x6fc8f2 }).setEnabled(to >= 0 && to < pages);
      };
      turn(208, '上一頁', page - 1);
      turn(428, '下一頁', page + 1);
      text(this, 318, 506, `${page + 1}／${pages}`, { size: 20 });
    }
    shown.forEach((entry, i) => this.card(entry, 82 + (i % 5) * (CELL.w + 10), 178 + Math.floor(i / 5) * (CELL.h + 22)));
    this.refreshCoins = coinBadge(this, 34);
    this.crumbs = text(this, 624, 34, '', { size: 20, align: 'left' });
    this.detail = this.add.container(0, 0);
    this.refresh();
  }

  private card({ id, perk, image }: Entry, x: number, y: number): void {
    const box = this.add.graphics({ x, y });
    const picture = image(this, x, y - 26, 1);
    if (!levelOf(progress.data, this.tab, id)) picture.setTint(0x59608f).setTintMode(Phaser.TintModes.FILL).setAlpha(0.35);
    text(this, x, y + 46, perk.name, { size: 18, color: levelOf(progress.data, this.tab, id) ? C.ink : '#8f95c4' });
    const tag = text(this, x, y + 70, '', { size: 14, color: C.white });
    this.cards.set(id, { box, tag, perk });
    this.add.zone(x, y, CELL.w, CELL.h).setInteractive({ useHandCursor: true }).on('pointerup', () => {
      sound.play('click');
      this.selected = id;
      this.refresh();
    });
  }

  private role(id: string): string {
    const { penguin, relay, pet, equipped } = progress.data;
    if (this.tab === 'treasure') return equipped.some((t) => t === id) ? '攜帶' : '';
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
    this.refreshCoins();
    this.crumbs.setText(`糖屑 ${progress.data.crumbs.toLocaleString('en-US')}`);
    this.showDetail();
  }

  private showDetail(): void {
    const entry = ENTRIES[this.tab].find((e) => e.id === this.selected);
    if (!entry) return;
    const { perk, id } = entry;
    const level = levelOf(progress.data, this.tab, id);
    this.detail.removeAll(true);
    this.detail.add([
      panel(this, DETAIL_X, 292, 312, 456),
      entry.image(this, DETAIL_X, 136, 1.35),
      text(this, DETAIL_X, 226, perk.name, { size: 26 }),
      text(this, DETAIL_X, 253, level ? `${perk.rarity}　等級 ${level}` : perk.rarity, { size: 17, color: `#${RARITY_COLOR[perk.rarity].toString(16).padStart(6, '0')}` }),
      text(this, DETAIL_X, 292, perk.note(levelPower(level || 1)), { size: 17, wrap: 270 }),
      ...this.partner(id),
      ...(level ? [this.upgradeButton(id), ...this.roleButtons(id)] : this.missing(id)),
    ]);
  }

  /** 專屬搭檔的說明 */
  private partner(id: string): Phaser.GameObjects.GameObject[] {
    const other = this.tab === 'penguin' ? PAIRS[id as PenguinId] : this.tab === 'pet' ? partnerOf(id as PetId) : undefined;
    if (!other) return [];
    const name = this.tab === 'penguin' ? PETS[other as PetId].name : PENGUINS[other as PenguinId].name;
    return [text(this, DETAIL_X, 328, `搭檔「${name}」同行，總分 +${PAIR_BONUS * 100}%`, { size: 14, color: '#e0457a' })];
  }

  /** 還沒擁有：寶物可以直接買，其他要去扭蛋機 */
  private missing(id: string): Phaser.GameObjects.GameObject[] {
    if (this.tab === 'treasure') {
      const treasure = id as TreasureId;
      const { price, name } = TREASURES[treasure];
      return [this.button(420, `購買　${price.toLocaleString('en-US')} 金幣`, 0xffa032, () => {
        let ok = false;
        progress.update((d) => { ok = buyTreasure(d, treasure); });
        sound.play(ok ? 'upgrade' : 'error');
        toast(this, ok ? `獲得${name}！` : '金幣不夠，再去跑幾場吧！');
      })];
    }
    return [
      text(this, DETAIL_X, 370, '還沒有獲得', { size: 18, color: '#8f95c4' }),
      new Button(this, DETAIL_X, 420, '去扭蛋機', () => this.scene.start('Gacha', { machine: this.tab }), { w: 256, h: 46, size: 20, color: 0xffa032 }),
    ];
  }

  private upgradeButton(id: string): Button {
    const cost = upgradeCost(progress.data, this.tab, id);
    if (!cost) return this.button(368, '已滿級', 0x8f95c4, () => {}).setEnabled(false);
    const label = `升級　${cost.coins} 金幣${cost.crumbs ? `＋${cost.crumbs} 糖屑` : ''}`;
    return this.button(368, label, 0xffa032, () => {
      let ok = false;
      progress.update((d) => { ok = upgrade(d, this.tab, id); });
      sound.play(ok ? 'upgrade' : 'error');
      toast(this, ok ? '升級成功！' : progress.data.coins < cost.coins ? '金幣不夠，再去跑幾場吧！' : '糖屑不夠，抽到重複的夥伴就會有');
    });
  }

  private button(y: number, label: string, color: number, act: () => void): Button {
    return new Button(this, DETAIL_X, y, label, () => {
      act();
      this.refresh();
    }, { w: 256, h: 46, size: 19, color });
  }

  private roleButtons(id: string): Button[] {
    const { penguin, relay, pet, equipped } = progress.data;
    if (this.tab === 'treasure') {
      const treasure = id as TreasureId;
      return [this.button(426, equipped.includes(treasure) ? '放下' : '帶上', 0xff5f8a, () => progress.update((d) => toggleTreasure(d, treasure)))];
    }
    if (this.tab === 'pet') {
      const mine = id as PetId;
      return [this.button(426, mine === pet ? '讓牠休息' : '帶牠出門', 0xff5f8a, () => progress.update((d) => { d.pet = d.pet === mine ? null : mine; }))];
    }
    const mine = id as PenguinId;
    return [
      this.button(426, mine === penguin ? '出場中' : '選為出場', 0xff5f8a, () => progress.update((d) => {
        if (d.relay === mine) d.relay = null;
        d.penguin = mine;
      })).setEnabled(mine !== penguin),
      this.button(484, mine === relay ? '取消接力' : '選為接力', 0x35cdb0, () => progress.update((d) => { d.relay = d.relay === mine ? null : mine; })).setEnabled(mine !== penguin),
    ];
  }
}
