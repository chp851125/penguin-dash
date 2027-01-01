import { MAX_LEVEL } from '../src/core/penguins';
import { describe, expect, it } from 'vitest';
import { buildStats, statsFor } from '../src/core/loadout';
import { MAPS } from '../src/core/maps';
import { newSave, parseSave } from '../src/core/save';
import type { Sim } from '../src/core/sim';
import { BASE_STATS } from '../src/core/stats';
import { TREASURE_IDS, TREASURES, type TreasureId } from '../src/core/treasures';
import { buyTreasure, toggleTreasure, upgrade, upgradeCost } from '../src/core/upgrade';
import { block, emptySim, give, has, run } from './arena';

/** 有帶與沒帶寶物各跑一次 */
const both = (id: TreasureId, act: (sim: Sim) => number): [number, number] => [
  act(emptySim(buildStats({ penguin: 'bobo', treasures: [[id, 1]] }))),
  act(emptySim(buildStats({ penguin: 'bobo' }))),
];
/** 測試場地（1 顆星）撞一下扣多少體力 */
const PAIN = BASE_STATS.hitDamage * MAPS[0].sting;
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
    expect(a - b).toBeCloseTo(PAIN * 0.2);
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
  spring: () => {
    // 連按四下：只會多跳一次，馬上再跳就沒有第三跳
    const jumps = (sim: Sim): number => {
      let n = 0;
      for (let i = 0; i < 4; i++) {
        n += run(sim, 1 / 60, { jump: true }).filter((e) => e.type === 'jump').length;
        run(sim, 0.15);
      }
      run(sim, 2);
      return n;
    };
    const [a, b] = both('spring', jumps);
    expect([a, b]).toEqual([3, 2]);
    const sim = emptySim(buildStats({ penguin: 'bobo', treasures: [['spring', 1]] }));
    expect([jumps(sim), jumps(sim)]).toEqual([3, 2]);
  },
  cape: () => {
    const [a, b] = both('cape', (sim) => {
      run(sim, 1 / 60, { jump: true });
      run(sim, 0.25);
      run(sim, 1 / 60, { jump: true });
      run(sim, 0.75, { held: true });
      return sim.body.h;
    });
    expect(a).toBeGreaterThan(b + 40);
  },
  firstaid: () => {
    const [a, b] = both('firstaid', (sim) => ((sim.hp = 60), block(sim, 'low'), run(sim, 12), sim.hp));
    expect(a - b).toBeCloseTo(PAIN * 0.25, 0);
  },
  hardhat: () => {
    const [a, b] = both('hardhat', (sim) => (block(sim, 'hang'), run(sim, 0.8), sim.hp));
    expect(a - b).toBeCloseTo(PAIN * 0.45, 1);
    expect(both('hardhat', (sim) => (block(sim, 'low'), run(sim, 0.8), sim.hp)).reduce((x, y) => x - y)).toBeCloseTo(0);
  },
  kneepad: () => {
    const [a, b] = both('kneepad', (sim) => (block(sim, 'low'), run(sim, 0.8), sim.hp));
    expect(a - b).toBeCloseTo(PAIN * 0.35, 1);
  },
  boots: () => {
    // 從敵人正上方落下
    const [a, b] = both('boots', (sim) => {
      Object.assign(sim.body, { h: 120, v: -200, grounded: false, jumps: 1 });
      block(sim, 'bob', 60);
      return Number(has(run(sim, 0.5), 'break'));
    });
    expect([a, b]).toEqual([1, 0]);
  },
  lifebuoy: () => {
    const fall = (sim: Sim): number => ((sim.pits = [{ id: 1, x: sim.x + 30, w: 400 }]), run(sim, 0.8), sim.hp);
    const [a, b] = both('lifebuoy', fall);
    expect(a > 70 && b === 0).toBe(true);
    // 和小雨傘一起帶就能救兩次
    const sim = emptySim(buildStats({ penguin: 'bobo', treasures: [['parachute', 1], ['lifebuoy', 1]] }));
    for (const over of [false, false, true]) {
      fall(sim);
      expect(sim.over).toBe(over);
      if (!over) run(sim, 3);
    }
  },
  bracelet: () => {
    const [a, b] = both('bracelet', (sim) => { for (let i = 0; i < 33; i++) { sim.hp = 100; run(sim, 1); } return Number(sim.shield); });
    expect([a, b]).toEqual([1, 0]);
  },
  shrink: () => {
    // 只擦到一點邊
    const [a, b] = both('shrink', (sim) => {
      Object.assign(sim.body, { h: 49, v: 0, grounded: true });
      sim.platforms = [{ id: 1, x: sim.x - 100, h: 49, w: 900 }];
      block(sim, 'low', 100);
      return Number(has(run(sim, 0.6), 'hit'));
    });
    expect([a, b]).toEqual([0, 1]);
  },
  softsole: () => {
    const [a, b] = both('softsole', (sim) => {
      sim.pits = [{ id: 1, x: sim.x + 2, w: 900 }];
      run(sim, 0.12);
      return run(sim, 1 / 60, { jump: true }).filter((e) => e.type === 'jump' && e.stage === 1).length;
    });
    expect([a, b]).toEqual([1, 0]);
  },
  stopwatch: () => {
    const [a, b] = both('stopwatch', (sim) => (block(sim, 'low'), run(sim, 0.8), sim.speed));
    expect(a / b).toBeCloseTo(0.7, 1);
  },
  cannon: () => {
    const [a, b] = both('cannon', (sim) => {
      block(sim, 'low');
      sim.obstacles.push({ id: 9997, kind: 'low', x: sim.x + 500, stretch: 1, broken: false });
      return Number(has(run(sim, 0.8), 'break'));
    });
    expect([a, b]).toEqual([1, 0]);
  },
  lantern: () => {
    expect(both('lantern', (sim) => sim.stats.sight)).toEqual([0.35, 0]);
  },
  bell: () => {
    const [a, b] = both('bell', (sim) => ((sim.calm = 80), give(sim, 'bigJelly'), sim.score));
    expect(a / b).toBeCloseTo(1.3);
    // 受傷就歸零
    const sim = emptySim(buildStats({ penguin: 'bobo', treasures: [['bell', 1]] }));
    sim.calm = 80;
    block(sim, 'low');
    run(sim, 0.8);
    expect(sim.calm).toBeLessThan(1);
  },
  badge: () => {
    const [a, b] = both('badge', (sim) => ((sim.x = 9990), run(sim, 0.2), sim.score));
    expect(a - b).toBe(500);
  },
  climber: () => {
    const high = (sim: Sim): number => {
      Object.assign(sim.body, { h: 150, v: 0, grounded: false });
      sim.items = [{ id: 1, kind: 'bigJelly', x: sim.x + 5, h: 170 }];
      run(sim, 0.05);
      return sim.score;
    };
    const [a, b] = both('climber', high);
    expect(a / b).toBeCloseTo(1.18);
  },
  wallet: () => {
    const [a, b] = both('wallet', (sim) => (give(sim, 'coin'), sim.score));
    expect(a - b).toBe(6);
  },
  ribbon: () => {
    const [a, b] = both('ribbon', (sim) => ((sim.stars = 4), give(sim, 'star'), (sim.score = 0), (sim.items = [{ id: 1, kind: 'bigJelly', x: sim.x + 5, h: sim.body.h + 40 }]), run(sim, 0.05), sim.score));
    expect(a / b).toBeCloseTo(1.3);
  },
  lunchbox: () => {
    const [a, b] = both('lunchbox', (sim) => ((sim.hp = 50), (sim.items = Array.from({ length: 60 }, (_, id) => ({ id, kind: 'jelly' as const, x: sim.x + 10, h: 40 }))), run(sim, 0.2), sim.hp));
    expect(a - b).toBeCloseTo(1.2);
  },
  pouch: () => {
    const [a, b] = both('pouch', (sim) => ((sim.hp = 50), give(sim, 'magnet'), sim.hp));
    expect(a - b).toBeCloseTo(2.5);
  },
  satchel: () => {
    const sim = emptySim(buildStats({ penguin: 'bobo', treasures: [['satchel', 1]] }));
    sim.hp = 0.001;
    expect(has(run(sim, 0.05), 'blast')).toBe(true);
    run(sim, 3);
    expect(sim.over).toBe(false);
    expect(has(run(sim, 0.8), 'over')).toBe(true);
  },
};

describe('寶物與升級', () => {
  it.each(TREASURE_IDS)('%s 的效果確實生效', (id) => EFFECT[id]());

  it('購買扣金幣、不能重複買、最多帶 3 件', () => {
    const save = { ...newSave(), coins: 599 };
    expect(buyTreasure(save, 'charm')).toBe(false);
    save.coins = 5000;
    for (const id of ['charm', 'spoon', 'honey', 'candy'] as const) expect(buyTreasure(save, id)).toBe(true);
    expect(buyTreasure(save, 'charm')).toBe(false);
    expect(save.coins).toBe(5000 - 600 - 1000 - 800 - 700);
    expect(save.equipped).toEqual(['charm', 'spoon', 'honey']);
    toggleTreasure(save, 'candy');
    expect(save.equipped).toEqual(['spoon', 'honey', 'candy']);
    toggleTreasure(save, 'feather');
    expect(save.equipped).toEqual(['spoon', 'honey', 'candy']);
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
    expect(new Set(TREASURE_IDS.map((id) => TREASURES[id].note(1))).size).toBe(46);
  });
});
