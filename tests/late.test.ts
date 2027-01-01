import { describe, expect, it } from 'vitest';
import { CAP_X, lateAt, paceAt } from '../src/core/body';
import { MAPS } from '../src/core/maps';
import { PATTERNS } from '../src/core/patterns';
import { Sim } from '../src/core/sim';
import { layout } from './layout';

describe('後期', () => {
  it('速度到頂後，障礙還是越來越多、排列也更有變化', () => {
    const hard = PATTERNS.filter((p) => p.level === 6);
    expect(new Set(hard.map((p) => p.tag)).size).toBe(new Set(PATTERNS.map((p) => p.tag)).size);
    expect([0, CAP_X, CAP_X * 1.5, CAP_X * 2, 1e9].map(lateAt)).toEqual([0, 0, 0.5, 1, 1]);
    // 比每秒要躲幾次（困難的地圖還在加速）；緊緊相連的一排算一次。所有地圖合計
    const count = [0, 0, 0];
    for (const map of MAPS) {
      const at = layout(new Sim({ map: { ...map, trial: undefined } }), 9000, (sim) => { sim.stars = 0; }).map((o) => Number(o.split('@')[1])).sort((a, b) => a - b).filter((x, i, all) => !i || x - all[i - 1] > 150);
      [[15000, 30000], [35000, 50000], [70000, 85000]].forEach(([a, b], i) => { count[i] += at.filter((x) => x >= a && x < b).length * paceAt((a + b) / 2, map.pace, map.top); });
    }
    expect(count[1]).toBeGreaterThan(count[0] * 1.05);
    expect(count[2]).toBeGreaterThan(count[1] * 1.05);
  }, 30000);
});
