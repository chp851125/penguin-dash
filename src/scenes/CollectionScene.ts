import * as Phaser from 'phaser';
import { sound } from '../audio/sound';
import { ART_SCALE, bake } from '../art/bake';
import { PenguinView } from '../art/PenguinView';
import { C } from '../art/Pen';
import { PET_RUN } from '../art/pets';
import { bakePortrait, SKINS } from '../art/skins';
import { TREASURE_ART } from '../art/treasures';
import { PAIR_BONUS } from '../core/loadout';
import { COVER } from '../config';
import { BASIC_IDS, BASIC_NAME, basicsOf, talentOf, totalOf } from '../core/basics';
import { exchange, TICKETS, type Machine } from '../core/gacha';
import { MAX_LEVEL, PENGUIN_IDS, levelPower, PENGUINS, type PenguinId, type Perk, type Rarity } from '../core/penguins';
import { PETS, type PetId } from '../core/pets';
import { TREASURE_IDS, TREASURES, type TreasureId } from '../core/treasures';
import { buyTreasure, levelOf, toggleTreasure, upgrade, upgradeCost, type Kind } from '../core/upgrade';
import { progress } from '../progress';
import { petKey } from './PetView';
import { ScrollList } from './ScrollList';
import { Button, coinBadge, confirm, panel, text, toast } from './ui';

export const RARITY_COLOR: Record<Rarity, number> = { N: 0x9fb0cf, R: 0x4fb3f0, SR: 0xa96cf0, SSR: 0xffb020 };
const CELL = { w: 108, h: 172 };
const DETAIL_X = 780;
const COLUMNS = 5;
const GAP = { x: 10, y: 22 };
/** 清單的可視範圍：上緣在分頁按鈕下方，往下一路到畫面底 */
const LIST = { left: 18, right: 612, top: 128 };
const FIRST_ROW = LIST.top + 14 + CELL.h / 2;

const BACKGROUND = 0xbfe9fb;

type Tab = Kind;
type Owned = 'all' | 'yes' | 'no';
/** say：重新整理畫面後要顯示的訊息 */
interface Open { from?: Machine | null; tab?: Tab; owned?: Owned; rarity?: Rarity | null; selected?: string; say?: string }
const TABS: [Tab, string][] = [['penguin', '企鵝'], ['pet', '搭檔'], ['treasure', '寶物']];

interface Entry { id: string; perk: Perk; image: (scene: Phaser.Scene, x: number, y: number, scale: number) => Phaser.GameObjects.Image }
/** 依稀有度排列，同稀有度維持登場順序 */
const ranked = <T extends string>(ids: readonly T[], perks: Record<T, Perk>): T[] =>
  (Object.keys(RARITY_COLOR) as Rarity[]).flatMap((r) => ids.filter((id) => perks[id].rarity === r));
const RANKED = ranked(PENGUIN_IDS, PENGUINS);
export const ENTRIES: Record<Tab, Entry[]> = {
  penguin: RANKED.map((id) => ({ id, perk: PENGUINS[id], image: (scene, x, y, scale) => scene.add.image(x, y, bakePortrait(scene, SKINS[id])).setScale(0.31 * scale) })),
  pet: RANKED.map((id) => ({ id, perk: PETS[id], image: (scene, x, y, scale) => {
    bake(scene, petKey(id), PET_RUN[id][0]);
    return scene.add.image(x, y, petKey(id)).setScale((0.95 * scale) / ART_SCALE);
  } })),
  treasure: ranked(TREASURE_IDS, TREASURES).map((id) => ({ id, perk: TREASURES[id], image: (scene, x, y, scale) => {
    bake(scene, `treasure-${id}`, TREASURE_ART[id]);
    return scene.add.image(x, y, `treasure-${id}`).setScale((0.9 * scale) / ART_SCALE);
  } })),
};

