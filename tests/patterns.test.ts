import { describe, expect, it } from 'vitest';
import { MAX_PACE, MIN_PACE } from '../src/core/body';
import { PATTERNS } from '../src/core/patterns';
import { solvable } from './solver';

describe('關卡片段', () => {
  it('編號不重複', () => {
    expect(new Set(PATTERNS.map((p) => p.id)).size).toBe(PATTERNS.length);
  });

  it.each(PATTERNS.map((p) => [p.id, p] as const))('%s 在各種速度下都躲得過', (_id, p) => {
    for (const ratio of [MIN_PACE, 1.4, MAX_PACE]) expect(solvable([p], ratio), `速度 ${ratio}`).toBe(true);
    for (const late of [0.25, 0.5, 0.75, 1]) expect(solvable([p], MAX_PACE, late), `後期 ${late}`).toBe(true);
  });

  it('障礙不會擋到另一段的入口', () => {
    for (const p of PATTERNS) for (const [, x] of p.obstacles ?? []) expect(x > 150 && x < p.len - 100, p.id).toBe(true);
  });
});
