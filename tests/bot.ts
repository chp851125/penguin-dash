import { bodyBox, overlaps, PIT_DEPTH, stepBody, type Body, type Input } from '../src/core/body';
import { obstacleBox } from '../src/core/obstacles';
import type { Sim } from '../src/core/sim';

const DT = 1 / 60;
const HOLD = 4;
const LOOK = 24;
const COMMIT = 6;
type Action = 'run' | 'jump' | 'slide';
interface Node { body: Body; plan: Action[]; cost: number }

/** 會往前看 1.6 秒、找出不受傷走法的測試機器人 */
export class Bot {
  private queue: Input[] = [];

  next(sim: Sim): Input {
    if (!this.queue.length) {
      this.queue = this.plan(sim).flatMap((a) => Array.from({ length: HOLD }, (_, i) => ({ jump: a === 'jump' && i === 0, slide: a === 'slide' })));
    }
    return this.queue.shift() ?? { jump: false, slide: false };
  }

  private plan(sim: Sim): Action[] {
    let nodes: Node[] = [{ body: { ...sim.body }, plan: [], cost: 0 }];
    let x = sim.x;
    let best = nodes[0];
    for (let step = 0; step < LOOK; step++) {
      const next = new Map<string, Node>();
      for (const node of nodes) {
        for (const action of ['run', 'jump', 'slide'] as const) {
          const body = { ...node.body };
          let px = x;
          let ok = true;
          for (let i = 0; i < HOLD && ok; i++) {
            px += sim.speed * DT;
            stepBody(body, px, { jump: action === 'jump' && i === 0, slide: action === 'slide' }, DT, sim);
            const box = bodyBox(body, px);
            ok = body.h > -PIT_DEPTH && !sim.obstacles.some((o) => !o.broken && Math.abs(o.x - px) < 100 && overlaps(box, grow(obstacleBox(o.kind, o.x, px, o.stretch))));
          }
          if (!ok) continue;
          const cost = node.cost + (action === 'run' ? 0 : 1);
          const key = `${Math.round(body.h / 6)}|${Math.round(body.v / 60)}|${body.jumps}|${body.grounded}`;
          const old = next.get(key);
          if (!old || cost < old.cost) next.set(key, { body, plan: [...node.plan, action], cost });
        }
      }
      if (!next.size) break;
      nodes = [...next.values()];
      best = nodes.reduce((a, b) => (b.cost < a.cost ? b : a));
      x += sim.speed * DT * HOLD;
    }
    return best.plan.length ? best.plan.slice(0, COMMIT) : ['run'];
  }
}

/** 稍微留一點餘裕，吸收步長不同造成的誤差 */
const grow = (b: { left: number; right: number; bottom: number; top: number }): typeof b => ({ left: b.left - 5, right: b.right + 5, bottom: b.bottom - 3, top: b.top + 3 });
