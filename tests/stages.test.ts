import { describe, expect, it } from 'vitest';
import { MAPS } from '../src/core/maps';
import { makeRng } from '../src/core/rng';
import { Sim } from '../src/core/sim';
import { BUILDERS, makeStage, type BuilderId } from '../src/core/stages';
import { signatureIds } from '../src/core/signatures';
import { checkStage, routesOf } from './routes';

const IDS = Object.keys(BUILDERS) as BuilderId[];

describe('會變化的路段', () => {
  it.each(IDS)('%s：每次都不一樣，每條走法幾乎都過得去', (id) => {
    checkStage(id, (rng, hard) => makeStage(id, rng, hard));
    // 每張地圖用自己的習慣排，也一樣走得通
    checkStage(id, (rng, hard) => makeStage(id, rng, hard, 12345));
  }, 30000);

  it('岔路真的分開：同一個位置的兩條路高度差很多', () => {
    const rng = makeRng(3);
    for (const id of (['deck', 'triple', 'hill', 'highroad', 'cloudbank'] as const)) {
      const [a, b] = routesOf(makeStage(id, rng, 1), 12000, 1.3);
      const apart = a!.filter((s) => Math.abs((b!.find((t) => t.x >= s.x)?.h ?? s.h) - s.h) > 90).length;
      expect(apart / a!.length, id).toBeGreaterThan(0.25);
    }
  });
});

describe('一趟的編排', () => {
  it('不會一直重複：岔路常出現、同一種路段不連著來', () => {
    for (const map of MAPS.filter((_, i) => i % 4 === 0)) {
      const sim = new Sim({ map });
      const mine = signatureIds(map.id);
      const seen: { id: string; at: number; forks: number }[] = [];
      const place = sim['place'].bind(sim);
      sim['place'] = (p, at, stretch, skip, routes) => {
        seen.push({ id: p.id, at, forks: routes.slice(1).filter((r) => r.length).length });
        place(p, at, stretch, skip, routes);
      };
      while (sim.x < 60000) {
        Object.assign(sim, { hp: 100, stars: 0, grace: 1, dash: 0 });
        sim.advance(1 / 60, { jump: false, slide: false });
      }
      expect(seen.filter((s) => s.forks).length, map.name).toBeGreaterThanOrEqual(4);
      // 主要跑法會連著出現（內容每次不同），但最多四段就要換口味；其他路段不連著來
      const main = (id: string): boolean => id.startsWith('main-');
      expect(seen.some((s, i) => i && !main(s.id) && s.id === seen[i - 1].id), map.name).toBe(false);
      expect(seen.some((_, i) => i > 3 && seen.slice(i - 4, i + 1).every((s) => main(s.id))), map.name).toBe(false);
      // 手排的片段會重複使用，但不能佔太多
      const count = new Map<string, number>();
      seen.filter((s) => !/^(main|side|fork)-/.test(s.id) && !mine.includes(s.id) && !IDS.includes(s.id as BuilderId)).forEach((s) => count.set(s.id, (count.get(s.id) ?? 0) + 1));
      expect(Math.max(...count.values()), map.name).toBeLessThanOrEqual(3);
      // 大部分時間都是這張地圖自己的跑法與專屬路段；三種專屬路段都會出現，而且一開跑就遇得到
      expect(seen.filter((s) => /^(main|side|fork)-/.test(s.id) || mine.includes(s.id)).length / seen.length, map.name).toBeGreaterThan(0.6);
      const own = seen.filter((s) => mine.includes(s.id));
      expect(own.length / seen.length, map.name).toBeGreaterThanOrEqual(0.12);
      expect(new Set(own.map((s) => s.id)).size, map.name).toBe(3);
      expect(own[0].at, map.name).toBeLessThan(2500);
    }
  }, 60000);

  it('每張地圖的專屬路段都不一樣，別張地圖不會出現', () => {
    const all = MAPS.flatMap((m) => signatureIds(m.id));
    expect(all).toHaveLength(MAPS.length * 3);
    expect(new Set([...all, ...IDS]).size).toBe(all.length + IDS.length);
  });
});
