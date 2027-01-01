import * as Phaser from 'phaser';
import { sound } from '../audio/sound';
import { C } from '../art/Pen';
import { COVER, GAME_WIDTH } from '../config';
import { MEDALS, medalOn } from '../core/medals';
import { COURSES } from '../core/courses';
import { MAPS, type MapDef } from '../core/maps';
import { progress } from '../progress';
import { mapThumb } from './MapView';
import { ScrollList } from './ScrollList';
import { Button, coinBadge, dialog, drawMedal, panel, text, toast } from './ui';

const CARD = { w: 164, h: 196, gap: 12 };
const TOP = 90;
const BACKGROUND = 0xbfe9fb;

/** 選擇地圖：每列 5 張卡片，可以上下滑 */
export class MapSelectScene extends Phaser.Scene {
  constructor() {
    super('MapSelect');
  }

  create(): void {
    sound.music('title');
    this.cameras.main.setBackgroundColor(BACKGROUND);
    const rowOf = (i: number): number => Math.floor(i / 5) * (CARD.h + CARD.gap + 8);
    const list = new ScrollList(this, { left: COVER.x, right: COVER.x + COVER.w, top: TOP, content: rowOf(MAPS.length - 1) + CARD.h + 36 });
    MAPS.forEach((map, i) => this.card(list, map, GAME_WIDTH / 2 + ((i % 5) - 2) * (CARD.w + CARD.gap + 4), TOP + 14 + CARD.h / 2 + rowOf(i)));
    // 蓋住捲到標題後面的卡片，也擋住點擊
    this.add.rectangle(COVER.x, -COVER.h, COVER.w, COVER.h + TOP, BACKGROUND).setOrigin(0).setInteractive();
    list.show(rowOf(MAPS.findIndex((m) => m.id === progress.data.map)));
    text(this, GAME_WIDTH / 2, 30, '選擇地圖', { size: 32 });
    // 每張地圖的獎牌門檻都一樣，寫在標題下面
    const legend = this.add.graphics();
    MEDALS.forEach((medal, i) => {
      const x = GAME_WIDTH / 2 + (i - 1) * 148;
      drawMedal(legend, x - 58, 68, i + 1);
      text(this, x - 42, 68, `${medal.name} ${medal.score.toLocaleString('en-US')}`, { size: 16, align: 'left' });
    });
    new Button(this, 74, 42, '返回', () => this.scene.start('Title'), { w: 104, h: 44, size: 19, color: 0x8f95c4 });
    coinBadge(this);
  }

  private buy(map: MapDef, prev: MapDef): void {
    const { coins } = progress.data;
    const n = (v: number): string => v.toLocaleString('en-US');
    const unlock = (): void => {
      if (coins < map.price) {
        toast(this, `還差 ${n(map.price - coins)} 金幣`);
        return;
      }
      progress.update((d) => {
        d.coins -= map.price;
        d.maps.push(map.id);
      });
      sound.play('upgrade');
      this.scene.restart();
    };
    const box = dialog(this, 600, 330, (cx, cy) => [
      text(this, cx, cy - 124, map.name, { size: 30 }),
      text(this, cx, cy - 88, `${'★'.repeat(map.stars)} ${COURSES[map.id].play}`, { size: 18, color: '#c46a10' }),
      text(this, cx, cy - 20, `在「${prev.name}」跑到 ${n(map.goal)} 分免費解鎖，或付 ${n(map.price)} 金幣（目前有 ${n(coins)}）。\n可以先試跑，不給金幣也不列入紀錄。`, { size: 19, wrap: 510 }),
      new Button(this, cx - 184, cy + 104, '取消', () => box.destroy(), { w: 160, color: 0x8f95c4 }),
      new Button(this, cx, cy + 104, '解鎖', unlock, { w: 160, color: coins < map.price ? 0xb9bdd6 : 0xffa032 }),
      new Button(this, cx + 184, cy + 104, '試跑', () => this.scene.start('Game', { map: map.id }), { w: 160 }),
    ]);
    box.setData('back', () => box.destroy());
  }

  /** 銅、銀、金三面獎牌，沒拿到的是空框 */
  private medals(level: number): Phaser.GameObjects.Graphics {
    const g = this.add.graphics();
    [1, 2, 3].forEach((i) => drawMedal(g, (i - 2) * 30, 80, i, 11, level >= i));
    return g;
  }

  private card(list: ScrollList, map: MapDef, x: number, y: number): void {
    const open = progress.data.maps.includes(map.id);
    const prev = MAPS[MAPS.indexOf(map) - 1];
    const best = progress.data.best[map.id];
    const { stars } = map;
    const { play } = COURSES[map.id];
    const card = this.add.container(x, y, [
      panel(this, 0, 0, CARD.w, CARD.h),
      text(this, 0, 23, map.name, { size: 20 }),
      text(this, 0, 53, !open ? `${prev.name} ${map.goal / 1000}k 分` : best ? `最高 ${best.toLocaleString('en-US')}` : '還沒跑過', { size: 15, color: best ? C.ink : '#8f95c4' }),
      text(this, 0, -10, `${'★'.repeat(stars)} ${play}`, { size: 14, color: stars === 5 ? '#ffe06b' : C.white, stroke: 5 }),
      ...(open ? [this.medals(medalOn(progress.data, map.id))] : [text(this, 0, -44, '未解鎖', { size: 22, color: C.white, stroke: 8 }), text(this, 0, 79, '點我試跑', { size: 16, color: '#c46a10' })]),
    ]);
    list.add(card, CARD.h, {
      // 縮圖等快捲到時才畫
      reveal: () => {
        const image = this.add.image(0, -44, mapThumb(this, map.id)).setDisplaySize(CARD.w - 14, 92);
        if (!open) image.setTint(0x8088b0);
        card.addAt(image, 1);
      },
      tap: (px, py) => {
        if (Math.abs(px - x) > CARD.w / 2 || Math.abs(py) > CARD.h / 2) return false;
        sound.play('click');
        if (!open) this.buy(map, prev);
        else {
          progress.update((d) => { d.map = map.id; });
          this.scene.start('Game', {});
        }
        return true;
      },
    });
  }
}
