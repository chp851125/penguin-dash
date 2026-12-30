import * as Phaser from 'phaser';
import { AchievementScene } from './scenes/AchievementScene';
import { ArtPreviewScene } from './scenes/ArtPreviewScene';
import { guardBack } from './scenes/back';
import { CollectionScene } from './scenes/CollectionScene';
import { GachaScene } from './scenes/GachaScene';
import { GameScene } from './scenes/GameScene';
import { progress } from './progress';
import { measure, sharpen } from './screen';
import { MapSelectScene } from './scenes/MapSelectScene';
import { SettingsScene } from './scenes/SettingsScene';
import { TitleScene } from './scenes/TitleScene';

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#6fd0fa',
  // 聲音由 src/audio 自己合成，不用引擎內建的
  audio: { noAudio: true },
  render: { powerPreference: 'high-performance' },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    // 畫布鋪滿視窗並用螢幕的實際像素，場景座標仍以 960x540 為準（見 screen.ts）
    ...measure(),
  },
  scene: new URLSearchParams(location.search).has('art') ? [ArtPreviewScene] : [TitleScene, MapSelectScene, CollectionScene, GachaScene, GameScene, SettingsScene, AchievementScene],
});

sharpen(game);
guardBack(game);

// 開發時方便從主控台檢查狀態
if (import.meta.env.DEV) Object.assign(window, { game, progress });
