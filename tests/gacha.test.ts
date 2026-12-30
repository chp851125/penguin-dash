import { describe, expect, it } from 'vitest';
import { CRUMBS, draw, exchange, ODDS, PITY, PRICE, TICKETS } from '../src/core/gacha';
import { MAPS, unlockByScore } from '../src/core/maps';
import { PENGUIN_IDS } from '../src/core/penguins';
import { makeRng } from '../src/core/rng';
import { newSave } from '../src/core/save';

const rich = (): ReturnType<typeof newSave> => ({ ...newSave(), coins: 1e9 });

describe('抽角色', () => {
  it('金幣不足時不扣款也不給獎', () => {
    const save = { ...newSave(), coins: PRICE.one - 1 };
    const before = structuredClone(save);
    expect(draw(save, 'penguin', 1, makeRng(1))).toBeNull();
    expect(save).toEqual(before);
  });

  it('機率合計 100%，實際抽出的比例接近公告', () => {
    expect(Object.values(ODDS).reduce((a, b) => a + b)).toBeCloseTo(1);
    const save = rich();
    const rng = makeRng(5);
    const count = { N: 0, R: 0, SR: 0, SSR: 0 };
    const total = 20000;
    for (let i = 0; i < total; i++) {
      save.pity.penguin = 0;
      count[draw(save, 'penguin', 1, rng)![0].rarity] += 1;
    }
    for (const r of ['N', 'R', 'SR', 'SSR'] as const) expect(count[r] / total).toBeCloseTo(ODDS[r], 1.7);
    expect(save.coins).toBe(1e9 - total * PRICE.one);
  });

  it('十連至少一個 R 以上，且多送一抽', () => {
    const save = rich();
    const rng = makeRng(9);
    for (let i = 0; i < 500; i++) {
      const prizes = draw(save, 'pet', 10, rng)!;
      expect(prizes).toHaveLength(11);
      expect(prizes.some((p) => p.rarity !== 'N')).toBe(true);
    }
    expect([PRICE.one, PRICE.ten]).toEqual([100, 1000]);
    expect(save.records.draws).toBe(5500);
  });

  it(`最多 ${PITY} 抽必出 SR 以上，兩台分開計算`, () => {
    const save = rich();
    const rng = makeRng(3);
    let dry = 0;
    for (let i = 0; i < 5000; i++) {
      const [p] = draw(save, 'penguin', 1, rng)!;
      dry = p.rarity === 'SR' || p.rarity === 'SSR' ? 0 : dry + 1;
      expect(dry).toBeLessThan(PITY);
    }
    expect(save.pity.pet).toBe(0);
  });

  it('每抽一次得一張票券，可以換指定的夥伴', () => {
    const save = rich();
    draw(save, 'penguin', 10, makeRng(2));
    draw(save, 'pet', 1, makeRng(2));
    expect(save.tickets).toBe(12);
    save.penguins = { bobo: 1 };
    expect(exchange(save, 'penguin', 'dragon')).toBe(false);
    save.tickets = TICKETS.SSR + 3;
    expect(exchange(save, 'penguin', 'bobo')).toBe(false);
    expect(exchange(save, 'penguin', 'unknown')).toBe(false);
    expect(save.tickets).toBe(TICKETS.SSR + 3);
    expect(exchange(save, 'penguin', 'dragon')).toBe(true);
    expect([save.tickets, save.penguins.dragon]).toEqual([3, 1]);
  });

  it('新的加入收藏，重複的換成糖屑', () => {
    const save = rich();
    const rng = makeRng(8);
    let crumbs = 0;
    for (let i = 0; i < 9000; i++) {
      const [p] = draw(save, 'penguin', 1, rng)!;
      expect(p.crumbs).toBe(p.isNew ? 0 : CRUMBS[p.rarity]);
      crumbs += p.crumbs;
    }
    expect(save.crumbs).toBe(crumbs);
    expect(Object.keys(save.penguins)).toHaveLength(PENGUIN_IDS.length);
    expect(Object.keys(save.pets)).toEqual(['bobo']);
  });
});

describe('解鎖地圖', () => {
  it('達到分數才解鎖下一張，且只解鎖一次', () => {
    const save = newSave();
    save.best.cupcake = MAPS[1].goal - 1;
    expect(unlockByScore(save, 'cupcake')).toBeNull();
    save.best.cupcake = MAPS[1].goal;
    expect(unlockByScore(save, 'cupcake')?.id).toBe('matcha');
    expect(unlockByScore(save, 'cupcake')).toBeNull();
    expect(save.maps).toEqual(['cupcake', 'matcha']);
    const last = MAPS[MAPS.length - 1].id;
    save.best[last] = 1e6;
    expect(unlockByScore(save, last)).toBeNull();
  });
});
