import * as Phaser from 'phaser';
import { sound } from '../audio/sound';
import { GAME_HEIGHT, GAME_WIDTH } from '../config';
import { progress } from '../progress';
import { Button, confirm, panel, soundButton, text, toast } from './ui';

export class SettingsScene extends Phaser.Scene {
  constructor() {
    super('Settings');
  }

  create(): void {
    sound.music('title');
    this.cameras.main.setBackgroundColor('#bfe9fb');
    text(this, GAME_WIDTH / 2, 48, '設定', { size: 36 });
    new Button(this, 74, 48, '返回', () => this.scene.start('Title'), { w: 104, h: 44, size: 19, color: 0x8f95c4 });
    panel(this, GAME_WIDTH / 2, GAME_HEIGHT / 2 + 30, 760, 380);
    this.row(162, '聲音', '背景音樂和音效可以分開關閉');
    soundButton(this, 616, 162, 'music');
    soundButton(this, 758, 162, 'sfx');
    this.storageRow(248);
    this.backupRow(334);
    this.resetRow(420);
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
    this.row(y, '刪除紀錄', '清除金幣、角色、最高分等所有遊戲進度');
    new Button(this, 758, y, '刪除', () => {
      confirm(this, '刪除所有紀錄？', '金幣、角色、最高分等進度會全部歸零，無法復原。', '全部刪除', () => {
        progress.reset();
        toast(this, '紀錄已刪除');
      });
    }, { w: 130, h: 46 });
  }

  private backupRow(y: number): void {
    this.row(y, '備份存檔', '匯出成檔案，可以在別台裝置匯入');
    new Button(this, 616, y, '匯出', () => {
      const url = URL.createObjectURL(new Blob([progress.export()], { type: 'application/json' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'penguin-dash-save.json';
      link.click();
      URL.revokeObjectURL(url);
      toast(this, '存檔已匯出');
    }, { w: 130, h: 46, color: 0x35cdb0 });
    new Button(this, 758, y, '匯入', () => this.pickFile(), { w: 130, h: 46, color: 0x6fc8f2 });
  }

  private pickFile(): void {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      const content = await file.text();
      confirm(this, '匯入這份存檔？', '目前的進度會被存檔內容取代。', '匯入', () => {
        try {
          progress.import(content);
          toast(this, '匯入完成');
        } catch (e) {
          toast(this, `匯入失敗：${e instanceof Error ? e.message : '格式不正確'}，原本的進度沒有變動`);
        }
      });
    };
    input.click();
  }
}
