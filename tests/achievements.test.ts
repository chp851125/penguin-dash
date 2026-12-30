import { describe, expect, it } from 'vitest';
import { ACHIEVEMENTS, claim, claimable, GROUP_NAME, listAchievements, RunLog, stateOf, type Group } from '../src/core/achievements';
import { MAX_LEVEL, PENGUIN_IDS } from '../src/core/penguins';
import { newSave, parseSave } from '../src/core/save';
import { TREASURE_IDS } from '../src/core/treasures';
import { block, emptySim } from './arena';

const get = (id: string) => ACHIEVEMENTS.find((a) => a.id === id)!;

describe('成就', () => {
  it('編號、名稱不重複，每個都有獎勵，新玩家一個都還沒達成', () => {
    expect(new Set(ACHIEVEMENTS.map((a) => a.id)).size).toBe(ACHIEVEMENTS.length);
    expect(new Set(ACHIEVEMENTS.map((a) => a.name)).size).toBe(ACHIEVEMENTS.length);
    for (const a of ACHIEVEMENTS) expect(Object.values(a.reward).some((v) => v > 0), a.id).toBe(true);
    expect(claimable(newSave())).toEqual([]);
  });

  it('達成才能領，只能領一次，獎勵真的入帳', () => {
    const save = newSave();
    const a = get('maps-3');
    expect(claim(save, a)).toBe(false);
    save.maps = Array(a.goal).fill('cupcake') as typeof save.maps;
    const { coins, tickets } = save;
    expect(claim(save, a)).toBe(true);
    expect([save.coins - coins, save.tickets - tickets]).toEqual([4000, 20]);
    expect(claim(save, a)).toBe(false);
  });

  it('跑一場會累計次數，受傷前的距離算進零失誤', () => {
    const save = newSave();
    const sim = emptySim();
    const log = new RunLog();
    for (let i = 0; i < 240; i++) {
      if (i === 120) block(sim, 'low');
      sim.advance(1 / 60, { jump: i === 10, slide: false });
      log.watch(sim);
    }
    log.save(save, sim);
    expect([save.records.runs, save.records.jumps, save.records.far, save.records.meters]).toEqual([1, 1, sim.meters, sim.meters]);
    expect(save.records.flawless).toBeLessThan(sim.meters);
    expect(claimable(save)).toContain(get('runs-1'));
  });

  it('紀錄會存進存檔，舊存檔沒有這些欄位也能讀，亂改的會被擋', () => {
    const save = { ...newSave(), records: { runs: 3 }, claimed: ['runs-1', 'nope'] };
    const data = parseSave(JSON.parse(JSON.stringify(save)));
    expect([data.records, data.claimed]).toEqual([{ runs: 3 }, ['runs-1']]);
    const { records: _r, claimed: _c, ...old } = newSave();
    expect(parseSave(old)).toEqual(newSave());
    expect(() => parseSave({ ...newSave(), records: { runs: -1 } })).toThrow();
  });
});

describe('養成成就', () => {
  it('每種稀有度的養成都有成就，門檻不超過實際數量', () => {
    const save = newSave();
    for (const id of PENGUIN_IDS) save.penguins[id] = save.pets[id] = MAX_LEVEL;
    for (const id of TREASURE_IDS) save.treasures[id] = MAX_LEVEL;
    const grow = ACHIEVEMENTS.filter((a) => a.group === 'grow' && !/^(upgrades|score)/.test(a.id));
    expect(grow.length).toBeGreaterThan(30);
    for (const a of grow) expect(a.now(save), a.id).toBeGreaterThanOrEqual(a.goal);
  });

  it('練滿 N 企鵝不會算到別的稀有度', () => {
    const save = newSave();
    save.penguins.bobo = MAX_LEVEL;
    const done = claimable(save).map((a) => a.id);
    expect(done).toContain('max-n-1');
    expect(done).not.toContain('max-r-1');
    expect(done).not.toContain('pair-1');
    save.pets.bobo = MAX_LEVEL;
    expect(claimable(save).map((a) => a.id)).toContain('pair-1');
  });

  it('只用 N 企鵝的紀錄：接力帶其他稀有度就不算', () => {
    const sim = emptySim();
    sim.score = 9000;
    const save = newSave();
    save.penguins.star = 1;
    save.relay = 'star';
    new RunLog().save(save, sim);
    expect(save.records.scoreN).toBeUndefined();
    save.relay = null;
    new RunLog().save(save, sim);
    expect(save.records.scoreN).toBe(sim.total);
    expect(save.records.scoreR).toBeUndefined();
  });
});

describe('成就篩選', () => {
  it('依狀態和分類篩選，兩種可以一起用；可領的排最前面', () => {
    const save = newSave();
    save.best.cupcake = 26000;
    save.claimed = ['medal-cupcake-1'];
    const all = listAchievements(save);
    expect(all).toHaveLength(ACHIEVEMENTS.length);
    expect(stateOf(save, all[0])).toBe('ready');
    expect(stateOf(save, all[all.length - 1])).toBe('done');
    expect(listAchievements(save, { state: 'done' }).map((a) => a.id)).toEqual(['medal-cupcake-1']);
    expect(listAchievements(save, { state: 'ready', group: 'map' }).map((a) => a.id)).toEqual(['medal-cupcake-2']);
    const groups = (Object.keys(GROUP_NAME) as Group[]).map((group) => listAchievements(save, { group }).length);
    expect(groups.every((n) => n > 0)).toBe(true);
    expect(groups.reduce((a, b) => a + b)).toBe(ACHIEVEMENTS.length);
  });
});
