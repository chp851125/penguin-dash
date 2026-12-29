import * as Phaser from 'phaser';
import { PenguinView } from '../art/PenguinView';
import { FONT_FAMILY, GAME_HEIGHT, GAME_WIDTH } from '../config';

const GROUND_Y = 440;

export class TitleScene extends Phaser.Scene {
  constructor() {
    super('Title');
  }

  create(): void {
    this.drawBackdrop();

    this.add
      .text(GAME_WIDTH / 2, 118, '企鵝衝衝衝', {
        fontFamily: FONT_FAMILY,
        fontSize: '88px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#34507a',
        strokeThickness: 14,
        padding: { x: 12, y: 12 },
        resolution: 2,
      })
      .setOrigin(0.5);

    new PenguinView(this, GAME_WIDTH / 2, GROUND_Y + 14).setScale(1.3).playIdle();
  }

  private drawBackdrop(): void {
    const g = this.add.graphics();
    g.fillStyle(0xd8f1f9).fillEllipse(210, GROUND_Y + 30, 620, 250, 96);
    g.fillStyle(0xcbebf6).fillEllipse(760, GROUND_Y + 40, 700, 310, 96);
    g.fillStyle(0xffffff).fillRect(0, GROUND_Y, GAME_WIDTH, GAME_HEIGHT - GROUND_Y);
    g.fillStyle(0xe3f3f9).fillEllipse(GAME_WIDTH / 2, GROUND_Y + 14, 190, 24, 64);
  }
}
