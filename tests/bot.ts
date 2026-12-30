import { bodyBox, overlaps, overPit, PIT_DEPTH, stepBody, type Body, type Box, type Input } from '../src/core/body';
import { obstacleBox } from '../src/core/obstacles';
import { STEP, type Sim } from '../src/core/sim';

/** 與遊戲相同的步長，預測才會準 */
const DT = STEP;
const HOLD = 8;
/** 呼叫端以 1/60 秒為一格取用操作 */
const FRAMES = HOLD / 2;
const LOOK = 30;
const COMMIT = 3;
type Action = 'run' | 'jump' | 'slide';
interface Node { body: Body; plan: Action[]; cost: number }

/** 會往前看 2 秒、找出不受傷走法的測試機器人 */
export class Bot {
  private queue: Input[] = [];

  next(sim: Sim): Input {
    if (!this.queue.length) {
      this.queue = this.plan(sim).flatMap((a) => Array.from({ length: FRAMES }, (_, i) => ({ jump: a === 'jump' && i === 0, slide: a === 'slide' })));
    }
    return this.queue.shift() ?? { jump: false, slide: false };
  }

  /** 先留餘裕規劃；走不通再改用真正的碰撞範圍 */
  private plan(sim: Sim, margin = 1): Action[] {
    let nodes: Node[] = [{ body: { ...sim.body }, plan: [], cost: 0 }];
    let x = sim.x;
    let best = nodes[0];
    // 坑洞兩側都留一點餘裕，不踩極限起跳點與落點
    const reach = sim.x + sim.speed * DT * HOLD * LOOK;
    const near = (p: { x: number; w?: number }): boolean => p.x < reach + 100 && p.x + (p.w ?? 0) > sim.x - 100;
    const obstacles = sim.obstacles.filter((o) => !o.broken && near(o));
    const terrain = { platforms: sim.platforms.filter(near).map((p) => ({ ...p, x: p.x + 10 * margin, w: p.w - 20 * margin })), pits: sim.pits.filter(near).map((p) => ({ x: p.x - 24 * margin, w: p.w + 42 * margin })), ignorePits: sim.ignorePits && !(sim.grace > 0 && !overPit(sim.x, sim.pits)) };
    for (let step = 0; step < LOOK; step++) {
      const next = new Map<number, Node>();
      // 同一段時間裡每條路線的位置都一樣，障礙範圍與附近地形先算好共用
      const xs: number[] = [];
      for (let i = 0, px = x; i < HOLD; i++) xs.push(px += sim.speed * DT);
      const boxes = xs.map((px) => obstacles.filter((o) => Math.abs(o.x - px) < 100).map((o) => grow(obstacleBox(o.kind, o.x, px, o.stretch, o.up), margin)));
      const here = (p: { x: number; w: number }): boolean => p.x < xs[HOLD - 1] + 20 && p.x + p.w > x - 20;
      const local = { ...terrain, platforms: terrain.platforms.filter(here), pits: terrain.pits.filter(here) };
      for (const node of nodes) {
        for (const action of ['run', 'jump', 'slide'] as const) {
          // 兩段都用完還按，只會讓落地時多跳一下
          if (action === 'jump' && node.body.jumps >= 2) continue;
          const body = { ...node.body };
          let ok = true;
          for (let i = 0; i < HOLD && ok; i++) {
            const px = xs[i];
            stepBody(body, px, { jump: action === 'jump' && i === 0, slide: action === 'slide' }, DT, local);
            ok = body.h > -PIT_DEPTH && (!boxes[i].length || !boxes[i].some((b) => overlaps(bodyBox(body, px), b)));
          }
          if (!ok) continue;
          const cost = node.cost + (action === 'run' ? 0 : 1);
          const key = (Math.round(body.h / 6) + 50) * 1e5 + (Math.round(body.v / 60) + 100) * 10 + body.jumps * 2 + Number(body.grounded);
          const old = next.get(key);
          if (!old || cost < old.cost) next.set(key, { body, plan: [...node.plan, action], cost });
        }
      }
      if (!next.size) {
        if (margin) return this.plan(sim, 0);
        break;
      }
      nodes = [...next.values()];
      best = nodes.reduce((a, b) => (b.cost < a.cost ? b : a));
      x += sim.speed * DT * HOLD;
    }
    return best.plan.length ? best.plan.slice(0, COMMIT) : ['run'];
  }
}

/** 稍微留一點餘裕，吸收步長不同造成的誤差 */
const grow = (b: Box, k: number): Box => ({ left: b.left - 5 * k, right: b.right + 5 * k, bottom: b.bottom - 3 * k, top: b.top + 3 * k });
