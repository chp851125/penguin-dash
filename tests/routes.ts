import { expect, it } from 'vitest';
import { lateAt, paceAt, stretchAt } from '../src/core/body';
import { MAPS } from '../src/core/maps';
import type { Pattern } from '../src/core/patterns';
import { makeRng, type Rng } from '../src/core/rng';
import { findRoute, type Step } from '../src/core/route';
import { SIGNATURES } from '../src/core/signatures';
import { Draft } from '../src/core/stages';
import { solvable } from './solver';

export const WEIGHTS = { jump: 3, slide: 3, tall: 1, stack: 3, pit: 2, foe: 2, bob: 1, drop: 1, gap: 1, swarm: 1, roll: 1, pop: 2 };
/** 從剛開始到後期的位置與難度 */
const SPOTS = [[3000, 0.35], [12000, 1], [31000, 1], [60000, 1.8]] as const;

/** 每一條走法的路線；走不通的是 null */
export const routesOf = (p: Pattern, at: number, pace: number): (Step[] | null)[] => {
  const s = stretchAt(paceAt(at, pace), lateAt(at));
  return p.lanes!.map(({ via }) => findRoute({
    from: at, to: at + p.len * s, stretch: s, pace,
    obstacles: p.obstacles!.map(([kind, x, up]) => ({ kind, x: at + x * s, up })),
    pits: p.pits!.map(([x, w]) => ({ x: at + x * s, w: w * s })),
    platforms: p.platforms!.map(([x, h, w]) => ({ x: at + x * s, h, w: w * s })),
    via: via.map((v) => ({ ...v, x: at + v.x * s })),
  }));
};

/** 同一種路段在各種距離、難度、速度下：每次長得不一樣，每條走法都過得去，也不會高到跑出畫面 */
export function checkStage(id: string, make: (rng: Rng, hard: number) => Pattern): void {
  const rng = makeRng(20);
  const looks = new Set<string>();
  const count = { all: 0, main: 0, side: 0 };
  for (const [at, hard] of SPOTS) {
    for (let i = 0; i < 6; i++) {
      const p = make(rng, hard);
      looks.add(JSON.stringify([p.obstacles, p.pits, p.platforms, p.food]));
      for (const [, x] of p.obstacles!) expect(x > 150 && x < p.len - 100, `${id} ${x}`).toBe(true);
      const [main, ...sides] = routesOf(p, at, 1.15 + 0.06 * i);
      count.all += 1;
      if (!main) count.main += 1;
      if (sides.some((r) => !r)) count.side += 1;
      for (const route of [main, ...sides]) for (const step of route ?? []) if (step.h > 470) throw new Error(`${id} 太高 ${step.h}`);
      // 換一套獨立的檢查：反應比較慢（每 0.067 秒才能換一次動作）也過得去
      if (main) expect(solvable([p], paceAt(at), lateAt(at)), `${id} ${at}`).toBe(true);
    }
  }
  expect(looks.size).toBe(count.all);
  // 遊戲裡走不通的主線會換掉、走不通的岔路不放食物，但不該常常發生
  expect([count.main <= 1, count.side <= 1], id).toEqual([true, true]);
}

/** 每張地圖專屬的路段。分成數個測試檔平行執行 */
export function checkSignatures(part: number, parts: number): void {
  it.each(MAPS.filter((_, i) => i % parts === part).map((m) => [m.name, m.id] as const))('%s 的專屬路段都走得通', (_name, map) => {
    for (const [id, build] of Object.entries(SIGNATURES[map])) checkStage(id, (rng, hard) => build(new Draft(rng, hard, WEIGHTS)));
  }, 30000);
}
