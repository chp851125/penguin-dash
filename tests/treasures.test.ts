import { MAX_LEVEL } from '../src/core/penguins';
import { describe, expect, it } from 'vitest';
import { buildStats, statsFor } from '../src/core/loadout';
import { newSave, parseSave } from '../src/core/save';
import type { Sim } from '../src/core/sim';
import { TREASURE_IDS, TREASURES, type TreasureId } from '../src/core/treasures';
import { buyTreasure, toggleTreasure, upgrade, upgradeCost } from '../src/core/upgrade';
import { block, emptySim, give, has, run } from './arena';

/** 有帶與沒帶寶物各跑一次 */
const both = (id: TreasureId, act: (sim: Sim) => number): [number, number] => [
  act(emptySim(buildStats({ penguin: 'bobo', treasures: [[id, 1]] }))),
  act(emptySim(buildStats({ penguin: 'bobo' }))),
];
const smash = (sim: Sim): number => {
  give(sim, 'giant');
  const before = sim.score;
  block(sim, 'low');
  run(sim, 1);
  return sim.score - before;
};
const EFFECT: Record<TreasureId, () => void> = {
  feather: () => {
    const [a, b] = both('feather', (sim) => (run(sim, 2), sim.dash));
    expect(a > 0 && b === 0).toBe(true);
  },
  charm: () => {
    const [a, b] = both('charm', (sim) => (block(sim, 'low'), run(sim, 0.8), sim.invincible));
    expect(a - b).toBeCloseTo(0.6);
  },
  spoon: () => {
    const [a, b] = both('spoon', (sim) => ((sim.coins = 100), sim.reward));
    expect([a, b]).toEqual([110, 100]);
  },
  honey: () => {
    const [a, b] = both('honey', (sim) => ((sim.hp = 50), give(sim, 'soda'), sim.hp));
    expect(a - b).toBeCloseTo(3.6);
  },
  cookie: () => {
    const [a, b] = both('cookie', smash);
    expect(a - b).toBeCloseTo(120);
  },
  candy: () => {
    const [a, b] = both('candy', (sim) => {
      run(sim, 0.03, { jump: true });
      run(sim, 0.2);
      run(sim, 0.03, { jump: true });
      return sim.score;
    });
    expect(a - b).toBe(60);
  },
  clover: () => {
    const [a, b] = both('clover', (sim) => ((sim.score = 1000), sim.total));
    expect([a, b]).toEqual([1060, 1000]);
  },
  warmer: () => {
    const [a, b] = both('warmer', (sim) => ((sim.hp = 20), run(sim, 3), 20 - sim.hp));
    expect(a).toBeCloseTo(b * 0.7, 1);
  },
  backpack: () => {
    const [a, b] = both('backpack', (sim) => sim.hp);
    expect(a / b).toBeCloseTo(1.08);
  },
  helmet: () => {
    const [a, b] = both('helmet', (sim) => (block(sim, 'low'), run(sim, 0.8), sim.hp));
    expect(a - b).toBeCloseTo(4.4);
  },
  parachute: () => {
    const fall = (sim: Sim): number => ((sim.pits = [{ id: 1, x: sim.x + 30, w: 400 }]), run(sim, 0.8), sim.hp);
    const [a, b] = both('parachute', fall);
    expect(a).toBeGreaterThan(95);
    expect(b).toBe(0);
    // 每場只能用一次
    const sim = emptySim(buildStats({ penguin: 'bobo', treasures: [['parachute', 1]] }));
    fall(sim);
    run(sim, 3);
    expect(sim.over).toBe(false);
    fall(sim);
    expect(sim.over && sim.fallen).toBe(true);
  },
  skateboard: () => {
    const [a, b] = both('skateboard', (sim) => (run(sim, 1, { slide: true }), sim.score));
    expect(a - b).toBeCloseTo(45, -1);
  },
  sneakers: () => {
    const [a, b] = both('sneakers', (sim) => ((sim.x = 10000), sim.total));
    expect([a, b]).toEqual([1250, 1000]);
  },
  wristband: () => {
    const [a, b] = both('wristband', (sim) => ((sim.x = 4990), (sim.hp = 50), run(sim, 0.2), sim.hp));
    expect(a - b).toBeCloseTo(2);
  },
  album: () => {
    const [a, b] = both('album', (sim) => (give(sim, 'bigJelly'), sim.score));
    expect([a, b].map(Math.round)).toEqual([110, 100]);
  },
  piggy: () => {
    const [a, b] = both('piggy', (sim) => (give(sim, 'bigCoin'), sim.earned));
    expect([a, b]).toEqual([12, 10]);
  },
  hourglass: () => {
    const [a, b] = both('hourglass', (sim) => (give(sim, 'magnet'), sim.magnet));
    expect(a - b).toBeCloseTo(7 * 0.25);
  },
  starjar: () => {
    const [a, b] = both('starjar', (sim) => (give(sim, 'star'), sim.score));
    expect(a - b).toBe(120);
  },
  baton: () => {
    const stats = (on: boolean) => buildStats({ penguin: 'mint', treasures: on ? [['baton', 1]] : [] });
    const [a, b] = [true, false].map((on) => {
      const sim = emptySim(stats(on), stats(on));
      sim.hp = 0.001;
      run(sim, 0.02);
      return sim.hp;
    });
    expect(a - b).toBeCloseTo(15, 0);
  },
  pillow: () => {
    const [a, b] = both('pillow', (sim) => { const { hp } = sim; run(sim, 3); return hp - sim.hp; });
    expect(a / b).toBeCloseTo(0.94);
  },
  telescope: () => {
    const [a, b] = both('telescope', (sim) => ((sim.stars = 4), give(sim, 'star'), sim.bonus));
    expect(a - b).toBeCloseTo(1.5);
  },
  crystal: () => {
    const [a, b] = both('crystal', (sim) => (block(sim, 'low'), run(sim, 0.8), sim.score));
    expect(a - b).toBe(300);
  },
  magnetpin: () => {
    const [a, b] = both('magnetpin', (sim) => ((sim.items = [{ id: 1, kind: 'jelly', x: sim.x + 60, h: 120 }]), run(sim, 0.4), sim.score));
    expect([a, b]).toEqual([10, 0]);
  },
  conductor: () => {
    const [a, b] = both('conductor', (sim) => (run(sim, 5), sim.skills.progress));
    expect(a / b).toBeCloseTo(1.08);
  },
  tumbler: () => {
    const sim = emptySim(buildStats({ penguin: 'bobo', treasures: [['tumbler', 1]] }));
    sim.hp = 0.001;
    expect(has(run(sim, 0.05), 'revive')).toBe(true);
    expect(sim.hp).toBeGreaterThan(11);
    sim.hp = 0.001;
    expect(has(run(sim, 0.05), 'over')).toBe(true);
  },
};

