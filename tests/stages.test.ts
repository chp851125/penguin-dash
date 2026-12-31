import { describe, expect, it } from 'vitest';
import { lateAt, paceAt, stretchAt } from '../src/core/body';
import { MAPS } from '../src/core/maps';
import type { Pattern } from '../src/core/patterns';
import { makeRng } from '../src/core/rng';
import { findRoute, type Step } from '../src/core/route';
import { Sim } from '../src/core/sim';
import { BUILDERS, FORKS, makeStage, type BuilderId } from '../src/core/stages';
import { solvable } from './solver';

const IDS = Object.keys(BUILDERS) as BuilderId[];
const WEIGHTS = { jump: 3, slide: 3, tall: 1, stack: 3, pit: 2, foe: 2, bob: 1, drop: 1, gap: 1, swarm: 1, roll: 1, pop: 2 };
/** 從剛開始到後期的位置與難度 */
const SPOTS = [[3000, 0.35], [12000, 1], [31000, 1], [60000, 1.8]] as const;

const routesOf = (p: Pattern, at: number, pace: number): (Step[] | null)[] => {
  const s = stretchAt(paceAt(at, pace), lateAt(at));
  return p.lanes!.map(({ via }) => findRoute({
    from: at, to: at + p.len * s, stretch: s, pace,
    obstacles: p.obstacles!.map(([kind, x, up]) => ({ kind, x: at + x * s, up })),
    pits: p.pits!.map(([x, w]) => ({ x: at + x * s, w: w * s })),
    platforms: p.platforms!.map(([x, h, w]) => ({ x: at + x * s, h, w: w * s })),
    via: via.map((v) => ({ ...v, x: at + v.x * s })),
  }));
};

describe('會變化的路段', () => {
  it.each(IDS)('%s：每次都不一樣，每條走法幾乎都過得去', (id) => {
    const rng = makeRng(20);
    const looks = new Set<string>();
    const count = { all: 0, main: 0, side: 0 };
    for (const [at, hard] of SPOTS) {
      for (let i = 0; i < 6; i++) {
        const p = makeStage(id, rng, hard, WEIGHTS);
        looks.add(JSON.stringify([p.obstacles, p.pits, p.platforms, p.food]));
        for (const [, x] of p.obstacles!) expect(x > 150 && x < p.len - 100, `${id} ${x}`).toBe(true);
        const [main, ...sides] = routesOf(p, at, 1.15 + 0.06 * i);
        count.all += 1;
        if (!main) count.main += 1;
        if (sides.some((r) => !r)) count.side += 1;
        // 換一套獨立的檢查：反應比較慢（每 0.067 秒才能換一次動作）也過得去
        if (main) expect(solvable([p], paceAt(at), lateAt(at)), `${id} ${at}`).toBe(true);
      }
    }
    expect(looks.size).toBe(count.all);
    // 遊戲裡走不通的主線會換掉、走不通的岔路不放食物，但不該常常發生
    expect([count.main <= 1, count.side <= 1]).toEqual([true, true]);
  }, 30000);

  it('岔路真的分開：同一個位置的兩條路高度差很多', () => {
    const rng = makeRng(3);
    for (const id of FORKS.filter((f) => f !== 'stairs')) {
      const [a, b] = routesOf(makeStage(id, rng, 1, WEIGHTS), 12000, 1.3);
      const apart = a!.filter((s) => Math.abs((b!.find((t) => t.x >= s.x)?.h ?? s.h) - s.h) > 90).length;
      expect(apart / a!.length, id).toBeGreaterThan(0.25);
    }
  });
});

describe('一趟的編排', () => {
  it('不會一直重複：換好幾個場景、岔路常出現、同一種路段不連著來', () => {
    for (const map of MAPS.filter((_, i) => i % 4 === 0)) {
      const sim = new Sim({ map });
      const seen: { id: string; forks: number }[] = [];
      const scenes = new Set<string>();
      const place = sim['place'].bind(sim);
      sim['place'] = (p, at, stretch, skip, routes) => {
        seen.push({ id: p.id, forks: routes.slice(1).filter((r) => r.length).length });
        place(p, at, stretch, skip, routes);
      };
      while (sim.x < 60000) {
        Object.assign(sim, { hp: 100, stars: 0, grace: 1, dash: 0 });
        sim.advance(1 / 60, { jump: false, slide: false });
        scenes.add(sim.sceneAt(sim.x));
      }
      expect(scenes.size, map.name).toBeGreaterThanOrEqual(3);
      expect(seen.filter((s) => s.forks).length, map.name).toBeGreaterThanOrEqual(7);
      expect(seen.some((s, i) => i && s.id === seen[i - 1].id), map.name).toBe(false);
      // 手排的片段會重複使用，但不能佔太多
      const count = new Map<string, number>();
      seen.filter((s) => !IDS.includes(s.id as BuilderId)).forEach((s) => count.set(s.id, (count.get(s.id) ?? 0) + 1));
      expect(Math.max(...count.values()), map.name).toBeLessThanOrEqual(3);
      expect(seen.filter((s) => IDS.includes(s.id as BuilderId)).length / seen.length, map.name).toBeGreaterThan(0.55);
    }
  }, 60000);
});
