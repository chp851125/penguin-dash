import { describe, expect, it } from 'vitest';
import { buildStats } from '../src/core/loadout';
import { PENGUIN_IDS } from '../src/core/penguins';
import { PET_IDS, PETS, type PetId } from '../src/core/pets';
import type { Sim } from '../src/core/sim';
import { BASE_STATS, type Stats } from '../src/core/stats';
import { block, emptySim, give, has, run } from './arena';

/** 小波的體力加成和這裡的測試無關，拿掉以便和基準比較 */
const arena = (pet: PetId): Sim => emptySim({ ...buildStats({ penguin: 'bobo', pet }), hpMax: 100 });
const both = <T>(pet: PetId, act: (sim: Sim) => T): [T, T] => [act(arena(pet)), act(emptySim())];

const EFFECT: Record<PetId, () => void> = {
  bunny: () => {
    const [a, b] = both('bunny', (sim) => {
      run(sim, 9.2);
      return sim.items.filter((i) => i.kind === 'bigJelly').length;
    });
    expect(a - b).toBe(1);
  },
  sheep: () => {
    const [a, b] = both('sheep', (sim) => {
      run(sim, 10);
      return 100 - sim.hp;
    });
    expect(a).toBeCloseTo(b * 0.9, 1);
  },
  mouse: () => {
    const [a, b] = both('mouse', (sim) => {
      sim.items = Array.from({ length: 2000 }, (_, id) => ({ id, kind: 'jelly' as const, x: sim.x + 10, h: 40 }));
      run(sim, 0.1);
      return sim.coins;
    });
    expect(b).toBe(0);
    expect(a).toBeGreaterThan(70);
    expect(a).toBeLessThan(180);
  },
  turtle: () => {
    const [a, b] = both('turtle', (sim) => {
      sim.pits = [{ id: 1, x: sim.x + 10, w: 600 }];
      const events = run(sim, 1);
      expect(has(events, 'fall')).toBe(true);
      return sim.hp;
    });
    expect(a - b).toBeCloseTo(13, 1);
  },
  berry: () => {
    const sim = arena('berry');
    run(sim, 19.8);
    sim.items = Array.from({ length: 12 }, (_, id) => ({ id, kind: 'jelly' as const, x: sim.x + 400 + id * 44, h: 40 }));
    expect(has(run(sim, 0.5), 'auto')).toBe(true);
    const potions = sim.items.filter((i) => i.kind === 'potion');
    expect(potions).toHaveLength(3);
    const before = sim.hp;
    sim.items = potions.map((it) => ({ ...it, x: sim.x + 5, h: 40 }));
    run(sim, 0.05);
    expect(sim.hp - before).toBeGreaterThan(5.5);
  },
  dog: () => {
    const sim = arena('dog');
    run(sim, 24.2);
    const before = sim.hp;
    const sodas = sim.items.filter((i) => i.kind === 'miniSoda');
    expect(sodas).toHaveLength(1);
    sim.items = [{ ...sodas[0], x: sim.x + 5, h: 40 }];
    run(sim, 0.1);
    expect(sim.hp - before).toBeGreaterThan(7);
  },
  bird: () => {
    const [a, b] = both('bird', (sim) => {
      give(sim, 'giant');
      return sim.giant;
    });
    expect(a - b).toBeCloseTo(1.5, 1);
  },
  jellyfish: () => {
    const [a, b] = both('jellyfish', (sim) => {
      sim.items = [{ id: 1, kind: 'jelly', x: sim.x + 150, h: 125 }, { id: 2, kind: 'coin', x: sim.x + 150, h: 125 }];
      run(sim, 1);
      return [sim.score, sim.coins];
    });
    expect([a, b]).toEqual([[10, 0], [0, 0]]);
  },
  dragon: () => {
    const [a, b] = both('dragon', (sim) => {
      run(sim, 19.8);
      block(sim, 'tall', 500);
      return has(run(sim, 0.5), 'break');
    });
    expect([a, b]).toEqual([true, false]);
  },
  fox: () => {
    const [a, b] = both('fox', (sim) => {
      for (let i = 0; i < 4; i++) give(sim, 'star');
      return sim.bonus > 0;
    });
    expect([a, b]).toEqual([true, false]);
  },
  cat: () => {
    const sim = arena('cat');
    for (let i = 0; i < 5; i++) give(sim, 'star');
    expect(sim.bonus).toBeGreaterThan(10);
    const before = sim.score;
    sim.items = [{ id: 1, kind: 'jelly', x: sim.x + 10, h: sim.body.h + 40 }];
    run(sim, 0.05);
    expect(sim.score - before).toBe(15);
  },
};

const changed = (stats: Stats): string => Object.entries(stats).filter(([k, v]) => v !== BASE_STATS[k as keyof Stats]).map(([k]) => k).join();

describe('寵物', () => {
  it('共 11 種，名稱、說明與能力都不重複，也和企鵝不同', () => {
    expect(PET_IDS).toHaveLength(11);
    expect(new Set(PET_IDS.map((id) => PETS[id].name)).size).toBe(11);
    expect(new Set(PET_IDS.map((id) => PETS[id].note(1))).size).toBe(11);
    const pets = PET_IDS.map((id) => {
      const stats = { ...BASE_STATS };
      PETS[id].apply(stats, 1);
      return changed(stats);
    });
    expect(new Set([...pets, ...PENGUIN_IDS.map((penguin) => changed(buildStats({ penguin })))]).size).toBe(22);
  });

  it.each(PET_IDS)('%s 的能力確實生效', (id) => EFFECT[id]());

  it('帶對搭檔時總分增加 5%，混搭沒有', () => {
    expect(buildStats({ penguin: 'strawberry', pet: 'berry' }).finalScore).toBeCloseTo(1.05);
    expect(buildStats({ penguin: 'bobo', pet: 'berry' }).finalScore).toBe(1);
    expect(buildStats({ penguin: 'strawberry', pet: 'bunny' }).finalScore).toBe(1);
  });

  it('滿級時數值仍合理', () => {
    for (const pet of PET_IDS) {
      const s = buildStats({ penguin: 'lemon', level: 10, pet, petLevel: 10 });
      expect(s.fallDamage, pet).toBeGreaterThanOrEqual(0);
      expect(s.drain, pet).toBeGreaterThan(0.5);
    }
  });
});
