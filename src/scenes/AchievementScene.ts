import * as Phaser from 'phaser';
import { C } from '../art/Pen';
import { sound } from '../audio/sound';
import { COVER, GAME_WIDTH } from '../config';
import { ACHIEVEMENTS, claim, claimable, isDone, rewardText, type Achievement } from '../core/achievements';
import { progress } from '../progress';
import { ScrollList } from './ScrollList';
import { Button, coinBadge, text, toast } from './ui';

const ROW = { w: 860, h: 78, gap: 14 };
const TOP = 84;
const BACKGROUND = 0xfff1d6;
const n = (v: number): string => v.toLocaleString('en-US');

/** 成就一覽：能領的排最前面，領過的排最後 */
export class AchievementScene extends Phaser.Scene {
  private paints: (() => void)[] = [];
  private refreshCoins!: () => void;
  private title!: Phaser.GameObjects.Text;
  private all!: Button;

  constructor() {
    super('Achievement');
  }

  create(): void {
    sound.music('title');
    this.cameras.main.setBackgroundColor(BACKGROUND);
    this.paints = [];
    const { data } = progress;
    const rank = (a: Achievement): number => (data.claimed.includes(a.id) ? 2 : isDone(data, a) ? 0 : 1);
    const rows = [...ACHIEVEMENTS].sort((a, b) => rank(a) - rank(b));
    const list = new ScrollList(this, { left: COVER.x, right: COVER.x + COVER.w, top: TOP, content: rows.length * (ROW.h + ROW.gap) + 30 });
    rows.forEach((a, i) => this.row(list, a, TOP + 16 + ROW.h / 2 + i * (ROW.h + ROW.gap)));
    this.add.rectangle(COVER.x, -COVER.h, COVER.w, COVER.h + TOP, BACKGROUND).setOrigin(0).setInteractive();
    list.show(0);
    new Button(this, 74, 42, '返回', () => this.scene.start('Title'), { w: 104, h: 44, size: 19, color: 0x8f95c4 });
    this.title = text(this, 150, 42, '', { size: 28, align: 'left' });
    this.all = new Button(this, 640, 42, '全部領取', () => this.take(claimable(progress.data)), { w: 136, h: 44, size: 19, color: 0xffa032 });
    this.refreshCoins = coinBadge(this);
    this.refresh();
  }

  private take(list: Achievement[]): void {
    if (!list.length) return;
    progress.update((d) => list.forEach((a) => claim(d, a)));
    const sum = (key: 'coins' | 'crumbs' | 'tickets'): number => list.reduce((total, a) => total + (a.reward[key] ?? 0), 0);
    sound.play('upgrade');
    toast(this, `獲得 ${rewardText({ coins: sum('coins'), crumbs: sum('crumbs'), tickets: sum('tickets') })}`);
    this.refresh();
  }

  private refresh(): void {
    this.paints.forEach((paint) => paint());
    this.refreshCoins();
    this.title.setText(`成就 ${ACHIEVEMENTS.filter((a) => isDone(progress.data, a)).length} / ${ACHIEVEMENTS.length}`);
    this.all.setEnabled(claimable(progress.data).length > 0);
  }

  private row(list: ScrollList, a: Achievement, y: number): void {
    const { w, h } = ROW;
    const card = this.add.container(GAME_WIDTH / 2, y);
    list.add(card, h, {
      reveal: () => {
        const g = this.add.graphics();
        const state = text(this, w / 2 - 80, 0, '', { size: 19, color: C.white });
        const amount = text(this, 210, 24, '', { size: 14, align: 'right', color: '#6a6fa8' });
        card.add([g, state, amount,
          text(this, -w / 2 + 84, -20, a.name, { size: 21, align: 'left' }),
          text(this, -w / 2 + 84, 4, a.note, { size: 15, align: 'left', color: '#6a6fa8' }),
          text(this, 210, -16, rewardText(a.reward), { size: 17, align: 'right', color: '#c46a10' })]);
        const paint = (): void => {
          const { data } = progress;
          const claimed = data.claimed.includes(a.id);
          const ready = !claimed && isDone(data, a);
          const now = Math.min(a.goal, claimed ? a.goal : a.now(data));
          g.clear();
          g.fillStyle(0x2c2f63).fillRoundedRect(-w / 2 - 4, -h / 2 - 4, w + 8, h + 8, 20);
          g.fillStyle(claimed ? 0xeef0f8 : ready ? 0xfff6c9 : 0xffffff).fillRoundedRect(-w / 2, -h / 2, w, h, 16);
          // 獎牌
          g.fillStyle(0x2c2f63).fillCircle(-w / 2 + 44, 0, 27).fillStyle(claimed || ready ? 0xffcf3a : 0xd3d6ea).fillCircle(-w / 2 + 44, 0, 23);
          g.fillStyle(0xffffff, 0.9).fillPoints(new Phaser.Geom.Polygon(Array.from({ length: 10 }, (_, i) => {
            const t = (i / 10) * Math.PI * 2 - Math.PI / 2;
            const r = i % 2 ? 6.5 : 14;
            return new Phaser.Math.Vector2(-w / 2 + 44 + Math.cos(t) * r, Math.sin(t) * r);
          })).points, true);
          // 進度
          const bar = 420;
          g.fillStyle(0xd3d6ea).fillRoundedRect(-w / 2 + 84, 20, bar, 8, 4);
          if (now > 0) g.fillStyle(0x35cdb0).fillRoundedRect(-w / 2 + 84, 20, Math.max(8, (bar * now) / a.goal), 8, 4);
          amount.setText(`${n(Math.floor(now))} / ${n(a.goal)}`);
          if (ready) g.fillStyle(0x2c2f63).fillRoundedRect(w / 2 - 138, -25, 116, 52, 17).fillStyle(0xff5f8a).fillRoundedRect(w / 2 - 134, -21, 108, 42, 14);
          state.setText(claimed ? '已領取' : ready ? '領取' : '進行中').setColor(ready ? C.white : '#8f95c4');
          card.setAlpha(claimed ? 0.75 : 1);
        };
        this.paints.push(paint);
        paint();
      },
      tap: (px, py) => {
        if (Math.abs(py) > h / 2 || Math.abs(px - GAME_WIDTH / 2) > w / 2) return false;
        if (claimable(progress.data).includes(a)) this.take([a]);
        return true;
      },
    });
  }
}
