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
    for (const bad of [null, [], {}, { ...newSave(), coins: -1 }, { ...newSave(), coins: '9' }, { ...newSave(), best: { a: NaN } }, { ...newSave(), version: 99 }]) {
      expect(() => parseSave(bad)).toThrow();
    }
  });
});
