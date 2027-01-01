import { expect, it } from 'vitest';
import { BASE_SPEED, CAP_X, paceAt } from '../src/core/body';
import { mapSeed, MAPS } from '../src/core/maps';
import type { Step } from '../src/core/route';
import { Sim, STEP } from '../src/core/sim';

/** 路線上的點心；整片的小糖豆不可能全吃到，不算 */
const FOOD = ['jelly'];

/** 照主線的點心跑完每張地圖。分成數個測試檔平行執行 */
export function checkWalk(part: number, parts: number): void {
  it('照著點心跑：從頭到後期都不會受傷，而且點心幾乎全吃到', () => {
    /** 每秒動作數合計：開頭、速度剛到頂、後期 */
    const total = [0, 0, 0];
    for (const map of MAPS.filter((_, i) => i % parts === part)) {
      const sim = new Sim({ map, seed: mapSeed(map.id) });
      // [全程, 速度到頂之後]
      const eaten = [0, 0];
      const missed = [0, 0];
      let hits = 0;
      const seen = new Set<number>();
      let route: Step[] = [];
      let duck = 0;
      /** 每個動作（跳、開始蹲）的位置 */
      const acts: number[] = [];
      // 把遊戲算好的主線當作玩家
      const place = sim['place'].bind(sim);
      sim['place'] = (p, at, stretch, skip, routes) => {
        place(p, at, stretch, skip, routes);
        // 這裡不靠道具的無敵，只確認鑰匙吃得到
        sim.obstacles = sim.obstacles.filter((o) => !o.wall);
        route = route.concat(routes[0]);
        routes[0].forEach((s, i) => { if (s.jump || (s.move === 'slide' && routes[0][i - 1]?.move !== 'slide')) acts.push(s.x); });
      };
      while (sim.x < 60000 && !sim.over) {
        Object.assign(sim, { hp: 100, stars: 0, dash: 0, giant: 0, magnet: 0, shield: false });
        // 拉炮會把障礙清掉、金粉罐會把點心換掉，都先拿走
        if (sim.items.some((it) => it.kind === 'popper' || it.kind === 'gold')) sim.items = sim.items.filter((it) => it.kind !== 'popper' && it.kind !== 'gold');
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
      // 後面每秒要做的動作不會突然變少
      const busy = (from: number, to: number): number => acts.filter((x) => x >= from && x < to).length * paceAt((from + to) / 2, map.pace, map.top) * (BASE_SPEED / (to - from));
      const rates = [busy(0, 12000), busy(24000, 36000), busy(42000, 60000)];
      expect(rates[1], map.name).toBeGreaterThan(rates[0] * 0.7);
      rates.forEach((r, i) => { total[i] += r; });
      expect(hits, map.name).toBe(0);
      expect(eaten[1], map.name).toBeGreaterThan(200);
      for (const i of [0, 1]) expect(eaten[i] / (eaten[i] + missed[i]), map.name).toBeGreaterThan(0.99);
    }
    // 這一組地圖合計，越後面要做的動作越多
    expect(total[1]).toBeGreaterThan(total[0]);
    expect(total[2]).toBeGreaterThan(total[0] * 1.1);
  }, 60000);
}
