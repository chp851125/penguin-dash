import { describe, expect, it } from 'vitest';
import { MAPS } from '../src/core/maps';
import { Sim } from '../src/core/sim';
import { Bot } from './bot';

describe('地圖', () => {
  it.each(MAPS.map((m) => [m.name, m] as const))('%s 可以不受傷跑完 75 秒', (_name, map) => {
    const sim = new Sim({ map, seed: 7 });
    const bot = new Bot();
    let hits = 0;
    while (sim.time < 75) {
      sim.hp = 100;
      sim.advance(1 / 60, bot.next(sim));
      hits += sim.events.filter((e) => e.type === 'hit' || e.type === 'fall').length;
    }
    expect(hits).toBe(0);
  }, 30000);
});
