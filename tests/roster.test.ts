import { describe, expect, it } from 'vitest';
import { buildStats } from '../src/core/loadout';
import { PENGUINS } from '../src/core/penguins';
import { PETS } from '../src/core/pets';
import type { Recipe } from '../src/core/recipes';
import { CAST, CAST_IDS, castOf, type CastId } from '../src/core/roster';
import type { Sim, SimEvent } from '../src/core/sim';
import { emptySim } from './arena';

type Side = 'skill' | 'pet';
const recipeOf = (id: CastId, side: Side): Recipe => (side === 'skill' ? castOf(id)!.skill : castOf(id)!.pet.skill);
const arena = (id: CastId, side: Side, level = 1): Sim => {
  const stats = buildStats({ penguin: id, level, pet: id, petLevel: level });
  return emptySim({ ...stats, [side === 'skill' ? 'petSkill' : 'skill']: null });
};

/** 前方擺好障礙與點心，並給足發動條件，直到技能發動 */
function trigger(sim: Sim, side: Side, r: Recipe): SimEvent[] {
  for (let i = 0; i < 60 * 60; i++) {
    sim.hp = 50;
    sim.obstacles = [300, 500, 650, 750, 850].map((d, n) => ({ id: 9000 + n, kind: 'low' as const, x: sim.x + d, stretch: 1, broken: false }));
    sim.items = Array.from({ length: 20 }, (_, n) => ({ id: 5000 + n, kind: 'jelly' as const, x: sim.x + 200 + n * 40, h: 250 }));
    if (r.on === 'snack') sim.items.push({ id: 1, kind: 'jelly', x: sim.x, h: 30 });
    if (r.on === 'coin') sim.items.push({ id: 1, kind: 'coin', x: sim.x, h: 30 });
    if (r.on === 'set') sim.items.push({ id: 1, kind: 'rune', x: sim.x, h: 30 });
    if (r.on === 'hurt') sim.skills.onHit();
    if (r.on === 'break') sim.smash(sim.obstacles[4], true);
    const jump = (r.on === 'jump' || r.on === 'double') && (sim.body.grounded || (sim.body.jumps === 1 && sim.body.v < 200));
    sim.advance(1 / 60, { jump, slide: r.on === 'slide' });
    if (sim.events.some((e) => e.type === side)) return sim.events;
  }
  throw new Error('一分鐘內沒有發動');
}

