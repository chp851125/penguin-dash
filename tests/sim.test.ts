import { describe, expect, it } from 'vitest';
import { MAPS } from '../src/core/maps';
import { Sim } from '../src/core/sim';

const run = (sim: Sim, seconds: number, input = { jump: false, slide: false }): void => {
  for (let t = 0; t < seconds; t += 1 / 60) sim.advance(1 / 60, input);
};

describe('跑酷核心', () => {
  it('會自動前進並逐漸加速', () => {
    const sim = new Sim({ map: MAPS[0], seed: 1 });
    run(sim, 1);
    const early = sim.speed;
    run(sim, 30);
    expect(sim.x).toBeGreaterThan(10000);
    expect(sim.speed).toBeGreaterThan(early);
  });

  it('可以二段跳，但不能三段跳', () => {
    const sim = new Sim({ map: MAPS[0], seed: 1 });
    const stages: number[] = [];
    for (let i = 0; i < 4; i++) {
      sim.advance(1 / 60, { jump: true, slide: false });
      stages.push(...sim.events.flatMap((e) => (e.type === 'jump' ? [e.stage] : [])));
      run(sim, 0.15);
    }
    expect(stages).toEqual([1, 2]);
  });

  it('撞到障礙會受傷，並有無敵時間', () => {
    const sim = new Sim({ map: MAPS[0], seed: 3 });
    let hits = 0;
    let last = -9;
    for (let t = 0; t < 40; t += 1 / 60) {
      sim.advance(1 / 60, { jump: false, slide: false });
      if (sim.events.some((e) => e.type === 'hit')) {
        expect(sim.time - last).toBeGreaterThan(1.5);
        last = sim.time;
        hits++;
      }
    }
    expect(hits).toBeGreaterThan(3);
  });

  it('高更新率螢幕也不會漏掉跳躍', () => {
    const sim = new Sim({ map: MAPS[0], seed: 1 });
    sim.advance(1 / 500, { jump: true, slide: false });
    for (let i = 0; i < 20; i++) sim.advance(1 / 500, { jump: false, slide: false });
    expect(sim.body.h).toBeGreaterThan(0);
  });
});
