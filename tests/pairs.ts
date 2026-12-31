import { expect, it } from 'vitest';
import { MAX_PACE } from '../src/core/body';
import { PATTERNS } from '../src/core/patterns';
import { solvable } from './solver';

export const PAIR_PARTS = 8;

/** 檢查任兩個片段相接都躲得過。分成數份放在不同測試檔，讓它們平行執行 */
export function checkPairs(part: number): void {
  it(`任兩個片段相接都躲得過（${part + 1}/${PAIR_PARTS}）`, () => {
    const bad: string[] = [];
    PATTERNS.forEach((a, i) => {
      if (i % PAIR_PARTS !== part) return;
      // 速度到頂的當下，以及後期間距縮到最短時
      for (const b of PATTERNS) for (const late of [0, 1]) if (!solvable([a, b], MAX_PACE, late)) bad.push(`${a.id}+${b.id}@${late}`);
    });
    expect(bad).toEqual([]);
  }, 60000);
}
