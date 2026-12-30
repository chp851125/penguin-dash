import type * as Phaser from 'phaser';
import { closeDialog, confirm, toast } from './ui';

/** 有自己的返回方式的場景（遊戲中先暫停）；其他場景一律回主選單 */
export interface Backable { back(): void; /** 按 ESC 想和上一頁不同時才需要 */ escape?(): void }

/**
 * 瀏覽器的「上一頁」和鍵盤的 ESC 都改成回到遊戲裡的上一個畫面，在主選單才詢問是否離開。
 * 做法是在瀏覽紀錄多放一格，按上一頁只會退掉那一格，再補回來。
 */
export function guardBack(game: Phaser.Game): void {
  let leaving = false;
  const push = (): void => {
    if (!history.state?.guard) history.pushState({ guard: true }, '');
  };
  // 瀏覽器規定要先操作過畫面，多放的那一格才算數
  const touched = (): void => {
    if (!leaving) push();
  };
  for (const type of ['pointerup', 'keydown']) window.addEventListener(type, touched, { passive: true });
  // 直接關掉分頁、重新整理時由瀏覽器跳出確認；瀏覽器規定要先操作過畫面才會問
  window.addEventListener('beforeunload', (e) => {
    if (leaving) return;
    e.preventDefault();
    e.returnValue = true;
  });

  const leave = (scene: Phaser.Scene): void => {
    leaving = true;
    history.go(-2);
    // 前面沒有別的網頁可回時會留在原地
    setTimeout(() => {
      leaving = false;
      push();
      toast(scene, '前面沒有其他網頁，直接關閉分頁就可以離開');
    }, 800);
  };

  window.addEventListener('popstate', () => {
    if (leaving || history.state?.guard) return;
    push();
    stepBack(false);
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !e.repeat) stepBack(true);
  });

  const stepBack = (key: boolean): void => {
    const scene = game.scene.getScenes(true)[0] as (Phaser.Scene & Partial<Backable>) | undefined;
    if (!scene || closeDialog(scene)) return;
    if (key && scene.escape) scene.escape();
    else if (scene.back) scene.back();
    else if (scene.sys.settings.key !== 'Title') scene.scene.start('Title');
    else confirm(scene, '要離開遊戲嗎？', '離開後會回到上一個網頁。', '離開', () => leave(scene));
  };
}
