import { expect, it } from 'vitest';
import { BASIC_IDS, basicsOf, totalOf } from '../src/core/basics';
import { buildStats } from '../src/core/loadout';
import { MAX_LEVEL, levelPower, PENGUIN_IDS, PENGUINS, type Rarity } from '../src/core/penguins';
import { PET_IDS, PETS } from '../src/core/pets';

const of = (rarity: Rarity) => PENGUIN_IDS.filter((id) => PENGUINS[id].rarity === rarity);

it('稀有度越高，基礎素質一定越高；滿級 N 的體力仍低於 1 級 SSR', () => {
  const order: Rarity[] = ['N', 'R', 'SR', 'SSR'];
  for (let i = 1; i < 4; i++) {
    const [low, high] = [of(order[i - 1]), of(order[i])].map((ids) => ids.map((id) => basicsOf(id)));
    expect(Math.min(...high.map(totalOf)), order[i]).toBeGreaterThan(Math.max(...low.map(totalOf)));
    expect(Math.min(...high.map((b) => b.hp))).toBeGreaterThanOrEqual(Math.max(...low.map((b) => b.hp)));
  }
  expect(Math.max(...of('N').map((id) => basicsOf(id, MAX_LEVEL).hp))).toBeLessThan(Math.min(...of('SSR').map((id) => basicsOf(id).hp)));
});

it('每升一級三項都會變高，而且真的用在比賽裡', () => {
  for (const id of PENGUIN_IDS) for (let lv = 1; lv < MAX_LEVEL; lv++) {
    const [a, b] = [basicsOf(id, lv), basicsOf(id, lv + 1)];
    for (const key of BASIC_IDS) expect(b[key]).toBeGreaterThan(a[key]);
  }
  const [weak, strong] = [buildStats({ penguin: 'mint' }), buildStats({ penguin: 'rainbow', level: MAX_LEVEL })];
  expect(strong.hpMax).toBeGreaterThan(weak.hpMax * 1.5);
  expect(strong.hitDamage).toBeLessThan(weak.hitDamage * 0.85);
  expect(strong.drain).toBeLessThan(weak.drain * 0.92);
  expect(strong.hitDamage).toBeGreaterThan(5);
});

it('搭檔不加素質，只提供技能；每隻升級後技能都會變強', () => {
  const alone = buildStats({ penguin: 'mint' });
  for (const pet of PET_IDS) {
    const { petSkill, ...rest } = buildStats({ penguin: 'mint', pet, petLevel: MAX_LEVEL });
    expect(petSkill, pet).toEqual({ id: pet, k: levelPower(MAX_LEVEL) });
    expect({ ...rest, finalScore: 1, petSkill: null }, pet).toEqual(alone);
    expect(PETS[pet].note(levelPower(MAX_LEVEL)), pet).not.toBe(PETS[pet].note(1));
  }
});
