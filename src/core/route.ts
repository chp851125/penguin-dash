import { BASE_SPEED, bodyBox, newBody, overlaps, overPit, paceAt, PIT_DEPTH, stepBody, type Body, type Box, type Pit, type Platform } from './body';
import { obstacleBox, type ObstacleKind } from './obstacles';

/**
 * 替一個片段找出「照著走就能安全通過」的路線，點心沿著它排。
 * 用的是遊戲本身的物理與當下的速度，所以跑多快，弧線都和實際跳出來的一樣。
 */
export interface Course {
  from: number;
  to: number;
  stretch: number;
  obstacles: readonly { kind: ObstacleKind; x: number; up?: number }[];
  pits: readonly Pit[];
  platforms: readonly Platform[];
  /** 這張地圖的起跑速度 */
  pace?: number;
  /** 路線在這些位置必須落在指定的高度 */
  via?: readonly { x: number; min?: number; max?: number }[];
}
export interface Step { x: number; h: number; move: 'run' | 'slide' | 'air'; /** 這一步按下跳 */ jump: boolean }

const DT = 1 / 120;
/** 每隔幾步考慮一次要不要起跳 */
const GRAIN = 4;
/** 第一跳之後多久按第二跳（步） */
const SECOND = [22, 30, 38, 46, 56, 66];
/** 一定要留的餘裕，以及希望留的餘裕（px） */
const TIGHT = 3;
const ROOMY = 16;
/** 離平台、坑洞邊緣多遠才算安全；先找寬鬆的，真的沒有才靠近一點 */
const EDGE = [24, 10];
const GRAZE = 24;
const JUMP_COST = 1;
/** 比跳兩次還貴，所以單跳過得去就不會叫人二段跳 */
const DOUBLE_COST = 2.1;
/** 每一步太貼近障礙、走在平台底下、蹲著的代價 */
const CLOSE_COST = 0.06;
const BELOW_COST = 0.03;
const SLIDE_COST = 0.002;
/** 弧頂偏離障礙中心每 px 的代價，讓弧線正對著障礙 */
const OFF_COST = 0.002;
/** 單跳、二段跳最久大約幾秒；前方這段沒有東西就不必跳 */
const REACH = { single: 0.72, double: 1.15 };

interface Node { x: number; body: Body; cost: number; steps: Step[]; prev: Node | null; /** 剛落地，要先跑一下才能再跳 */ fresh: boolean }

const near = (a: Box, b: Box, room: number): boolean =>
  overlaps({ left: a.left - room, right: a.right + room, bottom: a.bottom - room / 2, top: a.top + room / 2 }, b);

/** 一點一點算的版本：每試一種走法就停一次，遊戲中可以分散到好幾個畫面 */
export function* routeWork(course: Course): Generator<void, Step[] | null> {
  // 大多數片段單跳就過得去；有平台或過不去時才連二段跳一起找，省下大半計算
  for (const edge of EDGE) {
    const route = (course.platforms.length ? null : yield* search(course, false, edge)) ?? (yield* search(course, true, edge));
    if (route) return route;
    if (!course.platforms.length && !course.pits.length) break;
  }
  return null;
}

export function findRoute(course: Course): Step[] | null {
  const work = routeWork(course);
  for (;;) {
    const { done, value } = work.next();
    if (done) return value;
  }
}

