import { describe, expect, it } from 'vitest';
import { BASE_STATS } from '../src/core/stats';
import { block, emptySim, give, has, run } from './arena';

describe('特殊機制', () => {
  it('衝刺：變快、撞碎障礙、不掉坑，結束後恢復', () => {
    const sim = emptySim();
    const normal = sim.speed;
    give(sim, 'dash');
    expect(sim.speed).toBeGreaterThan(normal * 1.4);
    block(sim, 'tall');
    sim.pits = [{ id: 9997, x: sim.x + 260, w: 300 }];
    const events = run(sim, 2);
    expect(has(events, 'break')).toBe(true);
    expect(has(events, 'hit') || has(events, 'fall')).toBe(false);
    run(sim, 3);
    expect(sim.speed).toBeLessThan(normal * 1.25);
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

  it('掉進斷層就直接結束，接力和復活都不會發動', () => {
    const sim = emptySim({ rescue: 50 }, { ...BASE_STATS });
    sim.pits = [{ id: 9997, x: sim.x + 60, w: 600 }];
    const events = run(sim, 1.5);
    expect(has(events, 'fall') && has(events, 'over')).toBe(true);
    expect(has(events, 'relay') || has(events, 'revive')).toBe(false);
    expect([sim.over, sim.fallen, sim.hp]).toEqual([true, true, 0]);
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

  it('糖霜拉炮：打碎眼前的障礙，遠的不受影響', () => {
    const sim = emptySim();
    sim.obstacles = [300, 600, 1500].map((ahead, id) => ({ id, kind: 'stack', x: sim.x + ahead, stretch: 1, broken: false }));
    give(sim, 'popper');
    expect(sim.obstacles.map((o) => o.broken)).toEqual([true, true, false]);
  });

  it('金粉罐：眼前的點心變成金幣，數量有上限', () => {
    const sim = emptySim();
    for (let i = 0; i < 30; i++) sim.addItem('jelly', sim.x + 200 + i * 20, 400);
    sim.addItem('gold', sim.x + 20, 40);
    run(sim, 0.1);
    expect([...(['coin', 'jelly'] as const).map((kind) => sim.items.filter((i) => i.h === 400 && i.kind === kind).length)]).toEqual([16, 14]);
  });

  it('彩虹糖漿：8 秒內得分加倍，之後恢復', () => {
    const gain = (sim: ReturnType<typeof emptySim>): number => {
      const before = sim.score;
      give(sim, 'bigJelly');
      return sim.score - before;
    };
    const sim = emptySim();
    const normal = gain(sim);
    give(sim, 'double');
    expect(gain(sim)).toBeCloseTo(normal * 2, 0);
    sim.hp = 1000;
    run(sim, 8.2);
    expect(gain(sim)).toBeCloseTo(normal, 0);
  });
});
