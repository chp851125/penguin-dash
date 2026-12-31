import { describe, expect, it } from 'vitest';
import { MAPS, zoneAt } from '../src/core/maps';
import { medalCount, medalLevel } from '../src/core/medals';
import { PATTERNS } from '../src/core/patterns';
import { newSave } from '../src/core/save';
import { RICH_MAX, coinRateAt, Sim } from '../src/core/sim';
import { block, emptySim, give, has, run } from './arena';
import { skipRoutes } from './layout';

describe('地圖', () => {
  it('共 30 張，名稱、片段偏好、難的路段都不同', () => {
    expect(MAPS).toHaveLength(30);
    for (const key of [(m: typeof MAPS[number]) => m.name, (m: typeof MAPS[number]) => JSON.stringify(m.weights), (m: typeof MAPS[number]) => m.note]) {
      expect(new Set(MAPS.map(key)).size).toBe(30);
    }
    expect(new Set(MAPS.map(({ trial: t }) => JSON.stringify([t!.tags, t!.first, t!.every, t!.seconds]))).size).toBe(30);
  });

  it('一趟會換好幾個場景，相鄰兩關的場景和地形都不同；越後面起跑越快', () => {
    expect(new Set(MAPS.map((m) => JSON.stringify([m.styles, m.via]))).size).toBe(30);
    MAPS.forEach((m, i) => {
      const zones = Array.from({ length: 14 }, (_, n) => zoneAt(m, n));
      expect(zones[0].scene).toBe(m.id);
      expect(new Set(zones.slice(0, 6).map((z) => z.scene)).size, m.name).toBe(5);
      zones.slice(1).forEach((z, n) => expect(z.scene !== zones[n].scene && z.style !== zones[n].style, `${m.name} ${n + 1}`).toBe(true));
      const sim = new Sim({ map: m });
      if (i) expect(sim.speed, m.name).toBeGreaterThan(new Sim({ map: MAPS[i - 1] }).speed);
    });
  });

  it('道具牆：沒吃到道具一定會撞到，吃到就能撞碎', () => {
    for (const ready of [false, true]) {
      for (const jumpAt of ready ? [0] : Array.from({ length: 30 }, (_, i) => i * 0.03)) {
        const sim = emptySim();
        sim.obstacles = (['stack', 'ceil'] as const).map((kind, id) => ({ id, kind, x: sim.x + 420, stretch: 1, broken: false, wall: true }));
        if (ready) sim.giant = 5;
        const events = [...run(sim, jumpAt), ...run(sim, 1 / 60, { jump: true }), ...run(sim, 0.28), ...run(sim, 1 / 60, { jump: true }), ...run(sim, 1.4)];
        expect([has(events, 'hit'), has(events, 'break')], String(jumpAt)).toEqual([!ready, ready]);
      }
    }
  });

  it('下一段的路線會提早分散算完，不會拖到要用的時候才一次算', () => {
    for (const map of [MAPS[0], MAPS[14], MAPS[29]]) {
      const sim = new Sim({ map });
      const prepare = sim['prepare'].bind(sim);
      let late = 0;
      sim['prepare'] = (tries) => {
        if (tries === Infinity && sim.x > 0 && !sim['plan']?.routes) late += 1;
        prepare(tries);
      };
      while (sim.x < 45000) {
        Object.assign(sim, { hp: 100, stars: 0, grace: 1, dash: 0 });
        sim.advance(1 / 60, { jump: false, slide: false });
      }
      // 只有開場那一段需要當場算
      expect(late, map.name).toBeLessThan(2);
    }
  });

  it('越後面的地圖解鎖條件不會變低，每個難路段都有夠多片段可以輪替', () => {
    MAPS.forEach((m, i) => {
      if (i) expect(m.price, m.name).toBeGreaterThan(MAPS[i - 1].price);
      expect(PATTERNS.filter((p) => m.trial!.tags.includes(p.tag) && p.level > 1 && p.level <= 3).length, m.name).toBeGreaterThan(1);
    });
  });

  it('難的路段每次至少跑 10 秒，中間有平常的路段，沒有提示也沒有獎勵', () => {
    for (const map of MAPS) {
      const sim = skipRoutes(new Sim({ map }));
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
