import { describe, expect, it } from 'vitest';
import { buildStats } from '../src/core/loadout';
import { PENGUIN_IDS, PENGUINS, type ClassicId } from '../src/core/penguins';
import type { Sim, SimEvent } from '../src/core/sim';
import { FLOWER_GAP, SKILL } from '../src/core/skills';
import { block, emptySim, give, has, run } from './arena';

const arena = (id: ClassicId, level = 1): Sim => {
  const sim = emptySim(buildStats({ penguin: id, level }));
  sim.hp = 1000;
  return sim;
};
const wait = (sim: Sim, id: ClassicId, extra = 0.2): SimEvent[] => run(sim, (SKILL[id].every ?? 0) + extra);
const specials = (sim: Sim): number => sim.items.filter((i) => i.kind === 'special').length;
const snacks = (sim: Sim, count = 12): void => {
  sim.items = Array.from({ length: count }, (_, i) => ({ id: 5000 + i, kind: 'jelly' as const, x: sim.x + 200 + i * 40, h: 40 }));
};

/** 飛行類：期間不怕障礙與坑洞，結束後安全落地 */
const flies = (id: ClassicId): void => {
  const sim = arena(id);
  wait(sim, id);
  expect(sim.skills.flying).toBe(true);
  sim.obstacles = [300, 700, 1100].map((d, i) => ({ id: 9000 + i, kind: 'hang' as const, x: sim.x + d, stretch: 1, broken: false }));
  sim.pits = [{ id: 9100, x: sim.x + 200, w: 1500 }];
  const before = sim.score;
  const events = run(sim, (SKILL[id].time ?? 0) + 2, { held: false });
  expect(has(events, 'hit') || has(events, 'fall')).toBe(false);
  expect(has(events, 'land')).toBe(true);
  if (id === 'star') expect(sim.score - before).toBeGreaterThan(SKILL.star.score * 20);
  if (id === 'rainbow') expect(events.filter((e) => e.type === 'break')).toHaveLength(3);
};

const EFFECT: Record<ClassicId, () => void> = {
  bobo: () => {
    expect(emptySim(buildStats({ penguin: 'bobo' })).hp).toBeCloseTo(106 * 1.15);
    const sim = arena('bobo');
    wait(sim, 'bobo');
    block(sim, 'low');
    expect(has(run(sim, 1), 'break')).toBe(true);
  },
  peach: () => {
    const sim = arena('peach');
    run(sim, 25.9);
    block(sim, 'tall', 500);
    const events = run(sim, 3);
    expect(has(events, 'morph')).toBe(true);
    expect(has(events, 'hit')).toBe(false);
    expect(sim.score).toBeGreaterThan(100);
  },
  mint: () => {
    const sim = arena('mint');
    const near = (): number => sim.items.filter((i) => i.kind === 'coin' && i.x > sim.x + 780 && i.x < sim.x + 1000 && Math.abs(i.h - 130) < 63).length;
    while (sim.x < FLOWER_GAP - 10) run(sim, 0.02);
    sim.items = [];
    // 高的那枚才是技能送的，路上本來就有貼地的
    const big = (): number => sim.items.filter((i) => i.kind === 'bigCoin' && i.h > 60).length;
    while (!big()) run(sim, 0.02);
    expect(near()).toBe(6);
    expect(big()).toBe(1);
  },
  lemon: () => {
    const sim = arena('lemon');
    wait(sim, 'lemon');
    expect(sim.shield).toBe(true);
    sim.obstacles = [200, 500, 700].map((d, i) => ({ id: 9000 + i, kind: 'low' as const, x: sim.x + d, stretch: 1, broken: false }));
    const events = run(sim, 1);
    expect(has(events, 'block')).toBe(true);
    expect(sim.obstacles.every((o) => o.broken)).toBe(true);
  },
  strawberry: () => {
    const sim = arena('strawberry');
    give(sim, 'special');
    expect(sim.score).toBeCloseTo(13);
  },
  grape: () => {
    const sim = arena('grape');
    wait(sim, 'grape');
    sim.items = [];
    const before = sim.score;
    block(sim, 'tall');
    const events = run(sim, 1);
    expect(has(events, 'hit')).toBe(false);
    expect(events.filter((e) => e.type === 'dodge')).toEqual([{ type: 'dodge', points: 90 }]);
    expect(sim.score - before).toBeGreaterThanOrEqual(90);
  },
  sea: () => {
    const sim = arena('sea');
    run(sim, 24.9);
    block(sim, 'tall', 600);
    run(sim, 0.3);
    expect(sim.obstacles[0].broken).toBe(true);
    expect(specials(sim)).toBe(3);
  },
  caramel: () => flies('caramel'),
  cotton: () => {
    const sim = arena('cotton');
    run(sim, 6.5 * 4 + 0.5);
    expect(sim.items.some((i) => i.kind === 'heart')).toBe(false);
    run(sim, 6.5);
    expect(sim.items.some((i) => i.kind === 'heart')).toBe(true);
    const before = sim.score;
    give(sim, 'heart');
    expect(sim.score - before).toBe(400);
  },
  melon: () => {
    const sim = arena('melon');
    wait(sim, 'melon');
    sim.items = [];
    sim.advance(1 / 60, { jump: true, slide: false });
    expect(specials(sim)).toBe(2);
  },
  matcha: () => {
    const sim = arena('matcha');
    wait(sim, 'matcha');
    sim.advance(1 / 60, { jump: true, slide: false });
    run(sim, 0.1);
    expect(specials(sim)).toBe(0);
    sim.advance(1 / 60, { jump: true, slide: false });
    expect(specials(sim)).toBe(7);
  },
  sakura: () => flies('sakura'),
  popcorn: () => {
    const sim = arena('popcorn');
    run(sim, 9.9);
    snacks(sim);
    block(sim, 'low', 400);
    run(sim, 0.2);
    expect(sim.obstacles[0].broken).toBe(true);
    expect(specials(sim)).toBeGreaterThan(10);
  },
  cocoa: () => {
    const sim = arena('cocoa');
    give(sim, 'soda');
    snacks(sim);
    run(sim, 0.05);
    expect(specials(sim)).toBeGreaterThan(8);
  },
  star: () => flies('star'),
  rainbow: () => flies('rainbow'),
};

describe('企鵝', () => {
  it('共 60 種，名稱、說明與技能都不重複', () => {
    expect(PENGUIN_IDS).toHaveLength(140);
    expect(new Set(PENGUIN_IDS.map((id) => PENGUINS[id].name)).size).toBe(140);
    expect(new Set(PENGUIN_IDS.map((id) => PENGUINS[id].note(1))).size).toBe(140);
    for (const id of PENGUIN_IDS) expect(buildStats({ penguin: id }).skill?.id).toBe(id);
  });

  const CLASSICS = Object.keys(EFFECT) as ClassicId[];
  it.each(CLASSICS)('%s 的技能確實生效', (id) => EFFECT[id]());

  it('升級後技能點心更值錢', () => {
    for (const id of CLASSICS.filter((p) => SKILL[p].score)) expect(arena(id, 10).skills.points, id).toBeGreaterThan(arena(id).skills.points);
  });

  it('飛行中集滿星星，會改成獎勵時間', () => {
    const sim = arena('rainbow');
    wait(sim, 'rainbow');
    sim.stars = 4;
    sim.items = [{ id: 1, kind: 'star', x: sim.x + 10, h: sim.body.h + 40 }];
    run(sim, 0.1);
    expect(sim.bonus).toBeGreaterThan(0);
    expect(sim.skills.flying).toBe(false);
  });
});
