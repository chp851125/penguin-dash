import { describe, expect, it } from 'vitest';
import { BASE_SPEED, bodyBox, newBody, CAP_X, lateAt, MAX_PACE, overlaps, paceAt, SLIDE_BOX, STAND_BOX } from '../src/core/body';
import { mapSeed, MAPS } from '../src/core/maps';
import { obstacleBox } from '../src/core/obstacles';
import { PATTERNS } from '../src/core/patterns';
import { coinRateAt, Sim } from '../src/core/sim';

/** 不死、什麼都不按地跑一段，記下經過的所有障礙與斷層位置 */
function layout(sim: Sim, meters: number, onStep: (sim: Sim) => void = () => {}): string[] {
  const seen = new Set<string>();
  while (sim.x < meters * 10) {
    sim.hp = 100;
    // 不受傷也不掉坑，才能一路看完配置
    sim.grace = 1;
    if (sim.over) throw new Error('不該結束');
    onStep(sim);
    sim.advance(1 / 60, { jump: false, slide: false });
    sim.obstacles.forEach((o) => seen.add(`${o.kind}@${o.x.toFixed(3)}`));
    sim.pits.forEach((p) => seen.add(`pit@${p.x.toFixed(3)}`));
  }
  return [...seen];
}

describe('固定關卡', () => {
  it('同一張地圖每次都一樣，不同地圖不一樣', () => {
    expect(new Set(MAPS.map((m) => mapSeed(m.id))).size).toBe(MAPS.length);
    const first = layout(new Sim({ map: MAPS[0] }), 2000);
    expect(layout(new Sim({ map: MAPS[0] }), 2000)).toEqual(first);
    expect(first).not.toEqual(layout(new Sim({ map: { ...MAPS[1], weights: MAPS[0].weights } }), 2000));
  });

  it('衝刺和獎勵時間不會改變後面的配置', () => {
    // 路上自然吃到的星星不算，只在指定的地方進入一次獎勵時間
    const plain = new Set(layout(new Sim({ map: MAPS[4] }), 3000, (sim) => { sim.stars = 0; }));
    let done = false;
    const boosted = layout(new Sim({ map: MAPS[4] }), 2950, (sim) => {
      sim.stars = 0;
      if (sim.x > 3000 && sim.x < 6000) sim.dash = 0.5;
      if (sim.x > 9000 && !done) {
        done = true;
        sim.stars = 4;
        sim.addItem('star', sim.x + 5, sim.body.h + 40);
      }
    });
    expect(done).toBe(true);
    expect(boosted.filter((o) => !plain.has(o))).toEqual([]);
    expect(boosted.some((o) => Number(o.split('@')[1]) > 20000)).toBe(true);
  });

  it('每張地圖 1,800 公尺內都有斷層和會動的敵人', () => {
    for (const map of MAPS) {
      const found = layout(new Sim({ map }), 1800);
      expect(found.some((o) => o.startsWith('pit')), map.name).toBe(true);
      expect(found.some((o) => /^(walk|fly)/.test(o)), map.name).toBe(true);
    }
  });

  it('每張地圖的平常路段都是越後面障礙越密', () => {
    for (const map of MAPS) {
      const at = layout(new Sim({ map: { ...map, trial: undefined } }), 3600, (sim) => { sim.stars = 0; }).map((o) => Number(o.split('@')[1]));
      // 每秒遇到的數量：同樣距離，跑得越快花的時間越短
      const rate = (from: number, to: number): number => at.filter((x) => x >= from && x < to).length * paceAt((from + to) / 2);
      expect(rate(24000, 36000), map.name).toBeGreaterThan(rate(0, 6000) * 1.1);
    }
  });

  it('速度在金幣 2 倍時到頂，之後不再增加', () => {
    expect([CAP_X - 1, CAP_X, CAP_X * 2, 1e9].map(coinRateAt)).toEqual([1.9, 2, 2, 2]);
    expect(paceAt(CAP_X - 1)).toBeLessThan(MAX_PACE);
    expect([CAP_X, CAP_X * 2, 1e9].map(paceAt)).toEqual([MAX_PACE, MAX_PACE, MAX_PACE]);
    const sim = new Sim({ map: MAPS[0] });
    let top = 0;
    layout(sim, 7000, (s) => {
      Object.assign(s, { stars: 0, dash: 0, items: [] });
      top = Math.max(top, s.speed);
    });
    expect(top).toBeCloseTo(BASE_SPEED * MAX_PACE);
  });

  it('速度到頂後，障礙還是越來越多、排列也更有變化', () => {
    const hard = PATTERNS.filter((p) => p.level === 6);
    expect(new Set(hard.map((p) => p.tag)).size).toBe(new Set(PATTERNS.map((p) => p.tag)).size);
    expect([0, CAP_X, CAP_X * 1.5, CAP_X * 2, 1e9].map(lateAt)).toEqual([0, 0, 0.5, 1, 1]);
    // 速度固定，所以只要比同樣距離內的數量。所有地圖合計
    const count = [0, 0, 0];
    for (const map of MAPS) {
      const at = layout(new Sim({ map: { ...map, trial: undefined } }), 9000, (sim) => { sim.stars = 0; }).map((o) => Number(o.split('@')[1]));
      [[15000, 30000], [35000, 50000], [70000, 85000]].forEach(([a, b], i) => { count[i] += at.filter((x) => x >= a && x < b).length; });
    }
    expect(count[1]).toBeGreaterThan(count[0] * 1.05);
    expect(count[2]).toBeGreaterThan(count[1] * 1.05);
  }, 30000);

  it('懸掛物和俯衝的敵人：站著會撞到，蹲下剛好過', () => {
    for (const kind of ['hang', 'fly'] as const) {
      const box = obstacleBox(kind, 100, 100, 1);
      expect(overlaps(bodyBox(newBody(), 100), box), kind).toBe(true);
      expect(overlaps(bodyBox({ ...newBody(), sliding: true }, 100), box), kind).toBe(false);
      expect(STAND_BOX.height - box.bottom, kind).toBeGreaterThan(20);
      expect(box.bottom - SLIDE_BOX.height, kind).toBeLessThan(16);
    }
  });

  it('會動的敵人會比地面更快接近', () => {
    const far = obstacleBox('walk', 400, 0, 1).left;
    const near = obstacleBox('walk', 400, 300, 1).left - 300;
    expect(far - near).toBeGreaterThan(300 * 1.3);
  });
});
