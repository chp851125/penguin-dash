import { describe, expect, it } from 'vitest';
import { CAP_X, lateAt, paceAt, stretchAt } from '../src/core/body';
import { mapSeed, MAPS } from '../src/core/maps';
import { PATTERNS, REST } from '../src/core/patterns';
import { findRoute, type Course, type Step } from '../src/core/route';
import { Sim, STEP } from '../src/core/sim';

/** 路線上的點心；整片的小糖豆不可能全吃到，不算 */
const FOOD = ['jelly'];

describe('點心路線', () => {
  it.each([700, 9000, 20000, CAP_X, 45000, 60000])('跑到 %i 時，每個片段都找得到安全路線', (at) => {
    const stretch = stretchAt(paceAt(at), lateAt(at));
    const lost = [REST, ...PATTERNS].filter((p) => !findRoute({
      from: at, to: at + p.len * stretch, stretch,
      obstacles: (p.obstacles ?? []).map(([kind, x, up]) => ({ kind, x: at + x * stretch, up })),
      pits: (p.pits ?? []).map(([x, w]) => ({ x: at + x * stretch, w: w * stretch })),
      platforms: (p.platforms ?? []).map(([x, h, w]) => ({ x: at + x * stretch, h, w: w * stretch })),
      key: p.key && { ...p.key, x: at + p.key.x * stretch },
    }));
    expect(lost.map((p) => p.id)).toEqual([]);
  });

  it('照著點心跑：從頭到後期都不會受傷，而且點心幾乎全吃到', () => {
    for (const map of MAPS) {
      const sim = new Sim({ map, seed: mapSeed(map.id) });
      // [全程, 速度到頂之後]
      const eaten = [0, 0];
      const missed = [0, 0];
      let hits = 0;
      const seen = new Set<number>();
      let route: Step[] = [];
      let planned = 0;
      let duck = 0;
      // 用同一套路線規劃當作玩家：每段結束時接著規劃下一段
      const place = sim['place'].bind(sim);
      const courses: Course[] = [];
      sim['place'] = (p, at, stretch, skip, steps) => {
        const before = [sim.obstacles.length, sim.pits.length, sim.platforms.length];
        place(p, at, stretch, skip, steps);
        // 這裡不靠道具的無敵，只確認鑰匙吃得到
        sim.obstacles = sim.obstacles.filter((o) => !o.wall);
        courses.push({ from: at, to: at + p.len * stretch, stretch, pace: map.pace, key: p.key && { ...p.key, x: at + p.key.x * stretch }, obstacles: sim.obstacles.slice(before[0]), pits: sim.pits.slice(before[1]), platforms: sim.platforms.slice(before[2]) });
      };
      while (sim.x < 60000 && !sim.over) {
        Object.assign(sim, { hp: 100, stars: 0, dash: 0, giant: 0, magnet: 0, shield: false });
        while (planned < courses.length && courses[planned].from < sim.x + 700) route = route.concat(findRoute(courses[planned++])!);
        // 只照路線按跳和滑，身體由遊戲的物理推動
        // 路線和遊戲的步伐差不到一步，所以把這一步經過的按鍵都算進去
        const due = route.findIndex((s) => s.x > sim.x + sim.speed * STEP * 1.5);
        const passed = route.splice(0, Math.max(0, due));
        // 真人會早一點蹲、晚一點起來
        duck = passed.concat(route.slice(0, 6)).some((s) => s.move === 'slide') ? 6 : duck - 1;
        sim.advance(STEP * 1.000001, { jump: passed.some((s) => s.jump), slide: duck > 0 });
        hits += sim.events.filter((e) => e.type === 'hit' || e.type === 'fall').length;
        const count = (list: number[], x: number): void => {
          list[0] += 1;
          if (x > CAP_X) list[1] += 1;
        };
        // 留在身後的就是沒吃到的
        for (const it of sim.items) {
          if (!FOOD.includes(it.kind) || seen.has(it.id) || it.x > sim.x - 60) continue;
          seen.add(it.id);
          count(missed, it.x);
        }
        expect(sim.items.some((it) => it.key && it.x < sim.x - 60), map.name).toBe(false);
        for (const e of sim.events) if (e.type === 'pickup' && FOOD.includes(e.kind)) count(eaten, e.x);
      }
      expect(hits, map.name).toBe(0);
      expect(eaten[1], map.name).toBeGreaterThan(200);
      for (const i of [0, 1]) expect(eaten[i] / (eaten[i] + missed[i]), map.name).toBeGreaterThan(0.99);
    }
  }, 120000);
});
