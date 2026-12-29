import * as Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config';
import { progress } from '../progress';
import { Button, confirm, panel, text, toast } from './ui';

export class SettingsScene extends Phaser.Scene {
  constructor() {
    super('Settings');
  }

  create(): void {
    this.cameras.main.setBackgroundColor('#bfe9fb');
    text(this, GAME_WIDTH / 2, 48, '設定', { size: 36 });
    new Button(this, 74, 48, '返回', () => this.scene.start('Title'), { w: 104, h: 44, size: 19, color: 0x8f95c4 });
    panel(this, GAME_WIDTH / 2, GAME_HEIGHT / 2 + 30, 760, 380);
    this.storageRow(170);
    this.resetRow(250);
  }

  /** 一列設定：左邊名稱與說明，右邊放按鈕 */
  private row(y: number, name: string, note: string): void {
    text(this, 132, y - 12, name, { size: 22, align: 'left' });
    text(this, 132, y + 15, note, { size: 15, align: 'left', color: '#6a6fa8' });
  }

  private storageRow(y: number): void {
    this.row(y, '儲存紀錄', '關閉後，進度只留到這次關掉網頁為止');
    const paint = (): void => {
      button.setLabel(progress.enabled ? '開啟' : '關閉').setColor(progress.enabled ? 0x35cdb0 : 0x8f95c4);
    };
    const button = new Button(this, 758, y, '', () => {
      if (!progress.enabled) {
        progress.setEnabled(true);
        paint();
        toast(this, '已把目前進度存起來');
        return;
      }
      confirm(this, '關閉儲存紀錄？', '這台裝置上的遊戲存檔會被刪除。\n目前進度可以繼續玩，但關掉網頁後就會消失。', '關閉並刪除', () => {
        progress.setEnabled(false);
        paint();
      });
    }, { w: 130, h: 46 });
    paint();
  }

  private resetRow(y: number): void {
    this.row(y, '刪除紀錄', '清除金幣、最高分等所有遊戲進度');
    new Button(this, 758, y, '刪除', () => {
      confirm(this, '刪除所有紀錄？', '金幣、最高分等進度會全部歸零，無法復原。', '全部刪除', () => {
        progress.reset();
        toast(this, '紀錄已刪除');
      });
    }, { w: 130, h: 46 });
  }
}