const check = (id: CastId, side: Side): void => {
  const r = recipeOf(id, side);
  const sim = arena(id, side);
  trigger(sim, side, r);
  const treat = side === 'skill' ? 'special' : 'petTreat';
  const treats = sim.items.filter((i) => i.kind === treat).length;
  const broken = sim.obstacles.filter((o) => o.broken).length;
  const made = (r.morph ?? 0) * 3 + (r.swap ?? 0) + (r.rain?.[1] ?? 0);
  expect(treats).toBeGreaterThanOrEqual(made);
  expect(broken).toBeGreaterThanOrEqual((r.morph ?? 0) + (r.smash ?? 0));
  if (r.heal) expect(sim.hp).toBeGreaterThan(50 + r.heal - 0.2);
  if (r.dash) expect(sim.dash).toBeGreaterThan(r.dash - 0.1);
  if (r.giant) expect(sim.giant).toBeGreaterThan(r.giant - 0.1);
  if (r.magnet) expect(sim.magnet).toBeGreaterThan(r.magnet - 0.1);
  if (r.shield) expect(sim.shield).toBe(true);
  if (r.wipe) expect(sim.obstacles.every((o) => o.broken)).toBe(true);
  if (r.coins) expect(sim.items.filter((i) => i.kind === 'coin').length).toBeGreaterThanOrEqual(r.coins[1]);
  if (r.gifts) expect(sim.items.some((i) => i.kind === r.gifts![0])).toBe(true);
  if (r.evolve) {
    expect(sim.skills.stage).toBe(1);
    expect(sim.skills.points).toBeCloseTo((r.score ?? 0) * (1 + r.evolve));
  }
  if (!r.time) return;

  // 持續期間：站在障礙前面，看有沒有受傷、加分與省體力
  expect(side === 'skill' ? sim.skills.active : sim.skills.petActive).toBeGreaterThan(r.time - 0.1);
  if (r.calm) expect(sim.skills.drain).toBeCloseTo(1 - r.calm);
  sim.giant = 0;
  sim.magnet = 0;
  if (r.chase) return;
  sim.items = r.change ? [{ id: 1, kind: 'jelly', x: sim.x + 600, h: 500 }] : [];
  sim.obstacles = r.mode || r.zap ? [250, 600].map((d, n) => ({ id: 9100 + n, kind: 'low' as const, x: sim.x + d, stretch: 1, broken: false })) : [];
  const before = sim.score;
  const events: SimEvent[] = [];
  const during = (seconds: number): void => {
    for (let t = 0; t < seconds; t += 1 / 60) {
      sim.hp = 50;
      sim.advance(1 / 60, { jump: Boolean(r.bounce) && sim.body.grounded, slide: false });
      events.push(...sim.events);
    }
  };
  during(0.05);
  if (r.change) expect(sim.items[0].kind).toBe(treat);
  during(Math.min(2.2, r.time - 0.4));
  expect(events.some((e) => e.type === 'hit')).toBe(false);
  if (r.boost) {
    const was = sim.score;
    sim.score += 1000;
    during(0.01);
    expect(sim.score - was).toBeGreaterThan(999 * (1 + r.boost));
  }
  if (r.chain) {
    const gain = (): number => {
      const was = sim.score;
      sim.items = [{ id: 1, kind: 'jelly', x: sim.x, h: sim.body.h + 30 }];
      during(0.01);
      return sim.score - was;
    };
    const first = gain();
    expect(gain() - first).toBeGreaterThan(r.chain * 0.9);
  }
  if (r.slash) {
    sim.obstacles = [300, 500, 650].map((d, n) => ({ id: 9200 + n, kind: 'low' as const, x: sim.x + d, stretch: 1, broken: false }));
    sim.skills.onJump(1);
    expect(sim.obstacles.filter((o) => o.broken).length).toBe(r.slash);
  }
  if (r.tick) expect(sim.score - before).toBeGreaterThan(r.tick * 1.5);
  if (r.mode === 'smash' || r.zap) expect(events.filter((e) => e.type === 'break').length).toBe(2);
  if (r.dodge) expect(events.filter((e) => e.type === 'dodge').length).toBe(2);
  if (r.bounce) expect(sim.items.length).toBeGreaterThanOrEqual(r.bounce);
  sim.items = [];
  sim.obstacles = [];
  during(r.time - Math.min(2.2, r.time - 0.4) + 0.2);
  if (r.end?.rain) expect(sim.items.filter((i) => i.kind === treat).length).toBeGreaterThan(0);
  if (r.end?.gifts) expect(events.length && sim.items.some((i) => i.kind === r.end!.gifts![0]) || events.some((e) => e.type === 'pickup' && e.kind === r.end!.gifts![0])).toBe(true);
  if (r.mode) expect(sim.skills.flying).toBe(false);
};

