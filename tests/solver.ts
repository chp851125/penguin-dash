import { BASE_SPEED, bodyBox, newBody, overlaps, PIT_DEPTH, stepBody, stretchAt, type Body } from '../src/core/body';
import { obstacleBox, type ObstacleKind } from '../src/core/obstacles';
import type { Pattern } from '../src/core/patterns';

const DT = 1 / 60;
/** 每 4 步（約 0.067 秒）才能換一次操作，接近真人反應的粒度 */
const HOLD = 4;
const ACTIONS = ['jump', 'slide', 'run'] as const;

/** 找出片段是否有完全不受傷的走法，且結束時站在地面。深度優先，找到一條就停 */
export function solvable(patterns: readonly Pattern[], speedRatio: number, late = 0): boolean {
  const stretch = stretchAt(speedRatio, late);
  let at = 200;
  const obstacles: { kind: ObstacleKind; x: number; up?: number }[] = [];
  const pits: { x: number; w: number }[] = [];
  const platforms: { x: number; h: number; w: number }[] = [];
  for (const p of patterns) {
    p.obstacles?.forEach(([kind, x, up]) => obstacles.push({ kind, x: at + x * stretch, up }));
    p.pits?.forEach(([x, w]) => pits.push({ x: at + x * stretch, w: w * stretch }));
    p.platforms?.forEach(([x, h, w]) => platforms.push({ x: at + x * stretch, h, w: w * stretch }));
    at += p.len * stretch;
  }
  const stride = BASE_SPEED * speedRatio * DT;
  const last = Math.ceil(at / (stride * HOLD));
  const seen = new Set<string>();
  const stack: { step: number; body: Body }[] = [{ step: 0, body: newBody() }];
  for (let node = stack.pop(); node; node = stack.pop()) {
    if (node.step === last) {
      if (node.body.grounded) return true;
      continue;
    }
    for (const action of ACTIONS) {
      const body = { ...node.body };
      let x = node.step * HOLD * stride;
      let ok = true;
      for (let i = 0; i < HOLD && ok; i++) {
        x += stride;
        stepBody(body, x, { jump: action === 'jump' && i === 0, slide: action === 'slide' }, DT, { platforms, pits });
        const box = bodyBox(body, x);
        ok = body.h > -PIT_DEPTH && !obstacles.some((o) => Math.abs(o.x - x) < 90 && overlaps(box, obstacleBox(o.kind, o.x, x, stretch, o.up)));
      }
      if (!ok) continue;
      // 還記著的按鍵會讓落地後自動再跳，要當成不同狀態
      const key = `${node.step}|${Math.round(body.h / 6)}|${Math.round(body.v / 60)}|${body.jumps}|${body.grounded}|${Math.ceil(body.buffer * 60)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      stack.push({ step: node.step + 1, body });
    }
  }
  return false;
}
