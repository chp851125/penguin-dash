import { beforeAll, describe, expect, it } from 'vitest';
import { MAPS } from '../src/core/maps';
import { contrast, feelOf } from './feel';

describe('每張地圖跑起來的感覺', () => {
  let feels: ReturnType<typeof feelOf>[] = [];
  beforeAll(() => { feels = MAPS.map((m) => feelOf(m, 2500, 24000)); }, 90000);

  it('任兩張地圖都有明顯的差別，不只是背景不同', () => {
    const gaps = feels.flatMap((a, i) => feels.slice(i + 1).map((b, j) => ({ pair: `${MAPS[i].name}／${MAPS[i + 1 + j].name}`, gap: contrast(a, b) })));
    gaps.sort((a, b) => a.gap - b.gap);
    expect(gaps[0].gap, gaps[0].pair).toBeGreaterThan(1);
    expect(gaps[gaps.length >> 1].gap).toBeGreaterThan(4);
  });

  it('難圖真的比較忙：每張 5 顆星都比 1～3 顆星的平均多三成以上的動作', () => {
    const rate = (i: number): number => feels[i].actions;
    const easy = MAPS.map((_, i) => i).filter((i) => MAPS[i].stars <= 3);
    const usual = easy.reduce((n, i) => n + rate(i), 0) / easy.length;
    MAPS.forEach((m, i) => { if (m.stars === 5) expect(rate(i) / usual, m.name).toBeGreaterThan(1.3); });
  });
});
