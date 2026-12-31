import * as Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, GROUND_Y } from './config';
import { Quality } from './core/quality';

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

/** 太扁或太高的視窗不再加寬加高 */
const MAX_VIEW = { w: 1920, h: 960 };

/**
 * 目前看得到的範圍（場景座標）。960x540 是一定看得到的部分，
 * 視窗比 16:9 寬時往左右多看一點，比 16:9 高時往下多看一點，畫面就能鋪滿。
 */
export const view = { left: 0, right: GAME_WIDTH, top: 0, width: GAME_WIDTH, height: GAME_HEIGHT, inset: 0 };

/** 跑步時鏡頭拉遠到這個倍率：看得到更前面，也放得下高處的平台。介面不縮小 */
const STAGE_ZOOM = 0.85;
/** 鏡頭最多往上移多少，再多就看不到地面 */
const MAX_LIFT = 110;
/** 企鵝頭頂和畫面上緣至少留這麼多，才不會被資訊列蓋住 */
const HEAD_ROOM = 150;

/** 跑步場景看得到的範圍（場景座標），會跟著企鵝上下移動 */
export const stage = { left: 0, right: GAME_WIDTH, top: 0, width: GAME_WIDTH, height: GAME_HEIGHT };
/** 鏡頭目前往上移多少，以及移動速度 */
const lift = { now: 0, speed: 0 };

export function resetStage(): void {
  Object.assign(lift, { now: 0, speed: 0 });
}

/** head：企鵝頭頂接下來最高會到離地多高。鏡頭慢慢加速、慢慢停下，畫面不會一跳就跟著晃 */
export function followHead(head: number, dt: number): void {
  const room = GROUND_Y - restTop();
  const target = Math.min(MAX_LIFT, Math.max(0, head + HEAD_ROOM - room));
  const [rate, step] = [7, Math.min(dt, 0.05)];
  lift.speed += (rate * rate * (target - lift.now) - 2 * rate * lift.speed) * step;
  lift.now += lift.speed * step;
}

/** 地面離畫面下緣和原本一樣；視窗比較高時，多出來的一半給天空 */
const restTop = (): number => GAME_HEIGHT - GAME_HEIGHT / STAGE_ZOOM - (view.height - GAME_HEIGHT) / STAGE_ZOOM / 2;

/** 兩個鏡頭：world 拍跑步的畫面，ui 拍資訊列和視窗 */
export function aimStage(game: Phaser.Game, world: Phaser.Cameras.Scene2D.Camera, ui: Phaser.Cameras.Scene2D.Camera): void {
  const { width, height } = game.scale.gameSize;
  const k = width / view.width;
  stage.left = view.left;
  stage.width = view.width / STAGE_ZOOM;
  stage.right = stage.left + stage.width;
  stage.height = view.height / STAGE_ZOOM;
  stage.top = restTop() - lift.now;
  world.setOrigin(0, 0).setZoom(k * STAGE_ZOOM).setScroll(stage.left, stage.top);
  ui.setSize(width, height).setOrigin(0, 0).setZoom(k).setScroll(view.left, 0);
}
/** 場景座標的 y 在畫面上（介面座標）的位置 */
export const onScreen = (y: number): number => (y - stage.top) * STAGE_ZOOM;

const quality = new Quality();

/** 遊戲中每幀回報實際花的毫秒數，太慢就自動降低畫布解析度（整個網頁共用，重新整理後重來） */
export function pace(ms: number): void {
  if (quality.feed(ms)) window.dispatchEvent(new Event('resize'));
}

/** 依視窗大小更新 view，回傳畫布像素大小 */
export function measure(): { width: number; height: number } {
  const [w, h] = [Math.max(1, window.innerWidth), Math.max(1, window.innerHeight)];
  const k = Math.min(w / GAME_WIDTH, h / GAME_HEIGHT);
  view.width = Math.min(MAX_VIEW.w, Math.max(GAME_WIDTH, w / k));
  view.height = Math.min(MAX_VIEW.h, Math.max(GAME_HEIGHT, h / k));
  view.left = (GAME_WIDTH - view.width) / 2;
  view.right = view.left + view.width;
  // 手機瀏海：資訊列往內縮
  const css = getComputedStyle(document.documentElement);
  view.inset = Math.max(0, ...['--safe-left', '--safe-right'].map((name) => parseFloat(css.getPropertyValue(name)) || 0)) / k;
  // 畫布像素與螢幕像素一對一，跑不動時再打折
  const scale = clamp(clamp(k * window.devicePixelRatio) * quality.scale);
  return { width: Math.round(view.width * scale), height: Math.round(view.height * scale) };
}

/** 有地面的場景貼齊上緣，多出來的高度是地底；選單則上下置中 */
const GROUNDED = ['Title', 'Game', 'ArtPreview'];
export const sceneTop = (scene: Phaser.Scene): number => (GROUNDED.includes(scene.sys.settings.key) ? 0 : (GAME_HEIGHT - view.height) / 2);

/**
 * 場景仍用 960x540 的座標，由鏡頭放大到實際解析度並對準 view。
 * 視窗大小改變時一起調整。
 */
export function sharpen(game: Phaser.Game): void {
  const aim = (scene: Phaser.Scene): void => {
    scene.cameras?.main?.setOrigin(0, 0).setZoom(game.scale.gameSize.width / view.width).setScroll(view.left, sceneTop(scene));
  };
  const resize = (): void => {
    const { width, height } = measure();
    if (width !== game.scale.gameSize.width || height !== game.scale.gameSize.height) game.scale.setGameSize(width, height);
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
