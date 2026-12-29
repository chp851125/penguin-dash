import { BASE_SPEED, bodyBox, newBody, overlaps, PIT_DEPTH, stepBody, type Body } from '../src/core/body';
import { obstacleBox } from '../src/core/obstacles';
import type { Pattern } from '../src/core/patterns';

const DT = 1 / 60;
/** 每 4 步（約 0.067 秒）才能換一次操作，接近真人反應的粒度 */
const HOLD = 4;

/** 找出片段是否有完全不受傷的走法，且結束時站在地面 */
export function solvable(patterns: readonly Pattern[], speedRatio: number): boolean {
  let at = 200;
  const obstacles: { kind: NonNullable<Pattern['obstacles']>[number][0]; x: number }[] = [];
  const pits: { x: number; w: number }[] = [];
  const platforms: { x: number; h: number; w: number }[] = [];
  for (const p of patterns) {
    p.obstacles?.forEach(([kind, x]) => obstacles.push({ kind, x: at + x * speedRatio }));
    p.pits?.forEach(([x, w]) => pits.push({ x: at + x * speedRatio, w: w * speedRatio }));
    p.platforms?.forEach(([x, h, w]) => platforms.push({ x: at + x * speedRatio, h, w: w * speedRatio }));
    at += p.len * speedRatio;
  }
  let states: Body[] = [newBody()];
  let x = 0;
  const speed = BASE_SPEED * speedRatio;
  while (x < at) {
    const next = new Map<string, Body>();
    const end = x + speed * DT * HOLD;
    const near = obstacles.filter((o) => o.x > x - 90 && o.x < end + 90);
    const terrain = {
      platforms: platforms.filter((p) => p.x < end + 20 && p.x + p.w > x - 20),
      pits: pits.filter((p) => p.x < end + 20 && p.x + p.w > x - 20),
    };
    for (const s of states) {
      for (const action of ['run', 'jump', 'slide'] as const) {
        const b = { ...s };
        let px = x;
        let ok = true;
        for (let i = 0; i < HOLD && ok; i++) {
          px += speed * DT;
          stepBody(b, px, { jump: action === 'jump' && i === 0, slide: action === 'slide' }, DT, terrain);
          const box = bodyBox(b, px);
          ok = b.h > -PIT_DEPTH && !near.some((o) => Math.abs(o.x - px) < 90 && overlaps(box, obstacleBox(o.kind, o.x, px, speedRatio)));
        }
        if (ok) next.set(`${Math.round(b.h / 6)}|${Math.round(b.v / 60)}|${b.jumps}|${b.grounded}`, b);
      }
    }
    if (!next.size) return false;
    states = [...next.values()];
    x += speed * DT * HOLD;
  }
  return states.some((s) => s.grounded);
}
