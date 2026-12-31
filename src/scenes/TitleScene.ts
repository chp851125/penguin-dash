import * as Phaser from 'phaser';
import { sound } from '../audio/sound';
import { ART_SCALE } from '../art/bake';
import { C } from '../art/Pen';
import { PenguinView } from '../art/PenguinView';
import { SKINS } from '../art/skins';
import { FONT_FAMILY, GAME_WIDTH, GROUND_Y } from '../config';
import { claimable } from '../core/achievements';
import { mapById } from '../core/maps';
import { progress } from '../progress';
import { goLandscape } from '../screen';
import { MapView } from './MapView';
import { Button, dialogOpen, recordSwitch, text } from './ui';

export class TitleScene extends Phaser.Scene {
  private map!: MapView;

  constructor() {
    super('Title');
  }

  preload(): void {
    PenguinView.preload(this);
  }

  create(): void {
    sound.music('title');
    this.map = new MapView(this, mapById(progress.data.map).id);
    this.add
      .text(GAME_WIDTH / 2, 118, '企鵝衝衝衝', {
        fontFamily: FONT_FAMILY,
        fontSize: '88px',
        fontStyle: 'bold',
        color: C.white,
        stroke: C.ink,
        strokeThickness: 14,
        padding: { x: 12, y: 12 },
        resolution: ART_SCALE,
      })
      .setOrigin(0.5);
    this.add.ellipse(GAME_WIDTH / 2, GROUND_Y + 12, 170, 20, 0x2c2f63, 0.16);
    new PenguinView(this, GAME_WIDTH / 2, GROUND_Y + 10, SKINS[progress.data.penguin]).setScale(1.7);
    const start = (): void => {
      if (this.sys.game.device.input.touch) void goLandscape();
      this.scene.start('MapSelect');
    };
    new Button(this, GAME_WIDTH / 2, 484, '開始遊戲', start, { w: 220, h: 56, size: 26 });
    new Button(this, GAME_WIDTH / 2 - 230, 484, '收藏與升級', () => this.scene.start('Collection', {}), { w: 170, h: 52, color: 0x35cdb0 });
    new Button(this, GAME_WIDTH / 2 + 230, 484, '扭蛋機', () => this.scene.start('Gacha'), { w: 170, h: 52, color: 0xffa032 });
    new Button(this, GAME_WIDTH - 70, 40, '設定', () => this.scene.start('Settings'), { w: 104, h: 44, size: 19, color: 0x8f95c4 });
    new Button(this, GAME_WIDTH - 194, 40, '成就', () => this.scene.start('Achievement'), { w: 118, h: 44, size: 19, color: 0xa98bff });
    const ready = claimable(progress.data).length;
    if (ready) {
      // 有獎可領時的紅點
      this.add.circle(GAME_WIDTH - 138, 20, 15, 0xff3d5f).setStrokeStyle(4, 0x2c2f63);
      text(this, GAME_WIDTH - 138, 20, String(ready), { size: 16, color: C.white });
    }
    recordSwitch(this, 104, 40);
    this.input.keyboard?.on('keydown-SPACE', () => {
      if (!dialogOpen(this)) start();
    });
  }

  update(time: number): void {
    this.map.scrollTo(time * 0.03);
  }
}
