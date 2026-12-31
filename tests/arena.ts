import type { ItemKind } from '../src/core/items';
import { MAPS } from '../src/core/maps';
import type { ObstacleKind } from '../src/core/obstacles';
import { Sim, type Input, type SimEvent } from '../src/core/sim';
import { BASE_STATS, type Stats } from '../src/core/stats';

/** 沒有任何障礙的空場地，方便單獨驗證一種機制 */
export function emptySim(stats: Partial<Stats> = {}, relay: Stats | null = null): Sim {
  const sim = new Sim({ map: { ...MAPS[0], weights: {}, flow: 'r', trial: undefined }, seed: 1, stats: { ...BASE_STATS, ...stats }, relay });
  sim.items = [];
  return sim;
}
export const run = (sim: Sim, seconds: number, input: Partial<Input> = {}): SimEvent[] => {
  const events: SimEvent[] = [];
  for (let t = 0; t < seconds; t += 1 / 60) {
    sim.advance(1 / 60, { jump: false, slide: false, ...input });
    events.push(...sim.events);
  }
  return events;
};
export const give = (sim: Sim, kind: ItemKind): void => {
  sim.items = [{ id: 9999, kind, x: sim.x + 40, h: 40 }];
  run(sim, 0.2);
};
export const block = (sim: Sim, kind: ObstacleKind, ahead = 200): void => {
  sim.obstacles = [{ id: 9998, kind, x: sim.x + ahead, stretch: 1, broken: false }];
};
export const has = (events: SimEvent[], type: SimEvent['type']): boolean => events.some((e) => e.type === type);
