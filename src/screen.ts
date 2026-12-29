import * as Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from './config';

/** 畫布解析度上限（相對 960x540），避免 4K 螢幕太吃力 */
const MAX_SCALE = 3;

const clamp = (v: number): number => Math.min(MAX_SCALE, Math.max(1, v));

/** 這台裝置全螢幕時的倍率，決定貼圖與文字要烘焙得多細 */
const deviceScale = (): number => {
  const { width, height } = window.screen;
  return clamp((Math.min(Math.max(width, height) / GAME_WIDTH, Math.min(width, height) / GAME_HEIGHT)) * window.devicePixelRatio);
};
/** 至少 2 倍，縮小顯示仍平滑 */
export const DETAIL = Math.max(2, Math.ceil(deviceScale() * 2) / 2);

/** 目前畫布要用的倍率：讓畫布像素與螢幕像素一對一 */
export const renderScale = (): number =>
  clamp(Math.min(window.innerWidth / GAME_WIDTH, window.innerHeight / GAME_HEIGHT) * window.devicePixelRatio);

/**
 * 場景仍用 960x540 的座標，由鏡頭放大到實際解析度。
 * 視窗大小改變時一起調整。
 */
export function sharpen(game: Phaser.Game): void {
  const aim = (scene: Phaser.Scene): void => {
    scene.cameras?.main?.setOrigin(0, 0).setZoom(game.scale.gameSize.width / GAME_WIDTH);
  };
  const resize = (): void => {
    const k = renderScale();
    const [w, h] = [Math.round(GAME_WIDTH * k), Math.round(GAME_HEIGHT * k)];
    if (w !== game.scale.gameSize.width || h !== game.scale.gameSize.height) game.scale.setGameSize(w, h);
    game.scene.scenes.forEach(aim);
  };
  game.events.once(Phaser.Core.Events.READY, () => {
    game.scene.scenes.forEach((scene) => {
      aim(scene);
      scene.sys.events.on(Phaser.Scenes.Events.START, () => aim(scene));
    });
    window.addEventListener('resize', resize);
    resize();
  });
}

/** 手機開始遊戲時進全螢幕並鎖定橫向；不支援的瀏覽器（例如 iPhone）就維持原樣 */
export async function goLandscape(): Promise<void> {
  if (!window.matchMedia('(pointer: coarse)').matches || document.fullscreenElement) return;
  try {
    await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
    await (screen.orientation as ScreenOrientation & { lock(o: string): Promise<void> }).lock('landscape');
  } catch {
    // 不支援就照常遊玩
  }
}