/** 收藏：左邊清單、右邊詳細資料與出場設定 */
export class CollectionScene extends Phaser.Scene {
  private tab: Tab = 'penguin';
  private selected = '';
  /** 從哪一台扭蛋機過來兌換；返回時回到那裡 */
  private from: Machine | null = null;
  private owned: Owned = 'all';
  private rarity: Rarity | null = null;
  private refreshCoins!: () => void;
  private crumbs!: Phaser.GameObjects.Text;
  private detail!: Phaser.GameObjects.Container;
  private list!: ScrollList;
  private cards = new Map<string, { box: Phaser.GameObjects.Graphics; tag: Phaser.GameObjects.Text; perk: Perk }>();

  constructor() {
    super('Collection');
  }

  preload(): void {
    PenguinView.preload(this);
  }

  create(data: Open): void {
    sound.music('title');
    this.cameras.main.setBackgroundColor(BACKGROUND);
    this.tab = data.tab ?? 'penguin';
    this.from = data.from ?? null;
    this.owned = data.owned ?? 'all';
    this.rarity = data.rarity ?? null;
    const has = (id: string): boolean => levelOf(progress.data, this.tab, id) > 0;
    const pool = ENTRIES[this.tab];
    const entries = pool.filter((e) => (this.owned === 'all' || has(e.id) === (this.owned === 'yes')) && (!this.rarity || e.perk.rarity === this.rarity));
    const { penguin, pet, equipped } = progress.data;
    const wanted = data.selected ?? { penguin, pet, treasure: equipped[0] }[this.tab];
    this.selected = entries.find((e) => e.id === wanted)?.id ?? entries[0]?.id ?? '';
    this.cards.clear();
    const rowOf = (i: number): number => Math.floor(i / COLUMNS) * (CELL.h + GAP.y);
    this.list = new ScrollList(this, { ...LIST, content: rowOf(Math.max(0, entries.length - 1)) + CELL.h + 40 });
    entries.forEach((entry, i) => this.card(entry, 82 + (i % COLUMNS) * (CELL.w + GAP.x), FIRST_ROW + rowOf(i)));
    // 蓋住捲到分頁按鈕後面的卡片，也擋住點擊
    this.add.rectangle(COVER.x, -COVER.h, COVER.w, COVER.h + LIST.top, BACKGROUND).setOrigin(0).setInteractive();
    this.list.show(rowOf(Math.max(0, entries.findIndex((e) => e.id === this.selected))));
    if (!entries.length) text(this, (LIST.left + LIST.right) / 2, 300, '沒有符合條件的', { size: 22, color: '#6a6fa8' });
    this.filters(pool.filter((e) => has(e.id)).length, pool.length);
    new Button(this, 74, 42, '返回', () => this.back(), { w: 104, h: 44, size: 19, color: 0x8f95c4 });
    TABS.forEach(([tab, name], i) => new Button(this, 220 + i * 130, 42, name, () => this.reopen({ tab, selected: undefined }), { w: 116, h: 44, size: 20, color: tab === this.tab ? 0xff5f8a : 0x8f95c4 }));
    this.refreshCoins = coinBadge(this, 34);
    this.crumbs = text(this, 632, 38, '', { size: 16, align: 'left' });
    this.detail = this.add.container(0, 0);
    this.refresh();
    if (data.say) toast(this, data.say);
    // 場景會記住上次的參數，用過就清掉
    delete data.say;
    delete data.selected;
  }

  /** 返回按鈕、ESC、瀏覽器上一頁共用 */
  back(): void {
    if (this.from) this.scene.start('Gacha', { machine: this.from });
    else this.scene.start('Title');
  }

  /** 換條件或收藏有變動時重開畫面，保留目前的篩選 */
  private reopen(change: Open = {}): void {
    this.scene.restart({ from: this.from, tab: this.tab, owned: this.owned, rarity: this.rarity, selected: this.selected, ...change });
  }

