import type * as Phaser from 'phaser';
import type { Sim } from '../src/core/sim';
import { Bot } from './bot';

/** 只在開發時用：從瀏覽器主控台快轉遊戲，由機器人操作 */
export function driver(game: Phaser.Game): { go: (scene: string, data?: object) => void; frames: (n: number, bot?: boolean) => unknown } {
  let now = performance.now();
  const bot = new Bot();
  game.loop.sleep();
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
  return {
    go: (key, data) => {
      game.scene.getScenes(true).forEach((s) => game.scene.stop(s.scene.key));
      game.scene.start(key, data);
      frames(8);
    },
    frames,
  };
}
