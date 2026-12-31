import { describe, expect, it } from 'vitest';
import { CAP_X, lateAt, paceAt, stretchAt } from '../src/core/body';
import { PATTERNS, REST } from '../src/core/patterns';
import { findRoute } from '../src/core/route';

describe('點心路線', () => {
  it.each([700, 9000, 20000, CAP_X, 45000, 60000])('跑到 %i 時，每個片段都找得到安全路線', (at) => {
    const stretch = stretchAt(paceAt(at), lateAt(at));
    const lost = [REST, ...PATTERNS].filter((p) => !findRoute({
      from: at, to: at + p.len * stretch, stretch,
      obstacles: (p.obstacles ?? []).map(([kind, x, up]) => ({ kind, x: at + x * stretch, up })),
      pits: (p.pits ?? []).map(([x, w]) => ({ x: at + x * stretch, w: w * stretch })),
      platforms: (p.platforms ?? []).map(([x, h, w]) => ({ x: at + x * stretch, h, w: w * stretch })),
    }));
    expect(lost.map((p) => p.id)).toEqual([]);
  });
});
