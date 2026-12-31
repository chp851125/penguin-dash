import { expect, it } from 'vitest';
import { MAPS } from '../src/core/maps';
import { Sim } from '../src/core/sim';
import { Bot } from './bot';

/** 機器人無傷跑完每張地圖。分成數個測試檔平行執行 */
export function checkRuns(part: number, parts: number): void {
  const mine = MAPS.filter((_, i) => i % parts === part);
  it.each(mine.map((m) => [m.name, m] as const))('%s 可以不受傷跑完 7,000 公尺（後期難度到頂之後）', (_name, map) => {
    const sim = new Sim({ map });
    const bot = new Bot();
    let hits = 0;
    while (sim.x < 70000 && !sim.over) {
      sim.hp = 100;
      sim.advance(1 / 60, bot.next(sim));
      hits += sim.events.filter((e) => e.type === 'hit' || e.type === 'fall').length;
    }
    expect(hits).toBe(0);
  }, 90000);
}
