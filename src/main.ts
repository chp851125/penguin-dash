import * as Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from './config';
import { ArtPreviewScene } from './scenes/ArtPreviewScene';
import { CollectionScene } from './scenes/CollectionScene';
import { GachaScene } from './scenes/GachaScene';
import { GameScene } from './scenes/GameScene';
import { progress } from './progress';
import { renderScale, sharpen } from './screen';
import { MapSelectScene } from './scenes/MapSelectScene';
import { SettingsScene } from './scenes/SettingsScene';
import { TitleScene } from './scenes/TitleScene';

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#6fd0fa',
  // 聲音由 src/audio 自己合成，不用引擎內建的
  audio: { noAudio: true },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    // 畫布用螢幕的實際像素，場景座標仍是 960x540（見 screen.ts）
    width: Math.round(GAME_WIDTH * renderScale()),
    height: Math.round(GAME_HEIGHT * renderScale()),
  },
  scene: new URLSearchParams(location.search).has('art') ? [ArtPreviewScene] : [TitleScene, MapSelectScene, CollectionScene, GachaScene, GameScene, SettingsScene],
});

sharpen(game);

// 開發時方便從主控台檢查狀態
if (import.meta.env.DEV) Object.assign(window, { game, progress });
