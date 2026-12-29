import * as Phaser from 'phaser';
import { CupcakeHills } from '../art/maps/CupcakeHills';
import { PenguinView, type PenguinPose } from '../art/PenguinView';
import { C } from '../art/Pen';
import { GAME_WIDTH, GROUND_Y, PLAYER_X } from '../config';
import { MAPS } from '../core/maps';
import { Sim } from '../core/sim';
import { Controls } from './Controls';
import { text } from './ui';
import { DEPTH, WorldView } from './WorldView';

export class GameScene extends Phaser.Scene {
  private sim!: Sim;
  private map!: CupcakeHills;
  private world!: WorldView;
  private controls!: Controls;
  private penguin!: PenguinView;
  private shadow!: Phaser.GameObjects.Ellipse;
  private bubble!: Phaser.GameObjects.Arc;
  private meters!: Phaser.GameObjects.Text;
  private spin = 0;

  constructor() {
    super('Game');
  }

  preload(): void {
    PenguinView.preload(this);
  }

  create(): void {
    this.sim = new Sim({ map: MAPS[0] });
    this.map = new CupcakeHills(this, GROUND_Y);
    this.world = new WorldView(this);
    this.shadow = this.add.ellipse(PLAYER_X, GROUND_Y + 8, 88, 13, 0x2c2f63, 0.16).setDepth(DEPTH.shadow);
    this.penguin = new PenguinView(this, PLAYER_X, GROUND_Y + 5).setDepth(DEPTH.player).setPose('run');
    this.bubble = this.add.circle(0, 0, 70, 0xc8f3ff, 0.45).setStrokeStyle(4, 0x6fc8f2).setDepth(DEPTH.player).setVisible(false);
    this.meters = text(this, GAME_WIDTH - 26, 40, '', { size: 32, color: C.white, stroke: 8, align: 'right' }).setDepth(DEPTH.hud);
    this.controls = new Controls(this);
    this.spin = 0;
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta, 100) / 1000;
    this.sim.advance(dt, this.controls.take());
    for (const e of this.sim.events) {
      if (e.type === 'jump' && e.stage > 1) this.spin = 0.45;
      if (e.type === 'hit') this.cameras.main.shake(160, 0.008);
    }
    this.spin = Math.max(0, this.spin - dt);
    this.map.scrollTo(this.sim.x);
    this.world.sync(this.sim);
    this.syncPenguin();
    this.meters.setText(`${this.sim.meters.toLocaleString('en-US')} 公尺`);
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
