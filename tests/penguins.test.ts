import { describe, expect, it } from 'vitest';
import { buildStats } from '../src/core/loadout';
import { PENGUIN_IDS, PENGUINS, type PenguinId } from '../src/core/penguins';
import { BASE_STATS } from '../src/core/stats';
import { block, emptySim, has, run } from './arena';

const arena = (id: PenguinId): ReturnType<typeof emptySim> => emptySim(buildStats({ penguin: id }));
const base = (): ReturnType<typeof emptySim> => emptySim();
const jelly = (sim: ReturnType<typeof emptySim>, kind: 'jelly' | 'bigCoin'): void => {
  sim.items = [{ id: 1, kind, x: sim.x + 40, h: 40 }];
};

/** 每種能力實際跑一次，和沒有能力的情況比較 */
const EFFECT: Record<PenguinId, () => void> = {
  bobo: () => expect(arena('bobo').hp).toBeCloseTo(115),
  peach: () => {
    const [a, b] = [arena('peach'), base()].map((sim) => {
      jelly(sim, 'jelly');
      run(sim, 0.3);
      return sim.score;
    });
    expect(a).toBeCloseTo(b * 1.2);
  },
  mint: () => {
    const sim = arena('mint');
    run(sim, 1, { slide: true });
    expect(sim.score).toBeGreaterThan(110);
  },
  lemon: () => {
    const [a, b] = [arena('lemon'), base()].map((sim) => {
      block(sim, 'low');
      run(sim, 1);
      return sim.hp;
    });
    expect(a - b).toBeCloseTo(14 * 0.35, 1);
  },
  strawberry: () => {
    const [a, b] = [arena('strawberry'), base()].map((sim) => {
      jelly(sim, 'jelly');
      run(sim, 0.3);
      return sim.score;
    });
    expect(a - b).toBeCloseTo(3);
  },
  grape: () => {
    const sim = arena('grape');
    run(sim, 15);
    expect(sim.magnet).toBe(0);
    run(sim, 1.5);
    expect(sim.magnet).toBeGreaterThan(3);
  },
  sea: () => {
    const count = (sim: ReturnType<typeof emptySim>): number => {
      let n = 0;
      for (let i = 0; i < 4; i++) {
        sim.advance(1 / 60, { jump: true, slide: false });
        n += sim.events.filter((e) => e.type === 'jump').length;
        run(sim, 0.12);
      }
      return n;
    };
    const sim = arena('sea');
    expect([count(sim), count(base())]).toEqual([3, 2]);
    expect(sim.score).toBe(150);
  },
  caramel: () => {
    const sim = arena('caramel');
    jelly(sim, 'bigCoin');
    run(sim, 0.3);
    expect(sim.earned).toBe(15);
  },
  matcha: () => {
    const sim = arena('matcha');
    run(sim, 21);
    expect(sim.size).toBe(1);
    run(sim, 1.5);
    expect(sim.size).toBe(2);
  },
  sakura: () => {
    const sim = arena('sakura');
    run(sim, 19);
    expect(sim.shield).toBe(false);
    run(sim, 1.5);
    expect(sim.shield).toBe(true);
  },
  star: () => {
    const sim = arena('star');
    sim.hp = 0.01;
    expect(has(run(sim, 0.1), 'revive')).toBe(true);
    expect(sim.hp).toBeGreaterThan(39);
    sim.hp = 0.01;
    expect(has(run(sim, 0.1), 'over')).toBe(true);
  },
};

describe('企鵝', () => {
  it('共 11 種，名稱、說明與能力都不重複', () => {
    expect(PENGUIN_IDS).toHaveLength(11);
    for (const pick of [
      (id: PenguinId) => PENGUINS[id].name,
      (id: PenguinId) => PENGUINS[id].note(1),
      // 每隻改動的欄位組合都不同
      (id: PenguinId) => Object.entries(buildStats({ penguin: id })).filter(([k, v]) => v !== BASE_STATS[k as keyof typeof BASE_STATS]).map(([k]) => k).join(),
    ]) expect(new Set(PENGUIN_IDS.map(pick)).size).toBe(11);
  });

  it.each(PENGUIN_IDS)('%s 的能力確實生效', (id) => EFFECT[id]());

  it('升級後能力更強', () => {
    for (const id of PENGUIN_IDS) expect(buildStats({ penguin: id, level: 10 }), id).not.toEqual(buildStats({ penguin: id, level: 1 }));
    expect(buildStats({ penguin: 'lemon', level: 10 }).hitDamage).toBeGreaterThan(0);
  });
});
