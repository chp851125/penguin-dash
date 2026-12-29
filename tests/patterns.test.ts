import { describe, expect, it } from 'vitest';
import { PATTERNS } from '../src/core/patterns';
import { solvable } from './solver';

describe('關卡片段', () => {
  it('編號不重複', () => {
    expect(new Set(PATTERNS.map((p) => p.id)).size).toBe(PATTERNS.length);
  });

  it.each(PATTERNS.map((p) => [p.id, p] as const))('%s 在各種速度下都躲得過', (_id, p) => {
    for (const ratio of [1, 1.3, 1.6, 2]) expect(solvable([p], ratio), `速度 ${ratio}`).toBe(true);
  });

  it('障礙不會擋到另一段的入口', () => {
    for (const p of PATTERNS) for (const [, x] of p.obstacles ?? []) expect(x > 150 && x < p.len - 100, p.id).toBe(true);
  });
});
