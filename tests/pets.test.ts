import { describe, expect, it } from 'vitest';
import { buildStats } from '../src/core/loadout';
import { PENGUIN_IDS, PENGUINS, type ClassicId } from '../src/core/penguins';
import { PET_IDS, PETS, type PetId } from '../src/core/pets';
import type { Sim } from '../src/core/sim';
import { PET_SKILL } from '../src/core/skills';
import { block, emptySim, give, has, run } from './arena';

/** 只看搭檔能力，不帶企鵝技能 */
const arena = (pet: PetId, level = 1): Sim => emptySim({ ...buildStats({ penguin: 'mint', pet, petLevel: level }), skill: null });
const wait = (sim: Sim, id: ClassicId, less = 0): void => {
  sim.hp = 1000;
  run(sim, (PET_SKILL[id].every ?? 0) - less);
  sim.hp = 50;
};
const snacks = (sim: Sim): void => {
  sim.items = Array.from({ length: 20 }, (_, i) => ({ id: 5000 + i, kind: 'jelly' as const, x: sim.x + 200 + i * 40, h: 40 }));
};
const count = (sim: Sim, kind: string): number => sim.items.filter((i) => i.kind === kind).length;
const blocks = (sim: Sim): void => {
  sim.obstacles = [300, 450, 600, 800].map((d, i) => ({ id: 9000 + i, kind: 'low' as const, x: sim.x + d, stretch: 1, broken: false }));
};
const broken = (sim: Sim): number => sim.obstacles.filter((o) => o.broken).length;
const ready = (id: ClassicId, setup: (sim: Sim) => void, level = 1): Sim => {
  const sim = arena(id, level);
  wait(sim, id, 0.1);
  setup(sim);
  run(sim, 0.2);
  return sim;
};

const EFFECT: Record<ClassicId, () => void> = {
  bobo: () => expect(count(ready('bobo', snacks), 'petTreat')).toBe(3),
  peach: () => {
    const sim = arena('peach');
    sim.coins = 25;
    sim.hp = 0.01;
    expect(has(run(sim, 0.1), 'revive')).toBe(true);
    expect(sim.coins).toBe(5);
    expect(sim.hp).toBeGreaterThan(19);
    sim.hp = 0.01;
    expect(has(run(sim, 0.1), 'over')).toBe(true);
    const poor = arena('peach');
    poor.hp = 0.01;
    expect(has(run(poor, 0.1), 'over')).toBe(true);
  },
  mint: () => {
    const sim = ready('mint', () => {});
    expect(count(sim, 'petPotion')).toBe(1);
    snacks(sim);
    sim.items.push({ id: 1, kind: 'petPotion', x: sim.x + 10, h: 40 });
    run(sim, 0.05);
    expect(sim.hp).toBeGreaterThan(53);
    expect(count(sim, 'petTreat')).toBe(12);
  },
  lemon: () => expect(ready('lemon', () => {}).dash).toBeGreaterThan(1.7),
  strawberry: () => {
    const sim = ready('strawberry', snacks);
    expect(count(sim, 'petPotion')).toBe(3);
    const hp = sim.hp;
    give(sim, 'petPotion');
    expect(sim.hp - hp).toBeGreaterThan(1.4);
  },
  grape: () => {
    const sim = ready('grape', () => {});
    expect(sim.magnet).toBeGreaterThan(4);
    expect(sim.skills.drain).toBeCloseTo(0.56);
  },
  sea: () => {
    const sim = ready('sea', blocks);
    expect(broken(sim)).toBe(3);
    expect(sim.hp).toBeGreaterThan(53);
  },
  caramel: () => {
    const sim = ready('caramel', blocks);
    expect(broken(sim)).toBe(2);
    expect(count(sim, 'petTreat')).toBe(6);
  },
  cotton: () => {
    const sim = ready('cotton', () => {});
    expect(sim.dash).toBeGreaterThan(1);
    wait(sim, 'cotton');
    expect(sim.giant).toBeGreaterThan(2);
  },
  melon: () => {
    expect(broken(ready('melon', blocks))).toBe(1);
    expect(broken(ready('melon', blocks, 6))).toBe(2);
  },
  matcha: () => {
    const sim = arena('matcha');
    for (let i = 0; i < 10; i++) give(sim, 'petTreat');
    expect(count(sim, 'petPotion')).toBe(1);
  },
  sakura: () => {
    const sim = ready('sakura', () => {});
    expect(count(sim, 'petPotion')).toBe(1);
    give(sim, 'petPotion');
    expect(count(sim, 'petTreat')).toBeGreaterThan(6);
  },
  popcorn: () => {
    const sim = arena('popcorn');
    sim.hp = 1000;
    const plain = emptySim();
    plain.hp = 1000;
    run(plain, 10.1);
    run(sim, 10.1);
    expect(sim.score - plain.score).toBeCloseTo(12 * 15);
    block(sim, 'low', 60);
    run(sim, 0.5);
    expect(sim.skills.petGauge).toBe(0);
  },
  cocoa: () => {
    const sim = ready('cocoa', snacks);
    expect(sim.score).toBeGreaterThan(60);
    expect(count(sim, 'petPotion')).toBe(1);
  },
  star: () => {
    const sim = ready('star', () => {});
    const before = sim.score;
    run(sim, 1);
    expect(sim.score - before).toBeGreaterThan(80);
    expect(sim.skills.drain).toBeCloseTo(0.7);
  },
  rainbow: () => {
    const sim = ready('rainbow', blocks);
    expect(broken(sim)).toBe(3);
    expect(count(sim, 'petTreat')).toBe(9);
  },
};

describe('搭檔', () => {
  it('每隻企鵝都有一隻同稀有度的搭檔，名稱與說明不重複', () => {
    expect(PET_IDS).toEqual(PENGUIN_IDS);
    expect(new Set(PET_IDS.map((id) => PETS[id].name)).size).toBe(100);
    expect(new Set([...PET_IDS.map((id) => PETS[id].note(1)), ...PENGUIN_IDS.map((id) => PENGUINS[id].note(1))]).size).toBe(PET_IDS.length * 2);
    for (const id of PET_IDS) expect(PETS[id].rarity).toBe(PENGUINS[id].rarity);
  });

  it.each(Object.keys(EFFECT) as ClassicId[])('%s 的能力確實生效', (id) => EFFECT[id]());

  it('帶對搭檔時總分增加 5%，混搭沒有', () => {
    for (const id of PENGUIN_IDS) expect(buildStats({ penguin: id, pet: id }).finalScore).toBeCloseTo(1.05);
    expect(buildStats({ penguin: 'bobo', pet: 'star' }).finalScore).toBe(1);
    expect(buildStats({ penguin: 'bobo' }).finalScore).toBe(1);
  });

  it('滿級時體力仍會遞減', () => {
    for (const id of PET_IDS) {
      const sim = arena(id, 10);
      sim.skills.petActive = 1;
      expect(sim.skills.drain, id).toBeGreaterThanOrEqual(0.2);
    }
  });
});
