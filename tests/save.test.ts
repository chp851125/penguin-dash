import { describe, expect, it } from 'vitest';
import { newSave, parseSave, SaveStore } from '../src/core/save';

class MemoryStorage {
  readonly map = new Map<string, string>([['other-site', 'keep']]);
  get length(): number { return this.map.size; }
  key(i: number): string | null { return [...this.map.keys()][i] ?? null; }
  getItem(k: string): string | null { return this.map.get(k) ?? null; }
  setItem(k: string, v: string): void { this.map.set(k, v); }
  removeItem(k: string): void { this.map.delete(k); }
}
const ours = (m: MemoryStorage): string[] => [...m.map.keys()].filter((k) => k.startsWith('penguin-dash:'));

describe('存檔', () => {
  it('寫入後重開仍在', () => {
    const m = new MemoryStorage();
    new SaveStore(m).update((d) => { d.coins = 42; });
    expect(new SaveStore(m).data.coins).toBe(42);
  });

  it('關閉開關：只留設定、不再寫入、進度留在記憶體', () => {
    const m = new MemoryStorage();
    const s = new SaveStore(m);
    s.update((d) => { d.coins = 42; });
    m.setItem('penguin-dash:extra', 'x');
    s.setEnabled(false);
    s.update((d) => { d.coins += 1; });
    expect(ours(m)).toEqual(['penguin-dash:storage']);
    expect(m.getItem('penguin-dash:storage')).toBe('off');
    expect(m.getItem('other-site')).toBe('keep');
    expect(s.data.coins).toBe(43);
    expect(new SaveStore(m).enabled).toBe(false);
  });

  it('重新開啟：把目前進度寫回', () => {
    const m = new MemoryStorage();
    const s = new SaveStore(m);
    s.setEnabled(false);
    s.update((d) => { d.coins = 9; });
    s.setEnabled(true);
    expect(new SaveStore(m).data.coins).toBe(9);
    expect(new SaveStore(m).enabled).toBe(true);
  });

  it('刪除紀錄：重置進度，開關狀態不變', () => {
    for (const on of [true, false]) {
      const m = new MemoryStorage();
      const s = new SaveStore(m);
      s.update((d) => { d.coins = 9; });
      s.setEnabled(on);
      s.reset();
      expect(s.data).toEqual(newSave());
      expect(new SaveStore(m).enabled).toBe(on);
      expect(ours(m)).toEqual(on ? [] : ['penguin-dash:storage']);
      expect(m.getItem('other-site')).toBe('keep');
    }
  });

  it('壞掉的存檔不會讓遊戲當掉，且保留備份', () => {
    const m = new MemoryStorage();
    m.setItem('penguin-dash:save', '{壞掉');
    expect(new SaveStore(m).data).toEqual(newSave());
    expect(m.getItem('penguin-dash:save-broken')).toBe('{壞掉');
  });

  it('拒絕不合理的內容', () => {
    for (const bad of [null, [], {}, { ...newSave(), coins: -1 }, { ...newSave(), coins: '9' }, { ...newSave(), best: { a: NaN } }, { ...newSave(), version: 99 }, { ...newSave(), penguins: { unknown: 1 } }, { ...newSave(), pets: { bobo: 11 } }, { ...newSave(), maps: ['mars'] }, { ...newSave(), crumbs: 1.5 }, { ...newSave(), tickets: -1 }]) {
      expect(() => parseSave(bad)).toThrow();
    }
  });

  it('第 1 版存檔自動轉換：保留金幣與紀錄，依最高分補開地圖', () => {
    const old = { version: 1, coins: 120, best: { cupcake: 4200, snow: 10 }, map: 'snow', penguin: 'star', relay: null, pet: 'cat' };
    const data = parseSave(old);
    expect(data.version).toBe(3);
    expect(data.coins).toBe(420);
    expect(data.best).toEqual(old.best);
    expect(data.maps).toEqual(['cupcake', 'matcha', 'snow']);
    expect(data.penguin).toBe('bobo');
  });

  it('第 2 版存檔的動物寵物換成專屬搭檔，等級與其他進度不變', () => {
    const old = { ...newSave(), version: 2, coins: 7299, crumbs: 505, penguins: { bobo: 1, peach: 4 }, pets: { bunny: 5, cat: 2, turtle: 3 }, pet: 'bunny', penguin: 'peach' };
    const data = parseSave(JSON.parse(JSON.stringify(old)));
    expect(data.version).toBe(3);
    expect([data.coins, data.crumbs, data.penguin, data.penguins.peach]).toEqual([7299, 505, 'peach', 4]);
    expect(data.pets).toEqual({ peach: 5, star: 2, bobo: 3 });
    expect(data.pet).toBe('peach');
    expect(parseSave({ ...old, pets: { bunny: 1 }, pet: null }).pets).toEqual({ peach: 1, bobo: 1 });
  });

  it('匯出再匯入可以還原', () => {
    const a = new SaveStore(new MemoryStorage());
    a.update((d) => { Object.assign(d, { coins: 777, penguins: { bobo: 3, star: 2 }, penguin: 'star' }); });
    const m = new MemoryStorage();
    const b = new SaveStore(m);
    b.import(a.export());
    expect(b.data).toEqual(a.data);
    expect(new SaveStore(m).data).toEqual(a.data);
  });

  it('匯入失敗時不更動原存檔', () => {
    const m = new MemoryStorage();
    const s = new SaveStore(m);
    s.update((d) => { d.coins = 55; });
    const before = m.getItem('penguin-dash:save');
    for (const bad of ['', 'hello', '[]', '{"version":2}', '{"version":1,"coins":-5}']) expect(() => s.import(bad), bad).toThrow();
    expect(s.data.coins).toBe(55);
    expect(m.getItem('penguin-dash:save')).toBe(before);
  });

  it('不能使用沒有的角色與地圖', () => {
    const data = parseSave({ ...newSave(), penguin: 'star', relay: 'sea', pet: 'star', map: 'galaxy' });
    expect([data.penguin, data.relay, data.pet, data.map]).toEqual(['bobo', null, null, 'cupcake']);
  });
});
