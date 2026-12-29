import * as Phaser from 'phaser';
import { Hud } from '../art/Hud';
import { CupcakeHills } from '../art/maps/CupcakeHills';
import { PenguinView, type PenguinPose } from '../art/PenguinView';
import { bake } from '../art/bake';
import { C, ellipse } from '../art/Pen';
import { GAME_WIDTH, GROUND_Y, PLAYER_X } from '../config';
import { MAPS } from '../core/maps';
import { HP_MAX, Sim, type SimEvent } from '../core/sim';
import { progress } from '../progress';
import { Controls } from './Controls';
import { Button, dialog, text } from './ui';
import { DEPTH, WorldView } from './WorldView';

export class GameScene extends Phaser.Scene {
  private sim!: Sim;
  private map!: CupcakeHills;
  private world!: WorldView;
  private controls!: Controls;
  private penguin!: PenguinView;
  private shadow!: Phaser.GameObjects.Ellipse;
  private bubble!: Phaser.GameObjects.Arc;
  private hud!: Hud;
  private sparks!: Phaser.GameObjects.Particles.ParticleEmitter;
  private pauseBox: Phaser.GameObjects.Container | null = null;
  private ended = false;
  private pops = 0;
  private spin = 0;

  constructor() {
    super('Game');
  }

  preload(): void {
    PenguinView.preload(this);
  }

