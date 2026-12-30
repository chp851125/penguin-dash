import { describe, expect, it } from 'vitest';
import { MAPS } from '../src/core/maps';
import { medalCount, medalLevel } from '../src/core/medals';
import { PATTERNS } from '../src/core/patterns';
import { newSave } from '../src/core/save';
import { RICH_MAX, coinRateAt, Sim } from '../src/core/sim';
import { block, emptySim, give, has, run } from './arena';

describe('地圖', () => {
  it('共 30 張，名稱、片段偏好、難的路段都不同', () => {
    expect(MAPS).toHaveLength(30);
    for (const key of [(m: typeof MAPS[number]) => m.name, (m: typeof MAPS[number]) => JSON.stringify(m.weights), (m: typeof MAPS[number]) => m.note]) {
      expect(new Set(MAPS.map(key)).size).toBe(30);
    }
    expect(new Set(MAPS.map(({ trial: t }) => JSON.stringify([t!.tags, t!.first, t!.every, t!.seconds]))).size).toBe(30);
  });

  it('越後面的地圖解鎖條件不會變低，每個難路段都有夠多片段可以輪替', () => {
    MAPS.forEach((m, i) => {
      if (i) expect(m.price, m.name).toBeGreaterThan(MAPS[i - 1].price);
      expect(PATTERNS.filter((p) => m.trial!.tags.includes(p.tag) && p.level > 1 && p.level <= 3).length, m.name).toBeGreaterThan(1);
    });
  });

  it('難的路段每次至少跑 10 秒，中間有平常的路段，沒有提示也沒有獎勵', () => {
    for (const map of MAPS) {
      const sim = new Sim({ map });
      const spans: number[] = [];
      const gaps: number[] = [];
      let since = 0;
      let first = 0;
      while (sim.x < 45000) {
        // 不受傷、不掉坑，也不靠道具加速
        Object.assign(sim, { hp: 100, stars: 0, grace: 1, dash: 0, items: [] });
        const [before, score, coins] = [sim.trial, sim.score, sim.coins];
        sim.advance(1 / 60, { jump: false, slide: false });
        if (before === sim.trial) continue;
        expect([sim.score, sim.coins]).toEqual([score, coins]);
        if (sim.trial) first ||= sim.meters;
        if (since || before) (before ? spans : gaps).push(sim.time - since);
        since = sim.time;
      }
      expect(first, map.name).toBeGreaterThanOrEqual(map.trial!.first);
      expect(first, map.name).toBeLessThan(map.trial!.first + 250);
      expect(spans.length, map.name).toBeGreaterThan(1);
      expect(Math.min(...spans), map.name).toBeGreaterThanOrEqual(10);
      expect(Math.max(...spans), map.name).toBeLessThan(22);
      expect(Math.min(...gaps), map.name).toBeGreaterThan(8);
    }
  });

  it('跑越遠金幣越值錢，有上限', () => {
    expect([coinRateAt(0), coinRateAt(3000), coinRateAt(1e9)]).toEqual([1, 1.1, RICH_MAX]);
    const sim = emptySim();
    give(sim, 'coin');
    expect(sim.coins).toBe(1);
    while (sim.x < 6000) run(sim, 0.1);
    sim.hp = 1000;
    sim.coins = 0;
    give(sim, 'bigCoin');
    expect(sim.coins).toBeCloseTo(12);
  });

  it('獎牌依最高分給', () => {
    expect([9999, 10000, 25000, 99999].map(medalLevel)).toEqual([0, 1, 2, 3]);
    const save = newSave();
    Object.assign(save.best, { cupcake: 26000, matcha: 11000 });
    expect([1, 2, 3].map((l) => medalCount(save, l))).toEqual([2, 1, 0]);
  });
});

describe('新的障礙', () => {
  it('雙層障礙：跳一次一定撞到，二段跳才過得去', () => {
    // 單跳換各種起跳時機都過不了
    for (let ahead = 20; ahead < 360; ahead += 5) {
      const sim = emptySim();
      block(sim, 'stack', ahead);
      expect(has([...run(sim, 1 / 60, { jump: true }), ...run(sim, 1.5)], 'hit'), String(ahead)).toBe(true);
    }
    const sim = emptySim();
    block(sim, 'stack', 200);
    expect(has([...run(sim, 1 / 60, { jump: true }), ...run(sim, 0.2), ...run(sim, 1 / 60, { jump: true }), ...run(sim, 1.2)], 'hit')).toBe(false);
  });

  it('每張地圖 500 公尺內都會遇到雙層障礙', () => {
    for (const map of MAPS) {
      const sim = new Sim({ map });
      let found = false;
      while (!found && sim.x < 5000) {
        Object.assign(sim, { hp: 100, stars: 0, grace: 1 });
        sim.advance(1 / 60, { jump: false, slide: false });
        found = sim.obstacles.some((o) => o.kind === 'stack');
      }
      expect(found, map.name).toBe(true);
    }
  });

  it('尖刺：小跳沒事，二段跳會撞到', () => {
    for (const twice of [false, true]) {
      const sim = emptySim();
      block(sim, 'ceil', 150);
      const events = [...run(sim, 1 / 60, { jump: true }), ...run(sim, 0.25), ...run(sim, 1 / 60, { jump: twice }), ...run(sim, 0.6)];
      expect(has(events, 'hit'), String(twice)).toBe(twice);
    }
  });

  it('貼地飛來的要跳，頭部高度的要蹲，墊高的碰不到', () => {
    const hit = (kind: 'dart' | 'arrow', input: object, up = 0): boolean => {
      const sim = emptySim();
      block(sim, kind, 300);
      sim.obstacles[0].up = up;
      return has(run(sim, 1.5, input), 'hit');
    };
    expect([hit('dart', {}), hit('dart', { slide: true }), hit('arrow', {}), hit('arrow', { slide: true }), hit('arrow', {}, 190)]).toEqual([true, true, true, false, false]);
  });
});
