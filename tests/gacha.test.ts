import { describe, expect, it } from 'vitest';
import { CRUMBS, draw, exchange, ODDS, PITY, PRICE, SSR_PITY, TICKETS } from '../src/core/gacha';
import { MAPS, unlockByScore } from '../src/core/maps';
import { PENGUIN_IDS } from '../src/core/penguins';
import { makeRng } from '../src/core/rng';
import { newSave, parseSave } from '../src/core/save';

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
      save.ssrPity.penguin = 0;
      count[draw(save, 'penguin', 1, rng)![0].rarity] += 1;
    }
    for (const r of ['N', 'R', 'SR', 'SSR'] as const) expect(count[r] / total).toBeCloseTo(ODDS[r], 1.7);
    expect(save.coins).toBe(1e9 - total * PRICE.one);
  });

  it('十連固定 10 抽，至少一個 SR 以上', () => {
    const save = rich();
    const rng = makeRng(9);
    for (let i = 0; i < 500; i++) {
      const prizes = draw(save, 'pet', 10, rng)!;
      expect(prizes).toHaveLength(10);
      expect(prizes.some((p) => p.rarity === 'SR' || p.rarity === 'SSR')).toBe(true);
    }
    expect([PRICE.one, PRICE.ten]).toEqual([100, 1000]);
    expect(save.records.draws).toBe(5000);
  });

  it(`單抽與十連合計 ${SSR_PITY} 抽必出 SSR，抽到就重新計算`, () => {
    const save = rich();
    const rng = makeRng(4);
    let dry = 0;
    let longest = 0;
    let early = 0;
    for (let i = 0; i < 6000; i++) {
      for (const p of draw(save, 'penguin', i % 3 ? 1 : 10, rng)!) {
        dry += 1;
        longest = Math.max(longest, dry);
        if (p.rarity !== 'SSR') continue;
        if (dry < SSR_PITY) early += 1;
        dry = 0;
      }
      expect(save.ssrPity.penguin).toBe(dry);
    }
    expect(longest).toBe(SSR_PITY);
    expect(early).toBeGreaterThan(0);
    expect(save.ssrPity.pet).toBe(0);
  });

  it('SSR 保底在十連途中到達也算數，次數會存檔，舊存檔從零開始', () => {
    // 一直抽到最低稀有度的亂數，只有保底才會出 SSR
    const low = (): number => 0;
    const save = rich();
    for (let i = 0; i < 95; i++) expect(draw(save, 'pet', 1, low)![0].rarity).not.toBe('SSR');
    const loaded = parseSave(JSON.parse(JSON.stringify(save)));
    expect(loaded.ssrPity).toEqual({ penguin: 0, pet: 95 });
    expect(draw(loaded, 'pet', 10, low)!.map((p) => p.rarity === 'SSR')).toEqual([false, false, false, false, true, false, false, false, false, false]);
    expect(loaded.ssrPity.pet).toBe(5);
    const { ssrPity: _p, ...old } = newSave();
    expect(parseSave(old).ssrPity).toEqual({ penguin: 0, pet: 0 });
    expect(() => parseSave({ ...newSave(), ssrPity: { penguin: -1, pet: 0 } })).toThrow();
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
    expect(save.tickets).toBe(11);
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
