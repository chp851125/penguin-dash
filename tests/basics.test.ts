import { expect, it } from 'vitest';
import { BASIC_IDS, basicsOf, totalOf } from '../src/core/basics';
import { buildStats } from '../src/core/loadout';
import { PENGUIN_IDS, PENGUINS, type Rarity } from '../src/core/penguins';
import { MAX_LEVEL } from '../src/core/save';

const of = (rarity: Rarity) => PENGUIN_IDS.filter((id) => PENGUINS[id].rarity === rarity);

it('稀有度越高，基礎素質一定越高；滿級 N 的體力仍低於 1 級 SSR', () => {
  const order: Rarity[] = ['N', 'R', 'SR', 'SSR'];
  for (const side of ['penguin', 'pet'] as const) {
    for (let i = 1; i < 4; i++) {
      const [low, high] = [of(order[i - 1]), of(order[i])].map((ids) => ids.map((id) => basicsOf(side, id)));
      expect(Math.min(...high.map(totalOf)), `${side} ${order[i]}`).toBeGreaterThan(Math.max(...low.map(totalOf)));
      expect(Math.min(...high.map((b) => b.hp))).toBeGreaterThanOrEqual(Math.max(...low.map((b) => b.hp)));
    }
  }
  expect(Math.max(...of('N').map((id) => basicsOf('penguin', id, MAX_LEVEL).hp))).toBeLessThan(Math.min(...of('SSR').map((id) => basicsOf('penguin', id).hp)));
});

it('每升一級三項都會變高，而且真的用在比賽裡', () => {
  for (const id of PENGUIN_IDS) for (const side of ['penguin', 'pet'] as const) for (let lv = 1; lv < MAX_LEVEL; lv++) {
    const [a, b] = [basicsOf(side, id, lv), basicsOf(side, id, lv + 1)];
    for (const key of BASIC_IDS) expect(b[key]).toBeGreaterThan(a[key]);
  }
  const [weak, strong] = [buildStats({ penguin: 'mint' }), buildStats({ penguin: 'star', level: MAX_LEVEL, pet: 'star', petLevel: MAX_LEVEL })];
  expect(strong.hpMax).toBeGreaterThan(weak.hpMax * 1.5);
  expect(strong.hitDamage).toBeLessThan(weak.hitDamage * 0.8);
  expect(strong.drain).toBeLessThan(weak.drain * 0.85);
  expect(strong.hitDamage).toBeGreaterThan(5);
});
