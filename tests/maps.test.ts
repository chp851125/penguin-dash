import { describe, expect, it } from 'vitest';
import { MAPS } from '../src/core/maps';
import { medalCount, medalLevel, nextMedal } from '../src/core/medals';
import { PATTERNS } from '../src/core/patterns';
import { newSave } from '../src/core/save';
import { RICH_MAX, coinRateAt, Sim, TRIAL_SCORE } from '../src/core/sim';
import { block, emptySim, give, has, run } from './arena';

describe('地圖', () => {
  it('共 30 張，名稱、片段偏好、難關都不同', () => {
    expect(MAPS).toHaveLength(30);
    for (const key of [(m: typeof MAPS[number]) => m.name, (m: typeof MAPS[number]) => JSON.stringify(m.weights), (m: typeof MAPS[number]) => m.trial!.name, (m: typeof MAPS[number]) => m.note]) {
      expect(new Set(MAPS.map(key)).size).toBe(30);
    }
    expect(new Set(MAPS.map(({ trial: t }) => JSON.stringify([t!.tags, t!.first, t!.every, t!.size]))).size).toBe(30);
  });

  it('越後面的地圖解鎖條件不會變低，每個難關都有夠多片段可以輪替', () => {
    MAPS.forEach((m, i) => {
      if (i) expect(m.price, m.name).toBeGreaterThan(MAPS[i - 1].price);
      expect(PATTERNS.filter((p) => m.trial!.tags.includes(p.tag) && p.level > 1 && p.level <= 3).length, m.name).toBeGreaterThan(1);
    });
  });

  it('難關在固定距離出現；沒受傷通過才有獎勵', () => {
    const map = MAPS[0];
    const play = (hurt: boolean) => {
      const sim = new Sim({ map });
      const seen: string[] = [];
      let start = 0;
      while (!seen.includes('trialEnd') && sim.x < 20000) {
        sim.hp = 100;
        sim.stars = 0;
        // 不受傷也不掉坑；要受傷時改成在難關裡放一個躲不掉的障礙
        const hit = hurt && sim.trial && !seen.includes('hit');
        sim.grace = hit ? 0 : 1;
        sim.invincible = 0;
        if (hit) block(sim, 'low', 5);
        const before = sim.trial;
        sim.advance(1 / 60, { jump: false, slide: false });
        if (!before && sim.trial) start = sim.meters;
        seen.push(...sim.events.map((e) => e.type));
        if (before && !sim.trial) seen.push('trialEnd');
      }
      return { start, seen };
    };
    const clean = play(false);
    expect(clean.start).toBeGreaterThanOrEqual(map.trial!.first);
    expect(clean.start).toBeLessThan(map.trial!.first + 250);
    expect(clean.seen).toContain('trialClear');
    const hurt = play(true);
    expect(hurt.start).toBe(clean.start);
    expect(hurt.seen).toContain('hit');
    expect(hurt.seen).not.toContain('trialClear');
    expect(TRIAL_SCORE).toBeGreaterThan(0);
  });

  it('跑越遠金幣越值錢，有上限', () => {
    expect([coinRateAt(0), coinRateAt(3000), coinRateAt(1e9)]).toEqual([1, 1.2, RICH_MAX]);
    const sim = emptySim();
    give(sim, 'coin');
    expect(sim.coins).toBe(1);
    while (sim.x < 6000) run(sim, 0.1);
    sim.hp = 1000;
    sim.coins = 0;
    give(sim, 'bigCoin');
    expect(sim.coins).toBeCloseTo(14);
  });

  it('獎牌依最高分給', () => {
    expect([4999, 5000, 12000, 99999].map(medalLevel)).toEqual([0, 1, 2, 3]);
    expect(nextMedal(5000)?.name).toBe('銀牌');
    expect(nextMedal(20000)).toBeUndefined();
    const save = newSave();
    Object.assign(save.best, { cupcake: 12500, matcha: 6000 });
    expect([1, 2, 3].map((l) => medalCount(save, l))).toEqual([2, 1, 0]);
  });
});

describe('新的障礙', () => {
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
