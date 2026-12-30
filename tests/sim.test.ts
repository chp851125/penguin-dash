import { describe, expect, it } from 'vitest';
import { MAPS } from '../src/core/maps';
import { Sim } from '../src/core/sim';
import { Bot } from './bot';

/** floating：不掉進斷層（掉進去會直接結束） */
const run = (sim: Sim, seconds: number, immortal = false, floating = immortal): void => {
  for (let t = 0; t < seconds; t += 1 / 60) {
    if (immortal) sim.hp = 100;
    if (floating) sim.pits = [];
    sim.advance(1 / 60, { jump: false, slide: false });
  }
};

describe('跑酷核心', () => {
  it('會自動前進並逐漸加速', () => {
    const sim = new Sim({ map: MAPS[0], seed: 1 });
    run(sim, 1);
    const early = sim.speed;
    run(sim, 30, true);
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

  it('按住蹲下時也能跳，跳躍高度和平常一樣', () => {
    const peak = (slide: boolean): number => {
      const sim = new Sim({ map: MAPS[0], seed: 1 });
      sim.advance(1 / 60, { jump: false, slide });
      expect(sim.body.sliding).toBe(slide);
      let top = 0;
      for (let i = 0; i < 60; i++) {
        sim.advance(1 / 60, { jump: i === 0, slide });
        if (!sim.body.grounded) expect(sim.body.sliding).toBe(false);
        top = Math.max(top, sim.body.h);
      }
      // 落地後還按著才蹲
      expect(sim.body.sliding).toBe(slide);
      return top;
    };
    expect(peak(true)).toBe(peak(false));
    expect(peak(true)).toBeGreaterThan(140);
  });

  it('撞到障礙會受傷，並有無敵時間', () => {
    const sim = new Sim({ map: MAPS[0], seed: 3 });
    let hits = 0;
    let last = -9;
    for (let t = 0; t < 40; t += 1 / 60) {
      sim.hp = 100;
      sim.pits = [];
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

  it('體力會遞減到歸零並結束', () => {
    const sim = new Sim({ map: MAPS[0], seed: 1 });
    run(sim, 90, false, true);
    expect(sim.over).toBe(true);
    expect(sim.hp).toBe(0);
    expect(sim.time).toBeLessThan(50);
    expect(sim.total).toBeGreaterThan(sim.meters);
  });

  it('不受傷並吃道具，可以撐得比較久', () => {
    const sim = new Sim({ map: MAPS[0], seed: 5 });
    const bot = new Bot();
    let sodas = 0;
    while (!sim.over) {
      sim.advance(1 / 60, bot.next(sim));
      sodas += sim.events.filter((e) => e.type === 'pickup' && e.kind === 'soda').length;
    }
    expect(sodas).toBeGreaterThan(1);
    expect(sim.coins).toBeGreaterThan(20);
    expect(sim.time).toBeGreaterThan(55);
    expect(sim.time).toBeLessThan(150);
  }, 20000);
});