  create(): void {
    this.sim = new Sim({ map: MAPS[0] });
    bake(this, 'spark', { w: 16, h: 16, ox: 8, oy: 8, draw: (p) => p.fill(ellipse(0, 0, 14, 14), C.white) });
    this.map = new CupcakeHills(this, GROUND_Y);
    this.world = new WorldView(this);
    this.shadow = this.add.ellipse(PLAYER_X, GROUND_Y + 8, 88, 13, 0x2c2f63, 0.16).setDepth(DEPTH.shadow);
    this.penguin = new PenguinView(this, PLAYER_X, GROUND_Y + 5).setDepth(DEPTH.player).setPose('run');
    this.bubble = this.add.circle(0, 0, 70, 0xc8f3ff, 0.45).setStrokeStyle(4, 0x6fc8f2).setDepth(DEPTH.player).setVisible(false);
    this.hud = new Hud(this, DEPTH.hud);
    this.sparks = this.add.particles(0, 0, 'spark', {
      speed: { min: 60, max: 190 }, lifespan: 380, scale: { start: 0.5, end: 0 }, emitting: false,
    }).setDepth(DEPTH.fx);
    new Button(this, GAME_WIDTH - 40, 40, 'II', () => this.pause(), { w: 46, h: 42, size: 20, color: 0x6fc8f2 }).setDepth(DEPTH.hud);
    this.pauseBox = null;
    this.ended = false;
    this.pops = 0;
    this.input.keyboard?.on('keydown-ESC', () => this.togglePause());
    this.input.keyboard?.on('keydown-P', () => this.togglePause());
    // 切到別的分頁或視窗時自動暫停
    const pause = (): void => this.pause();
    this.game.events.on(Phaser.Core.Events.BLUR, pause);
    this.game.events.on(Phaser.Core.Events.HIDDEN, pause);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.game.events.off(Phaser.Core.Events.BLUR, pause);
      this.game.events.off(Phaser.Core.Events.HIDDEN, pause);
    });
    this.controls = new Controls(this);
    this.spin = 0;
  }

  update(_time: number, delta: number): void {
    if (this.pauseBox || this.ended) return;
    const dt = Math.min(delta, 100) / 1000;
    this.sim.advance(dt, this.controls.take());
    this.sim.events.forEach((e) => this.react(e));
    this.spin = Math.max(0, this.spin - dt);
    this.map.scrollTo(this.sim.x);
    this.world.sync(this.sim);
    this.syncPenguin();
    this.hud.setHp(this.sim.hp / HP_MAX);
    this.hud.setScore(this.sim.total);
    this.hud.setCoins(this.sim.coins);
  }

  private react(e: SimEvent): void {
    switch (e.type) {
      case 'jump':
        if (e.stage > 1) this.spin = 0.45;
        break;
      case 'hit':
      case 'fall':
        this.cameras.main.shake(160, 0.008);
        break;
      case 'pickup': {
        const y = GROUND_Y - e.h;
        this.sparks.explode(e.kind === 'jelly' ? 3 : 8, PLAYER_X + 10, y);
        if (e.kind === 'soda') this.pop('體力回復！', y, C.pink);
        else if (e.kind === 'bigJelly' || e.kind === 'bigCoin') this.pop(e.kind === 'bigCoin' ? '+10 金幣' : '+100', y, C.yellow);
        break;
      }
      case 'over':
        this.finish();
        break;
    }
  }

  /** 企鵝旁邊往上飄的字 */
  private pop(message: string, y: number, color: string): void {
    const t = text(this, PLAYER_X + 30, y - 30 - this.pops * 26, message, { size: 22, color, stroke: 5 }).setDepth(DEPTH.fx);
    this.pops += 1;
    this.tweens.add({ targets: t, y: t.y - 60, alpha: { from: 1, to: 0 }, duration: 900, ease: 'Quad.easeOut', onComplete: () => {
      this.pops -= 1;
      t.destroy();
    } });
  }

  private togglePause(): void {
    if (this.pauseBox) this.resume();
    else this.pause();
  }

  private pause(): void {
    if (this.pauseBox || this.ended) return;
    this.controls.reset();
    this.pauseBox = dialog(this, 380, 330, (cx, cy) => [
      text(this, cx, cy - 116, '暫停', { size: 34 }),
      new Button(this, cx, cy - 46, '繼續', () => this.resume(), { w: 250 }),
      new Button(this, cx, cy + 24, '重新開始', () => this.scene.restart(), { w: 250, color: 0x35cdb0 }),
      new Button(this, cx, cy + 94, '回主畫面', () => this.scene.start('Title'), { w: 250, color: 0x8f95c4 }),
    ]);
  }

  private resume(): void {
    this.pauseBox?.destroy();
    this.pauseBox = null;
    this.controls.reset();
  }

  private finish(): void {
    this.ended = true;
    const { total, coins, meters } = this.sim;
    const map = MAPS[0].id;
    const old = progress.data.best[map] ?? 0;
    progress.update((d) => {
      d.coins += coins;
      d.best[map] = Math.max(old, total);
    });
    this.penguin.setPose('hurt').setAlpha(1);
    this.time.delayedCall(700, () => {
      const row = (y: number, name: string, value: string): Phaser.GameObjects.Text[] => [
        text(this, GAME_WIDTH / 2 - 150, y, name, { size: 21, align: 'left' }),
        text(this, GAME_WIDTH / 2 + 150, y, value, { size: 23, align: 'right' }),
      ];
      const n = (v: number): string => v.toLocaleString('en-US');
      dialog(this, 460, 420, (cx, cy) => [
        text(this, cx, cy - 170, total > old ? '新紀錄！' : '跑步結束', { size: 32, color: total > old ? C.pink : C.ink }),
        text(this, cx, cy - 108, n(total), { size: 56, color: C.yellow, stroke: 10 }),
        ...row(cy - 46, '最高分', n(Math.max(old, total))),
        ...row(cy - 10, '距離', `${n(meters)} 公尺`),
        ...row(cy + 26, '獲得金幣', `+${n(coins)}`),
        ...row(cy + 62, '持有金幣', n(progress.data.coins)),
        new Button(this, cx - 104, cy + 142, '再跑一次', () => this.scene.restart(), { w: 190 }),
        new Button(this, cx + 104, cy + 142, '回主畫面', () => this.scene.start('Title'), { w: 190, color: 0x8f95c4 }),
      ]);
      // 晚一點才接受空白鍵，避免連按時跳過結算
      this.time.delayedCall(700, () => this.input.keyboard?.once('keydown-SPACE', () => this.scene.restart()));
    });
  }

  private syncPenguin(): void {
    const { body, bubble, hurt, invincible, time } = this.sim;
    let pose: PenguinPose = 'run';
    if (bubble > 0 || hurt > 0) pose = 'hurt';
    else if (!body.grounded) pose = this.spin > 0 ? 'spin' : 'jump';
    else if (body.sliding) pose = 'slide';
    const y = GROUND_Y + 5 - body.h;
    this.penguin.setPose(pose).setY(y).setAlpha(invincible > 0 && Math.floor(time * 14) % 2 ? 0.45 : 1);
    this.bubble.setVisible(bubble > 0).setPosition(PLAYER_X, y - 48);
    this.shadow.setVisible(body.h > -5).setScale(Math.max(0.3, 1 - body.h / 420));
  }
}
