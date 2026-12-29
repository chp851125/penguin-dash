import * as Phaser from 'phaser';
import { CupcakeHills } from '../art/maps/CupcakeHills';
import { C } from '../art/Pen';
import { PenguinView } from '../art/PenguinView';
import { FONT_FAMILY, GAME_WIDTH } from '../config';

const GROUND_Y = 430;

export class TitleScene extends Phaser.Scene {
  private map!: CupcakeHills;

  constructor() {
    super('Title');
  }

  preload(): void {
    PenguinView.preload(this);
  }

  create(): void {
    this.map = new CupcakeHills(this, GROUND_Y);
    this.add
      .text(GAME_WIDTH / 2, 118, '企鵝衝衝衝', {
        fontFamily: FONT_FAMILY,
        fontSize: '88px',
        fontStyle: 'bold',
        color: C.white,
        stroke: C.ink,
        strokeThickness: 14,
        padding: { x: 12, y: 12 },
        resolution: 2,
      })
      .setOrigin(0.5);
    this.add.ellipse(GAME_WIDTH / 2, GROUND_Y + 12, 170, 20, 0x2c2f63, 0.16);
    new PenguinView(this, GAME_WIDTH / 2, GROUND_Y + 10).setScale(1.7);
  }

  update(time: number): void {
    this.map.scrollTo(time * 0.03);
  }
}