function* search(course: Course, double: boolean, edge: number): Generator<void, Step[] | null> {
  const { from, to, stretch, obstacles, pace, platforms, pits, via = [] } = course;
  // 物理完全照遊戲，只是不在平台、坑洞的邊緣起跳或落地
  const brink = pits.map((p) => ({ x: p.x - edge, w: p.w + edge * 2 }));
  const steady = (x: number, h: number): boolean => (h === 0 ? !overPit(x, brink) : platforms.some((p) => p.h === h && x > p.x + edge && x < p.x + p.w - edge));
  const things = [...obstacles.map((o) => [o.x, o.x]), ...pits.map((p) => [p.x, p.x + p.w]), ...platforms.map((p) => [p.x, p.x]), ...via.map((v) => [v.x, v.x])];
  const centers = things.map(([a, b]) => (a + b) / 2);

  /** 從 node 出發走到下一個能做決定的地方；撞到就回傳 null */
  const travel = (node: Node, second: number | null, cost: number): Node | null => {
    const body = { ...node.body };
    const steps: Step[] = [];
    const jumping = second !== null;
    let { x } = node;
    let flew = false;
    if (jumping && !steady(x, body.h)) return null;
    for (let i = 0; ; i++) {
      if (body.grounded && i > 0 && (jumping || i >= GRAIN)) break;
      const before = x;
      x += BASE_SPEED * paceAt(x, pace) * DT;
      const jump = jumping && (i === 0 || i === second);
      const high = body.h;
      stepBody(body, x, { jump, slide: false }, DT, { pits, platforms });
      flew ||= !body.grounded;
      // 剛好擦過平台邊緣：早一點就會站上去、晚一點就掉下去，不採用
      if (platforms.some((p) => high >= p.h && body.h < p.h && x > p.x - GRAZE && x < p.x + p.w + GRAZE)) return null;
      if (body.h <= -PIT_DEPTH / 4 || (body.grounded && body.h === 0 && overPit(x, brink))) return null;
      if (via.some((v) => before < v.x && x >= v.x && (body.h < (v.min ?? -Infinity) || body.h > (v.max ?? Infinity)))) return null;
      for (const o of obstacles) {
        if (Math.abs(o.x - x) > 130) continue;
        const box = obstacleBox(o.kind, o.x, x, stretch, o.up);
        if (body.grounded && !body.sliding && near(bodyBox(body, x), box, TIGHT)) body.sliding = true;
        const me = bodyBox(body, x);
        if (near(me, box, TIGHT)) return null;
        if (!body.sliding && near(me, box, ROOMY)) cost += CLOSE_COST;
      }
      if (body.sliding) cost += SLIDE_COST;
      if (platforms.some((p) => x > p.x && x < p.x + p.w && body.h < p.h - 1)) cost += BELOW_COST;
      steps.push({ x, h: body.h, move: body.sliding ? 'slide' : body.grounded ? 'run' : 'air', jump });
      body.sliding = false;
      // 下一段從地面開始，所以要在這一段裡落地
      if (x > to && !body.grounded) return null;
    }
    // 剛落地還來不及反應，落點又緊貼邊緣的路線不採用
    if (flew && (!steady(x, body.h) || (!platforms.length && overPit(x + 14, brink)))) return null;
    if (jumping) {
      const over = centers.filter((c) => c > node.x && c < x);
      if (over.length) cost += OFF_COST * Math.abs((node.x + x) / 2 - over.reduce((a, b) => a + b) / over.length);
    }
    return { x, body, cost, steps, prev: node, fresh: flew };
  };

  // 依位置分格，每格同一高度只留代價最低的；一路往右推進
  const cell = BASE_SPEED * paceAt(from, pace) * DT * GRAIN;
  const slots: Map<number, Node>[] = [];
  const put = (node: Node | null, after = -1): void => {
    if (!node) return;
    // 一定要放進後面的格子，才不會因為小數誤差留在處理過的這一格
    const slot = (slots[Math.max(after + 1, Math.floor((node.x - from) / cell))] ??= new Map());
    const key = Math.round(node.body.h) * 2 + Number(node.fresh);
    const old = slot.get(key);
    if (!old || node.cost < old.cost) slot.set(key, node);
  };
  put({ x: from, body: newBody(), cost: 0, steps: [], prev: null, fresh: false });
  let best: Node | null = null;
  for (let i = 0; i < slots.length; i++) {
    for (const node of slots[i]?.values() ?? []) {
      if (best && node.cost >= best.cost) continue;
      if (node.x >= to) {
        if (node.body.h === 0) best = node;
        continue;
      }
      put(travel(node, null, node.cost), i);
      yield;
      if (node.fresh) continue;
      const reach = node.x + BASE_SPEED * paceAt(node.x, pace) * (double ? REACH.double : REACH.single);
      if (!things.some(([a, b]) => b > node.x && a < reach)) continue;
      put(travel(node, Infinity, node.cost + JUMP_COST), i);
      if (double) {
        for (const second of SECOND) {
          put(travel(node, second, node.cost + DOUBLE_COST), i);
          yield;
        }
      }
    }
  }
  if (!best) return null;
  const parts: Step[][] = [];
  for (let n: Node | null = best; n; n = n.prev) parts.push(n.steps);
  return parts.reverse().flat();
}

/** 點心離腳底的高度：貼地時低低一排，跳起來後移到身體中間，早跳晚跳一點都吃得到 */
const lift = ({ h, move }: Step): number => (move === 'slide' ? 18 : 26 + Math.min(18, Math.max(0, h) * 0.3));

/** 路線在 x 的點心位置 */
export function routeHeight(route: readonly Step[], x: number): number {
  const step = route.find((s) => s.x >= x) ?? route[route.length - 1];
  return step ? step.h + lift(step) : 36;
}

/** 沿著路線等距排點心：從起跳連到落地、蹲下的整段；純跑步的路段只留短短的連接 */
export function snackLine(route: readonly Step[], gap: number, lead: number): { x: number; h: number }[] {
  if (!route.length) return [];
  const moves = route.filter((s) => s.move !== 'run' || s.h > 0);
  // 沒有障礙的喘息段就整段鋪
  const busy = (moves.length ? moves : route).map((s) => s.x);
  const points: { x: number; h: number }[] = [];
  let next = route[0].x;
  let k = 0;
  for (const step of route) {
    while (k < busy.length && busy[k] < step.x - lead) k++;
    if (step.x < next || k >= busy.length || busy[k] > step.x + lead) continue;
    points.push({ x: step.x, h: step.h + lift(step) });
    next = step.x + gap;
  }
  return points;
}
