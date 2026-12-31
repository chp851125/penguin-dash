import { describe, expect, it } from 'vitest';
import { BASE_SPEED, CAP_X, lateAt, newBody, paceAt, PICKUP, STAND_BOX, stepBody, stretchAt } from '../src/core/body';
import { PATTERNS, REST } from '../src/core/patterns';
import { findRoute, snackLine } from '../src/core/route';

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

  it('從平台下來：直接跑出去就吃得到整條下墜的點心，不必剛好跳在某一刻', () => {
    const at = 5000;
    const course = { from: at, to: at + 1500, stretch: 1, obstacles: [], pits: [], platforms: [{ x: at + 250, h: 110, w: 300 }, { x: at + 580, h: 210, w: 320 }], via: [{ x: at + 700, min: 200 }] };
    const route = findRoute(course)!;
    const edge = at + 900;
    expect(route.filter((s) => s.x > edge - 250 && s.jump)).toEqual([]);
    const drop = snackLine(route, 44, 30, course).filter((s) => s.x > edge + 20 && s.h < 200);
    expect(drop.length).toBeGreaterThan(2);
  });

  it('早一點或晚一點跳，路線上的點心還是都吃得到', () => {
    const at = 5000;
    const terrain = { platforms: [], pits: [{ x: at + 500, w: 180 }] };
    const route = findRoute({ from: at, to: at + 1100, stretch: 1, obstacles: [], ...terrain })!;
    const snacks = snackLine(route, 44, 30, terrain);
    const press = route.filter((s) => s.jump).map((s) => s.x);
    for (const slip of [-0.055, 0, 0.055]) {
      const left = new Set(snacks);
      const body = newBody();
      let x = at;
      const due = press.map((p) => p + slip * BASE_SPEED * paceAt(p));
      while (x < at + 1100) {
        x += (BASE_SPEED * paceAt(x)) / 120;
        const jump = due.length > 0 && due[0] <= x;
        if (jump) due.shift();
        stepBody(body, x, { jump, slide: false }, 1 / 120, terrain);
        for (const s of left) if (Math.abs(s.x - x) < STAND_BOX.half + PICKUP.x && s.h > body.h - PICKUP.h && s.h < body.h + STAND_BOX.height + PICKUP.h) left.delete(s);
      }
      expect([...left], String(slip)).toEqual([]);
    }
  });
});
