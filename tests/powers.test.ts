import { describe, expect, it } from 'vitest';
import type { ItemKind } from '../src/core/items';
import { MAPS } from '../src/core/maps';
import type { ObstacleKind } from '../src/core/obstacles';
import { Sim, type Input, type SimEvent } from '../src/core/sim';
import { BASE_STATS, type Stats } from '../src/core/stats';

/** 沒有任何障礙的空場地，方便單獨驗證一種機制 */
export function emptySim(stats: Partial<Stats> = {}, relay: Stats | null = null): Sim {
  const sim = new Sim({ map: { ...MAPS[0], weights: {} }, seed: 1, stats: { ...BASE_STATS, ...stats }, relay });
  sim.items = [];
  return sim;
}
const run = (sim: Sim, seconds: number, input: Partial<Input> = {}): SimEvent[] => {
  const events: SimEvent[] = [];
  for (let t = 0; t < seconds; t += 1 / 60) {
    sim.advance(1 / 60, { jump: false, slide: false, ...input });
    events.push(...sim.events);
  }
  return events;
};
const give = (sim: Sim, kind: ItemKind): void => {
  sim.items = [{ id: 9999, kind, x: sim.x + 40, h: 40 }];
  run(sim, 0.2);
};
const block = (sim: Sim, kind: ObstacleKind, ahead = 200): void => {
  sim.obstacles = [{ id: 9998, kind, x: sim.x + ahead, stretch: 1, broken: false }];
};
const has = (events: SimEvent[], type: SimEvent['type']): boolean => events.some((e) => e.type === type);

describe('特殊機制', () => {
  it('衝刺：變快、撞碎障礙、不掉坑，結束後恢復', () => {
    const sim = emptySim();
    const normal = sim.speed;
    give(sim, 'dash');
    expect(sim.speed).toBeGreaterThan(normal * 1.6);
    block(sim, 'tall');
    sim.pits = [{ id: 9997, x: sim.x + 260, w: 300 }];
    const events = run(sim, 2);
    expect(has(events, 'break')).toBe(true);
    expect(has(events, 'hit') || has(events, 'fall')).toBe(false);
    run(sim, 3);
    expect(sim.speed).toBeLessThan(normal * 1.1);
  });

  it('變大：撞碎障礙並得分', () => {
    const sim = emptySim();
    give(sim, 'giant');
    expect(sim.size).toBe(2);
    const before = sim.score;
    block(sim, 'hang');
    expect(has(run(sim, 1), 'break')).toBe(true);
    expect(sim.score - before).toBeGreaterThanOrEqual(200);
  });

  it('保護在坑上結束也不會掉下去', () => {
    const sim = emptySim();
    give(sim, 'giant');
    run(sim, 4.3);
    sim.pits = [{ id: 9997, x: sim.x + 20, w: 900 }];
    expect(has(run(sim, 2.2), 'fall')).toBe(false);
  });

  it('磁鐵：吸到原本碰不到的軟糖', () => {
    for (const on of [false, true]) {
      const sim = emptySim();
      if (on) give(sim, 'magnet');
      const before = sim.score;
      sim.items = [{ id: 9996, kind: 'jelly', x: sim.x + 200, h: 230 }];
      run(sim, 1);
      expect(sim.score > before).toBe(on);
    }
  });

  it('泡泡護盾：擋下一次撞擊，第二次才扣體力', () => {
    const sim = emptySim();
    give(sim, 'shield');
    block(sim, 'low');
    const first = run(sim, 1);
    expect(has(first, 'block') && !has(first, 'hit')).toBe(true);
    run(sim, 1.5);
    block(sim, 'low');
    expect(has(run(sim, 1), 'hit')).toBe(true);
  });

  it('獎勵時間：五顆星觸發、體力不減、可以上下飛、結束後安全落地', () => {
    const sim = emptySim();
    for (let i = 0; i < 5; i++) give(sim, 'star');
    expect(sim.bonus).toBeGreaterThan(0);
    const hp = sim.hp;
    run(sim, 1.5, { held: true });
    const high = sim.body.h;
    run(sim, 1);
    expect(high).toBeGreaterThan(200);
    expect(sim.body.h).toBeLessThan(high - 100);
    expect(sim.hp).toBe(hp);
    const events = run(sim, 8);
    expect(has(events, 'bonusEnd') && has(events, 'land')).toBe(true);
    expect(has(events, 'hit') || has(events, 'fall')).toBe(false);
  });

  it('接力：體力歸零時換手一次，再歸零才結束', () => {
    const sim = emptySim({}, { ...BASE_STATS, hpMax: 120 });
    sim.hp = 0.01;
    expect(has(run(sim, 0.1), 'relay')).toBe(true);
    expect(sim.hp).toBeGreaterThan(70);
    expect(sim.stats.hpMax).toBe(120);
    sim.hp = 0.01;
    expect(has(run(sim, 0.1), 'over')).toBe(true);
  });
});
