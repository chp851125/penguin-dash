import type * as Phaser from 'phaser';
import type { Sim } from '../src/core/sim';
import { Bot } from './bot';

/** 只在開發時用：從瀏覽器主控台快轉遊戲，由機器人操作 */
export function driver(game: Phaser.Game): { go: (scene: string, data?: object) => void; frames: (n: number, bot?: boolean) => unknown; showcase: (map: string) => void } {
  let now = performance.now();
  const bot = new Bot();
  game.loop.sleep();
  // 補間動畫看的是系統時鐘，一起快轉
  const base = Date.now() - now;
  Date.now = () => Math.round(base + now);
  const frames = (n: number, useBot = false): unknown => {
    let sim: Sim | undefined;
    for (let i = 0; i < n; i++) {
      const scene = game.scene.getScene('Game') as unknown as { sim?: Sim; controls: { take: () => unknown } };
      sim = scene.sim;
      if (useBot && sim) {
        const input = { ...bot.next(sim), held: false };
        scene.controls.take = () => input;
      }
      now += 1000 / 60;
      game.step(now, 1000 / 60);
    }
    return sim && { time: sim.time, hp: sim.hp, score: sim.total, coins: sim.coins };
  };
  const go = (key: string, data?: object): void => {
    game.scene.getScenes(true).forEach((s) => game.scene.stop(s.scene.key));
    game.scene.start(key, data);
    frames(8);
  };
  /** 把某張地圖的所有障礙排成一列，檢查美術 */
  const showcase = (map: string): void => {
    (window as unknown as { progress: { data: { map: string } } }).progress.data.map = map;
    go('Game');
    const { sim } = game.scene.getScene('Game') as unknown as { sim: Sim };
    Object.assign(sim, { items: [], cursor: 1e9, invincible: 0.01, grace: 9 });
    const kinds = ['low', 'low', 'tall', 'hang', 'hang', 'bob', 'drop'] as const;
    sim.obstacles = kinds.map((kind, i) => ({ id: 1001 + i, kind, x: sim.x + [95, 185, 270, 380, 500, 600, 690][i], stretch: kind === 'drop' ? 9 : 1, broken: false }));
    sim.platforms = [{ id: 2001, x: sim.x + 20, h: 210, w: 150 }];
    sim.pits = [{ id: 2002, x: sim.x + 540, w: 90 }];
    frames(1);
  };
  return { go, frames, showcase };
}