  /** 篩選列：已有／未有、稀有度；再點一次稀有度就取消 */
  private filters(have: number, total: number): void {
    const chip = (x: number, w: number, label: string, on: boolean, color: number, change: Open): Button =>
      new Button(this, x, 98, label, () => this.reopen(change), { w, h: 34, size: 16, color: on ? color : 0xb9bfdc });
    ([['all', '全部'], ['yes', `已有 ${have}`], ['no', `未有 ${total - have}`]] as const).forEach(([owned, label], i) =>
      chip(68 + i * 98, 86, label, this.owned === owned, 0xff5f8a, { owned }));
    (Object.keys(RARITY_COLOR) as Rarity[]).forEach((rarity, i) =>
      chip(362 + i * 72, 60, rarity, this.rarity === rarity, RARITY_COLOR[rarity], { rarity: this.rarity === rarity ? null : rarity }));
  }

  private card({ id, perk, image }: Entry, x: number, y: number): void {
    const owned = levelOf(progress.data, this.tab, id) > 0;
    const box = this.add.graphics();
    const tag = text(this, 0, 70, '', { size: 14, color: C.white });
    const power = this.tab === 'penguin' ? `素質 ${totalOf(basicsOf(id as PenguinId, levelOf(progress.data, this.tab, id) || 1))}` : '';
    const card = this.add.container(x, y, [box, text(this, 0, 46, perk.name, { size: 18, color: owned ? C.ink : '#8f95c4' }), tag, text(this, 0, -74, power, { size: 13, color: owned ? '#c46a10' : '#8f95c4' })]);
    this.cards.set(id, { box, tag, perk });
    this.list.add(card, CELL.h, {
      // 圖等快捲到時才畫，角色再多也不會卡在開啟畫面
      reveal: () => {
        const picture = image(this, 0, this.tab === 'treasure' ? -26 : -18, this.tab === 'treasure' ? 1 : 0.92);
        if (!owned) picture.setTint(0x59608f).setTintMode(Phaser.TintModes.FILL).setAlpha(0.35);
        card.addAt(picture, 1);
      },
      tap: (px, py) => {
        if (Math.abs(px - x) > CELL.w / 2 || Math.abs(py) > CELL.h / 2) return false;
        sound.play('click');
        this.selected = id;
        this.refresh();
        return true;
      },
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
    this.crumbs.setText(`糖屑 ${progress.data.crumbs.toLocaleString('en-US')}\n票券 ${progress.data.tickets.toLocaleString('en-US')}`);
    this.showDetail();
  }

  private showDetail(): void {
    const entry = ENTRIES[this.tab].find((e) => e.id === this.selected);
    if (!entry) return;
    const { perk, id } = entry;
    const level = levelOf(progress.data, this.tab, id);
    this.detail.removeAll(true);
    const note = text(this, DETAIL_X, 292, perk.note(levelPower(level || 1)), { size: 16, wrap: 276 });
    if (note.height > 50) note.setFontSize(14); // 說明太長會壓到上下的字
    this.detail.add([
      panel(this, DETAIL_X, 292, 312, 456),
      ...(this.tab === 'treasure' ? [entry.image(this, DETAIL_X, 128, 1.35)] : [entry.image(this, DETAIL_X - 90, 136, 1.15), ...(this.tab === 'pet' ? this.strength(level) : this.basics(id as PenguinId, level))]),
      text(this, DETAIL_X, 226, perk.name, { size: 26 }),
      text(this, DETAIL_X, 253, level ? `${perk.rarity}　等級 ${level} / ${MAX_LEVEL}` : perk.rarity, { size: 17, color: `#${RARITY_COLOR[perk.rarity].toString(16).padStart(6, '0')}` }),
      note,
      ...this.partner(id),
      ...(level ? [this.upgradeButton(id), ...this.roleButtons(id)] : this.missing(id)),
    ]);
  }

  /** 搭檔沒有素質，升級只加強技能 */
  private strength(level: number): Phaser.GameObjects.GameObject[] {
    const x = DETAIL_X + 60;
    const show = (lv: number): string => `${Math.round(levelPower(lv) * 100)}%`;
    return [
      text(this, x, 108, '技能強度', { size: 18, color: '#c46a10' }),
      text(this, x, 138, `${show(level || 1)}${level && level < MAX_LEVEL ? ` ▸ ${show(level + 1)}` : ''}`, { size: 22 }),
      text(this, x, 168, `滿級 ${show(MAX_LEVEL)}`, { size: 14, color: '#6a6fa8' }),
    ];
  }

  /** 基礎素質：總分與三項數值，已擁有的顯示升級後會變多少 */
  private basics(id: PenguinId, level: number): Phaser.GameObjects.GameObject[] {
    const [x, w] = [DETAIL_X - 22, 164];
    const now = basicsOf(id, level || 1);
    const next = level && level < MAX_LEVEL ? basicsOf(id, level + 1) : null;
    const g = this.add.graphics();
    const line = (y: number, name: string, value: string, size: number, color: string): Phaser.GameObjects.Text[] => [
      text(this, x, y, name, { size, align: 'left', color }), text(this, x + w, y, value, { size, align: 'right', color })];
    const total = line(88, '素質', `${totalOf(now)}${next ? ` ▸ ${totalOf(next)}` : ''}`, 18, '#c46a10');
    const rows = BASIC_IDS.flatMap((key, i) => {
      const y = 116 + i * 33;
      const unit = key === 'hp' ? '' : '%';
      const show = (v: number): string => (key === 'hp' ? `${Math.round(v)}` : v.toFixed(1).replace('.0', ''));
      const top = Math.max(...PENGUIN_IDS.map((p) => basicsOf(p, MAX_LEVEL)[key]));
      const bar = (v: number, color: number): void => { if (v > 0) g.fillStyle(color).fillRoundedRect(x, y + 11, Math.max(8, (w * v) / top), 8, 4); };
      bar(top, 0xe4e6f2);
      if (next) bar(next[key], 0xffcf3a);
      bar(now[key], 0x35cdb0);
      const talent = talentOf(id) === key;
      return line(y, BASIC_NAME[key] + (talent ? '專長' : ''), `${show(now[key])}${next ? ` ▸ ${show(next[key])}` : ''}${unit}`, 14, talent ? '#e0457a' : C.ink);
    });
    return [g, ...total, ...rows];
  }

  /** 專屬搭檔的說明 */
  private partner(id: string): Phaser.GameObjects.GameObject[] {
    const other = this.tab === 'treasure' ? undefined : (id as PenguinId);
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
        if (ok) this.reopen({ say: `獲得${name}！` });
        else toast(this, '金幣不夠，再去跑幾場吧！');
      })];
    }
    const machine = this.tab;
    const { name, rarity } = machine === 'penguin' ? PENGUINS[id as PenguinId] : PETS[id as PetId];
    const price = TICKETS[rarity];
    return [
      text(this, DETAIL_X, 364, '還沒有獲得', { size: 18, color: '#8f95c4' }),
      new Button(this, DETAIL_X, 410, '去扭蛋機', () => this.scene.start('Gacha', { machine }), { w: 256, h: 46, size: 20, color: 0xffa032 }),
      new Button(this, DETAIL_X, 468, `用 ${price} 張票券兌換`, () => this.exchange(machine, id, name, price), { w: 256, h: 46, size: 19, color: 0x35cdb0 }),
    ];
  }

  private exchange(machine: Machine, id: string, name: string, price: number): void {
    const { tickets } = progress.data;
    if (tickets < price) {
      sound.play('error');
      toast(this, `還差 ${price - tickets} 張票券，每抽 1 次扭蛋得 1 張`);
      return;
    }
    confirm(this, `兌換「${name}」？`, `使用 ${price} 張票券（目前有 ${tickets.toLocaleString('en-US')} 張）。`, '兌換', () => {
      let ok = false;
      progress.update((d) => { ok = exchange(d, machine, id); });
      sound.play(ok ? 'rare' : 'error');
      if (ok) this.reopen({ say: `獲得${name}！` });
    });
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