describe('新角色', () => {
  it.each(CAST_IDS)('%s 的技能確實生效', (id) => check(id, 'skill'));
  it.each(CAST_IDS)('%s 的搭檔能力確實生效', (id) => check(id, 'pet'));

  it('技能組合彼此不同，說明的數值都有填上，升級後數值會變', () => {
    const recipes = CAST_IDS.flatMap((id) => [CAST[id].skill, CAST[id].pet.skill].map((r) => JSON.stringify(r)));
    expect(new Set(recipes).size).toBe(CAST_IDS.length * 2);
    for (const id of CAST_IDS) for (const { note } of [PENGUINS[id], PETS[id]]) {
      expect(note(1), id).not.toMatch(/[{}]|NaN| 0 /);
      expect(note(1.54), id).not.toBe(note(1));
    }
  });

  it('擋下撞擊時會反擊', () => {
    for (const id of ['pineapple', 'knight'] as const) {
      const sim = arena(id, 'skill');
      sim.shield = true;
      sim.obstacles = [40, 500, 700].map((d, n) => ({ id: 9000 + n, kind: 'low' as const, x: sim.x + d, stretch: 1, broken: false }));
      for (let i = 0; i < 10; i++) sim.advance(1 / 60, { jump: false, slide: false });
      expect(sim.items.filter((i) => i.kind === 'special').length, id).toBeGreaterThan(10);
      expect(sim.dash > 0 || sim.obstacles.filter((o) => o.broken).length >= 2, id).toBe(true);
    }
  });

  it('連續沒受傷的進度，一受傷就歸零', () => {
    const sim = arena('dino', 'skill');
    for (let i = 0; i < 300; i++) sim.advance(1 / 60, { jump: false, slide: false });
    expect(sim.skills.progress).toBeGreaterThan(0.2);
    sim.skills.onHit();
    expect(sim.skills.progress).toBe(0);
  });

  it('吃夠點心就追上金豬並拿到獎勵，沒追上就讓牠跑掉', () => {
    for (const id of ['goblin', 'agent', 'qilin'] as const) for (const eat of [true, false]) {
      const r = recipeOf(id, 'skill');
      const sim = arena(id, 'skill');
      trigger(sim, 'skill', r);
      const pig = sim.items.find((i) => i.kind === 'runaway')!;
      sim.items = [pig];
      let caught = false;
      // 一格之內增加的金幣數，排除沿路原本就有的
      let [coins, last] = [0, 0];
      for (let i = 0; i < r.time! * 60 + 10 && !caught; i++) {
        sim.hp = 50;
        sim.obstacles = [];
        // 不吃的那一輪把沿路點心清掉
        if (!eat) sim.items = sim.items.filter((n) => n.kind === 'runaway');
        if (eat && i % 10 === 0) sim.items.push({ id: 100 + i, kind: 'jelly', x: sim.x, h: sim.body.h + 30 });
        sim.advance(1 / 60, { jump: false, slide: false });
        caught = sim.events.some((e) => e.type === 'pickup' && e.kind === 'runaway');
        const now = sim.items.filter((n) => n.kind === 'coin').length;
        coins = Math.max(coins, now - last);
        last = now;
      }
      expect(caught, id).toBe(eat);
      expect(coins >= r.end!.coins![1], id).toBe(eat);
      expect(sim.items.some((i) => i.kind === 'runaway'), id).toBe(false);
      sim.advance(1 / 60, { jump: false, slide: false });
      expect(sim.skills.active, id).toBe(0);
    }
  });

  it('收集型技能會自己擺出整組鑰匙，沒收齊就重來', () => {
    const sim = arena('explorer', 'skill');
    const run = (seconds: number): void => {
      for (let i = 0; i < seconds * 60; i++) {
        sim.hp = 50;
        sim.obstacles = [];
        sim.advance(1 / 60, { jump: false, slide: false });
      }
    };
    const runes = (): number => sim.items.filter((i) => i.kind === 'rune').length;
    run(4.2);
    expect(runes()).toBe(3);
    sim.items = [{ id: 1, kind: 'rune', x: sim.x, h: 30 }];
    run(0.1);
    expect(sim.skills.progress).toBeCloseTo(1 / 3);
    run(8);
    expect(sim.skills.progress).toBe(0);
    expect(runes()).toBe(3);
  });

  it('成長型技能最多升 3 階', () => {
    const sim = arena('worldtree', 'skill');
    const r = recipeOf('worldtree', 'skill');
    for (let i = 0; i < 5; i++) trigger(sim, 'skill', r);
    expect(sim.skills.stage).toBe(3);
    expect(sim.skills.points).toBeCloseTo(r.score! * (1 + 3 * r.evolve!));
  });

  it('倒下後變成幽靈再跑幾秒，不會受傷，每場一次', () => {
    for (const [id, side] of [['zombie', 'skill'], ['zombie', 'pet'], ['dream', 'pet']] as const) {
      const sim = arena(id, side);
      sim.hp = 0.001;
      sim.advance(1 / 60, { jump: false, slide: false });
      expect(sim.events.some((e) => e.type === 'revive'), id).toBe(true);
      const start = sim.time;
      let hits = 0;
      while (!sim.over && sim.time < start + 20) {
        sim.obstacles = [{ id: 1, kind: 'low', x: sim.x, stretch: 1, broken: false }];
        sim.advance(1 / 60, { jump: false, slide: false });
        hits += sim.events.filter((e) => e.type === 'hit').length;
      }
      expect(hits, id).toBe(0);
      expect(sim.over, id).toBe(true);
      expect(sim.time - start, id).toBeCloseTo(recipeOf(id, side).haunt!, 0);
    }
  });

  it('復活能力每場只有一次', () => {
    for (const side of ['skill', 'pet'] as const) {
      const sim = arena('angel', side);
      const die = (): SimEvent[] => {
        sim.hp = 0.001;
        sim.advance(1 / 60, { jump: false, slide: false });
        return sim.events;
      };
      expect(die().some((e) => e.type === 'revive')).toBe(true);
      expect(sim.hp).toBeGreaterThan(10);
      expect(die().some((e) => e.type === 'over')).toBe(true);
    }
  });
});