describe('寶物與升級', () => {
  it.each(TREASURE_IDS)('%s 的效果確實生效', (id) => EFFECT[id]());

  it('購買扣金幣、不能重複買、最多帶 2 件', () => {
    const save = { ...newSave(), coins: 599 };
    expect(buyTreasure(save, 'charm')).toBe(false);
    save.coins = 5000;
    for (const id of ['charm', 'spoon', 'honey'] as const) expect(buyTreasure(save, id)).toBe(true);
    expect(buyTreasure(save, 'charm')).toBe(false);
    expect(save.coins).toBe(5000 - 600 - 1000 - 800);
    expect(save.equipped).toEqual(['charm', 'spoon']);
    toggleTreasure(save, 'honey');
    expect(save.equipped).toEqual(['spoon', 'honey']);
    toggleTreasure(save, 'feather');
    expect(save.equipped).toEqual(['spoon', 'honey']);
    expect(parseSave(JSON.parse(JSON.stringify(save)))).toEqual(save);
  });

  it('升級花費正確，材料不夠不扣，滿級就停', () => {
    const save = { ...newSave(), coins: 100, crumbs: 4 };
    expect(upgradeCost(save, 'penguin', 'bobo')).toEqual({ coins: 100, crumbs: 5 });
    expect(upgrade(save, 'penguin', 'bobo')).toBe(false);
    expect([save.coins, save.crumbs]).toEqual([100, 4]);
    save.crumbs = 5;
    expect(upgrade(save, 'penguin', 'bobo')).toBe(true);
    expect([save.coins, save.crumbs, save.penguins.bobo]).toEqual([0, 0, 2]);
    Object.assign(save, { coins: 1e6, crumbs: 1e6 });
    while (upgrade(save, 'penguin', 'bobo'));
    expect(save.penguins.bobo).toBe(MAX_LEVEL);
    expect(upgrade(save, 'penguin', 'star')).toBe(false);
    expect(statsFor(save, 'bobo').hpMax).toBeCloseTo((106 * 1.27) * (1 + 0.15 * 1.54));
  });

  it('早期第 2 版存檔沒有寶物欄位也能讀', () => {
    const { treasures: _t, equipped: _e, ...old } = newSave();
    expect(parseSave(old).equipped).toEqual([]);
    expect(new Set(TREASURE_IDS.map((id) => TREASURES[id].name)).size).toBe(TREASURE_IDS.length);
    expect(new Set(TREASURE_IDS.map((id) => TREASURES[id].note(1))).size).toBe(25);
  });
});
