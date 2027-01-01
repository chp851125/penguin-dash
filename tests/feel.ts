import type { MapDef } from '../src/core/maps';
import type { Step } from '../src/core/route';
import { Sim } from '../src/core/sim';

/** 一張地圖跑起來的感覺：照主線跑時，各種事情每秒發生幾次、佔多少時間 */
export interface Feel {
  /** 站在平台上、腳下是坑、蹲著、頭上有尖刺的時間比例 */
  deck: number; void: number; slide: number; roof: number;
  /** 每秒單跳、二段跳、開始蹲的次數 */
  hop: number; double: number; duck: number;
  /** 每秒經過幾個障礙、食物 */
  things: number; food: number;
  /** 平均高度，以及有第二條路可走的路段比例 */
  height: number; fork: number;
}

/** 各項差多少算「明顯不同」 */
const SCALE: Feel = { deck: 0.15, void: 0.15, slide: 0.08, roof: 0.15, hop: 0.2, double: 0.1, duck: 0.15, things: 0.9, food: 2.5, height: 30, fork: 0.2 };

/** 從 from 跑到 to（px）的感覺 */
export function feelOf(map: MapDef, from: number, to: number): Feel & { actions: number; ids: string[] } {
  const sim = new Sim({ map });
  const ids: string[] = [];
  const sum = { deck: 0, void: 0, slide: 0, roof: 0, hop: 0, double: 0, duck: 0, things: 0, food: 0, height: 0, fork: 0 };
  let steps = 0;
  let parts = 0;
  const place = sim['place'].bind(sim);
  sim['place'] = (p, at, stretch, skip, routes) => {
    const before = sim.items.length;
    place(p, at, stretch, skip, routes);
    if (at < from || at >= to) return;
    ids.push(p.id);
    parts += 1;
    const main: Step[] = routes[0];
    steps += main.length;
    sum.food += sim.items.length - before;
    sum.things += p.obstacles?.length ?? 0;
    sum.fork += Number(routes.slice(1).some((r) => r.length));
    const pits = (p.pits ?? []).map(([x, w]) => [at + x * stretch, at + (x + w) * stretch]);
    const roofs = (p.obstacles ?? []).filter(([kind]) => kind === 'ceil').map(([, x]) => at + x * stretch);
    let air = 0;
    // 一排垂掛物之間短短站起來不算，真人會一直蹲著
    let duck = -99;
    main.forEach((s, i) => {
      sum.height += s.h;
      sum.deck += Number(s.move !== 'air' && s.h > 0);
      sum.void += Number(pits.some(([a, b]) => s.x > a && s.x < b));
      if (s.move === 'slide') {
        sum.slide += i - duck < 30 ? i - duck : 1;
        if (i - duck >= 30) sum.duck += 1;
        duck = i;
      }
      sum.roof += Number(roofs.some((x) => Math.abs(x - s.x) < 110));
      if (s.move !== 'air') air = 0;
      if (s.jump) { air += 1; if (air === 2) { sum.double += 1; sum.hop -= 1; } else sum.hop += 1; }
    });
  };
  while (sim.x < to) {
    Object.assign(sim, { hp: 100, stars: 0, dash: 0, giant: 0, magnet: 0, grace: 1 });
    sim.advance(1 / 60, { jump: false, slide: false });
  }
  const seconds = steps / 120;
  const per = { deck: steps, void: steps, slide: steps, roof: steps, height: steps, hop: seconds, double: seconds, duck: seconds, things: seconds, food: seconds, fork: parts };
  const feel = Object.fromEntries(Object.entries(sum).map(([k, v]) => [k, v / per[k as keyof Feel]])) as unknown as Feel;
  return { ...feel, actions: feel.hop + feel.double * 2 + feel.duck, ids };
}

/** 兩張地圖差多少；每一項差到「明顯不同」算 1，最多算 3 */
export const contrast = (a: Feel, b: Feel): number =>
  Math.hypot(...(Object.keys(SCALE) as (keyof Feel)[]).map((k) => Math.min(3, Math.abs(a[k] - b[k]) / SCALE[k])));
