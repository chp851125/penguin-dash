import * as Phaser from 'phaser';
import { sound } from '../audio/sound';
import { C } from '../art/Pen';
import { GAME_WIDTH } from '../config';
import { MAPS, type MapDef } from '../core/maps';
import { progress } from '../progress';
import { mapThumb } from './MapView';
import { Button, coinBadge, confirm, panel, text, toast } from './ui';

const CARD = { w: 164, h: 196, gap: 12 };

/** 選擇地圖：每列 5 張卡片 */
export class MapSelectScene extends Phaser.Scene {
  constructor() {
    super('MapSelect');
  }

  create(): void {
    sound.music('title');
    this.cameras.main.setBackgroundColor('#bfe9fb');
    text(this, GAME_WIDTH / 2, 42, '選擇地圖', { size: 34 });
    new Button(this, 74, 42, '返回', () => this.scene.start('Title'), { w: 104, h: 44, size: 19, color: 0x8f95c4 });
    coinBadge(this);
    MAPS.forEach((map, i) => {
      const x = GAME_WIDTH / 2 + ((i % 5) - 2) * (CARD.w + CARD.gap + 4);
      const y = 186 + Math.floor(i / 5) * (CARD.h + CARD.gap + 8);
      this.card(map, x, y);
    });
  }

  private buy(map: MapDef, prev: MapDef): void {
    const { coins } = progress.data;
    const n = (v: number): string => v.toLocaleString('en-US');
    if (coins < map.price) {
      toast(this, `「${prev.name}」跑到 ${n(map.goal)} 分，或存到 ${n(map.price)} 金幣就能解鎖`);
      return;
    }
    confirm(this, `解鎖「${map.name}」？`, `花費 ${n(map.price)} 金幣（目前有 ${n(coins)}）。\n在「${prev.name}」跑到 ${n(map.goal)} 分也能免費解鎖。`, '解鎖', () => {
      progress.update((d) => {
        d.coins -= map.price;
        d.maps.push(map.id);
      });
      sound.play('upgrade');
      this.scene.restart();
    });
  }

  private card(map: MapDef, x: number, y: number): void {
    const open = progress.data.maps.includes(map.id);
    const prev = MAPS[MAPS.indexOf(map) - 1];
    const image = this.add.image(0, -44, mapThumb(this, map.id)).setDisplaySize(CARD.w - 14, 92);
    if (!open) image.setTint(0x8088b0);
    const best = progress.data.best[map.id];
    const card = this.add.container(x, y, [
      panel(this, 0, 0, CARD.w, CARD.h),
      image,
      text(this, 0, 18, map.name, { size: 20 }),
      text(this, 0, 44, '★'.repeat(map.stars) + '☆'.repeat(5 - map.stars), { size: 17, color: '#f0a020' }),
      text(this, 0, 73, !open ? `${prev.name} ${map.goal / 1000}k 分` : best ? `最高 ${best.toLocaleString('en-US')}` : '還沒跑過', { size: 15, color: best ? C.ink : '#8f95c4' }),
      ...(open ? [] : [text(this, 0, -44, '未解鎖', { size: 22, color: C.white, stroke: 8 })]),
    ]);
    card.setSize(CARD.w, CARD.h).setInteractive({ useHandCursor: true });
    card.on('pointerover', () => card.setScale(1.04));
    card.on('pointerout', () => card.setScale(1));
    card.on('pointerup', () => {
      sound.play('click');
      if (!open) {
        this.buy(map, prev);
        return;
      }
      progress.update((d) => { d.map = map.id; });
      this.scene.start('Game');
    });
  }
}
