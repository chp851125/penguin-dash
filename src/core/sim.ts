import { BASE_SPEED, bodyBox, FLY_RANGE, lateAt, newBody, overlaps, overPit, paceAt, PIT_DEPTH, stepBody, stretchAt, type Body, type Input as BodyInput, type Pit, type Platform } from './body';
import { ITEM, POWERS, type ItemKind } from './items';
import { BEAT, mapSeed, type MapDef } from './maps';
import type { PenguinId } from './penguins';
import { obstacleBox, obstacleShift, type ObstacleKind } from './obstacles';
import { FIRST_STACK, PATTERNS, REST, type Pattern } from './patterns';
import { makeRng, pick, pickWeighted, type Rng } from './rng';
import { routeHeight, routeWork, snackLine, type Step } from './route';
import { Skills } from './skills';
import { spread } from './stages';
import { BASE_STATS, type Stats } from './stats';

export const STEP = 1 / 120;
const SPAWN_AHEAD = 1500;
/** 提早這麼多開始算下一段的路線，每個畫面算一點，才不會一次算完而頓一下 */
const PLAN_AHEAD = 1100;
const PLAN_TRIES = 40;
/** 寬螢幕左邊看得到比較遠，離開畫面才移除 */
const KEEP_BEHIND = 1000;
const SODA_HEAL = 18;
const DASH_TIME = 4;
const GIANT_TIME = 5;
const MAGNET_TIME = 7;
export const DASH_SPEED = 1.5;
const MAGNET_RANGE = 230;
const BREAK_SCORE = 200;
const RELAY_HP = 0.6;
export const GIANT_SIZE = 2;
export const STARS_NEEDED = 5;
/** 跑到這個距離後，第 1～5 級的片段都會出現；第 6 級要等速度到頂（見 lateAt） */
const FULL_DIFFICULTY = 9000;
/** 開場這段只出最簡單的片段，也沒有斷層，讓人暖身 */
const WARM_UP = 3000;
/** 最近出現過的這幾個片段先不再出 */
const MEMORY = 6;
/** 到這裡還沒遇過會動的敵人就先出一個 */
const FOE_BY = 8000;
/** 後期有這個機率把整片食物換成平常的片段 */
const LATE_SWAP = 0.8;
const MINI_HEAL = 8;
const HEART_SCORE = 400;
/** 里程回復的間隔（px） */
const WALK_GAP = 5000;
/** 點心的間距固定，跑得快也是緊緊一排；LEAD 是跳躍、滑行前後多鋪多長（基礎速度下的 px） */
const SNACK_GAP = 44;
const SNACK_LEAD = 30;
/** 特殊道具比同一處的點心高多少 */
const SLOT_RISE = 24;
/** 排滿食物的地方前後留多少空，以及走道食物跳過障礙的高度與半寬（秒） */
const CLEAR = 24;
const HOP = 105;
const HOP_TIME = 0.32;
const HOPPED: readonly ObstacleKind[] = ['low', 'pop', 'walk'];
/** 每跑這麼遠，路上金幣的價值就再加一級 */
const RICH_GAP = 3000;
const RICH_STEP = 0.1;
export const RICH_MAX = 2;
/** 體力每秒減少的量，以及每過一秒再多減多少 */
const DRAIN = 1.9;
const DRAIN_GROW = 0.024;

/** 跑到 x 時，一枚金幣值多少 */
export const coinRateAt = (x: number): number => Math.min(RICH_MAX, 1 + Math.floor(Math.max(0, x) / RICH_GAP) * RICH_STEP);

export interface Input extends BodyInput {
  /** 跳躍鍵是否按住：獎勵時間用來上升 */
  held?: boolean;
}
export interface Obstacle { id: number; kind: ObstacleKind; x: number; stretch: number; broken: boolean; /** 整個墊高多少 */ up?: number; /** 道具牆的一部分 */ wall?: boolean }
export interface PlacedPlatform extends Platform { id: number; stretch?: number }
export interface PlacedPit extends Pit { id: number }
export interface Item {
  id: number;
  kind: ItemKind;
  x: number;
  h: number;
  /** 道具牆的鑰匙 */
  key?: boolean;
  /** 整片食物的第幾列，同一列長得一樣 */
  row?: number;
  /** 最近一次被磁鐵拉動的時間與位移，給畫面補間用 */
  pulled?: { time: number; dx: number; dh: number };
}

export type SimEvent =
  | { type: 'pickup'; kind: ItemKind; x: number; h: number }
  | { type: 'break'; x: number; kind: ObstacleKind; zap: boolean }
  | { type: 'jump'; stage: number }
  /** 跑得夠遠，路上的金幣變得更值錢 */
  | { type: 'rich'; rate: number }
  /** 企鵝技能、搭檔能力發動 */
  | { type: 'skill' | 'pet'; id: PenguinId }
  /** 障礙變成點心 */
  | { type: 'morph'; x: number; kind: ObstacleKind }
  | { type: 'dodge'; points: number }
  | { type: 'skillEnd' | 'land' | 'slide' | 'hit' | 'fall' | 'block' | 'bonus' | 'bonusEnd' | 'relay' | 'revive' | 'speedup' | 'over' };

export interface SimOptions {
  map: MapDef;
  /** 不給就用地圖固定的種子 */
  seed?: number;
  stats?: Stats;
  /** 接力企鵝的數值；沒有就不接力 */
  relay?: Stats | null;
}

/** 一場跑酷的完整狀態。不依賴畫面，固定步長推進 */
export class Sim {
  time = 0;
  x = 0;
  /** 目前實際速度（含衝刺） */
  speed = BASE_SPEED;
  readonly body: Body = newBody();
  stats: Stats;
  hp: number;
  /** 未乘上結算倍率、含小數的累計 */
  score = 0;
  coins = 0;
  over = false;
  relayed = false;
  /** 掉進斷層而結束 */
  fallen = false;
  private umbrellaUsed = false;
  private rescued = false;

  invincible = 0;
  hurt = 0;
  /** 掉坑後被小雨傘帶回來的剩餘時間 */
  bubble = 0;
  dash = 0;
  giant = 0;
  magnet = 0;
  shield = false;
  stars = 0;
  bonus = 0;
  /** 威力道具結束後的短暫保護 */
  grace = 0;
  ignorePits = false;

  obstacles: Obstacle[] = [];
  platforms: PlacedPlatform[] = [];
  pits: PlacedPit[] = [];
  items: Item[] = [];
  /** 這次 advance 期間發生的事，給畫面與音效用 */
  events: SimEvent[] = [];

  private readonly rng: Rng;
  private readonly map: MapDef;
  private readonly relay: Stats | null;
  private pace: number;
  private nextId = 1;
  private cursor = 700;
  private lastPattern = '';
  private recent: string[] = [];
  /** 跑到 flow 的第幾格 */
  private beat = 0;
  /** 正在準備的下一段 */
  private plan: { pattern: Pattern; at: number; stretch: number; work: Generator<void, Step[] | null>; route?: Step[] } | null = null;
  private metStack = false;
  private metFoe = false;
  private carry = 0;
  /** 最後一步的位移，給畫面補間用 */
  private readonly last = { dx: 0, dh: 0 };
  private trailCount = 0;
  /** 最近排好的難路段（還在排時 to 是預定的終點），以及下一段的位置 */
  private trials: { from: number; to: number }[] = [];
  private trialAt: number;
  private trialEnd = 0;
  /** 下一個補給、星星、威力道具最早出現的位置。用距離而不是時間，每次才會一樣 */
  private sodaAt = 3000;
  private starAt = 2000;
  private powerAt = 2800;
  /** 獎勵時間飛過的路段：片段照常往下抽，但不放到場上 */
  private skipTo = 0;
  private skippedSoda = false;
  readonly skills: Skills;

  constructor({ map, seed = mapSeed(map.id), stats = BASE_STATS, relay = null }: SimOptions) {
    this.map = map;
    this.pace = BASE_SPEED * map.pace;
    this.speed = this.pace;
    this.trialAt = (map.trial?.first ?? Infinity) * 10;
    this.rng = makeRng(seed);
    this.stats = stats;
    this.relay = relay;
    this.hp = stats.hpMax;
    this.dash = stats.startDash;
    this.shield = stats.startShield;
    this.skills = new Skills(this);
  }

  /** 推進任意長度的時間；input.jump 只在第一步生效 */
  advance(seconds: number, input: Input): void {
    this.events = [];
    this.carry += Math.min(seconds, 0.1);
    this.prepare(PLAN_TRIES);
    let jump = input.jump;
    while (this.carry >= STEP && !this.over) {
      this.carry -= STEP;
      this.step({ ...input, jump });
      jump = false;
    }
    // 還沒累積到一步就先記住按鍵，避免高更新率螢幕漏掉跳躍
    if (jump) this.body.buffer = Math.max(this.body.buffer, 0.12);
  }

  /** 畫面時間落後最後一步多少（0～1 步）。螢幕更新率和 120 步對不齊時，靠它補出中間位置，捲動才會平均 */
  private get lag(): number {
    return 1 - Math.min(1, this.carry / STEP);
  }

  /** 畫面要用的前進距離與離地高度 */
  get viewX(): number {
    return this.x - this.last.dx * this.lag;
  }

  get viewH(): number {
    return this.body.h - this.last.dh * this.lag;
  }

  /** 道具畫在哪裡；被磁鐵吸住的也要一起補間 */
  viewItem({ x, h, pulled }: Item): { x: number; h: number } {
    if (pulled?.time !== this.time) return { x, h };
    return { x: x - pulled.dx * this.lag, h: h - pulled.dh * this.lag };
  }

  get size(): number {
    return this.giant > 0 ? GIANT_SIZE : 1;
  }

  /** 走了幾公尺 */
  get meters(): number {
    return Math.floor(this.x / 10);
  }

  /** 含距離分與結算倍率的總分 */
  get total(): number {
    return Math.floor((this.score + this.meters * this.stats.distanceScore) * this.stats.finalScore);
  }

  /** 目前一枚金幣值多少 */
  get coinRate(): number {
    return coinRateAt(this.x);
  }

  /** 是否正在這張地圖的難路段裡 */
  get trial(): boolean {
    return this.trials.some((t) => this.x >= t.from && this.x < t.to);
  }

  /** 目前撿到的金幣 */
  get earned(): number {
    return Math.floor(this.coins);
  }

  /** 結算金幣：撿到的加上每 100 分 1 枚的分數獎金，再乘上加成 */
  get reward(): number {
    return Math.floor((this.coins + this.total / 100) * this.stats.finalCoins);
  }

  private step(input: Input): void {
    const dt = STEP;
    this.time += dt;
    const ratio = this.paceAt(this.x);
    if (Math.floor(ratio * 5) > Math.floor((this.pace / BASE_SPEED) * 5)) this.events.push({ type: 'speedup' });
    this.pace = BASE_SPEED * ratio;
    this.speed = this.pace * (this.dash > 0 ? DASH_SPEED : 1);
    const before = this.x;
    const height = this.body.h;
    this.x += this.speed * dt;
    if (this.stats.walkHeal && Math.floor(this.x / WALK_GAP) > Math.floor(before / WALK_GAP)) this.heal(this.stats.walkHeal);
    if (this.coinRate > coinRateAt(before)) this.events.push({ type: 'rich', rate: this.coinRate });
    this.countdown(dt);
    this.spawn();
    if (this.bonus > 0) this.fly(input, dt);
    else {
      this.skills.tick(dt);
      if (this.skills.flying) this.skills.steer(Boolean(input.held || input.jump), dt);
      else this.move(input, dt);
      // 掉進斷層就停在這裡，不再結算撞擊、復活或接力
      if (this.over) return;
      this.collide();
      this.drain(dt);
    }
    this.pull(dt);
    this.collect();
    this.cleanup();
    this.last.dx = this.x - before;
    this.last.dh = this.body.h - height;
  }

  private countdown(dt: number): void {
    const powered = this.dash > 0 || this.giant > 0 || this.skills.smashing;
    this.invincible = Math.max(0, this.invincible - dt);
    this.hurt = Math.max(0, this.hurt - dt);
    this.magnet = Math.max(0, this.magnet - dt);
    this.grace = Math.max(0, this.grace - dt);
    if (this.bonus > 0) return;
    this.dash = Math.max(0, this.dash - dt);
    this.giant = Math.max(0, this.giant - dt);
    if (powered && this.dash <= 0 && this.giant <= 0) this.grace = 0.9;
    // 保護結束時如果正好在坑上，等走過去才恢復
    if (powered || this.grace > 0 || this.skills.safe) this.ignorePits = true;
    else if (!overPit(this.x, this.pits)) this.ignorePits = false;
  }

  private move(input: Input, dt: number): void {
    const b = this.body;
    if (this.bubble > 0) {
      this.bubble = Math.max(0, this.bubble - dt);
      b.h += (150 - b.h) * Math.min(1, dt * 7);
      b.v = 0;
      b.jumps = 0;
      b.grounded = false;
      b.sliding = false;
      return;
    }
    const wasGrounded = b.grounded;
    const wasSliding = b.sliding;
    const stage = stepBody(b, this.x, input, dt, this, 2);
    if (stage) {
      this.events.push({ type: 'jump', stage });
      if (stage === 2) this.score += this.stats.doubleJumpScore;
      this.skills.onJump(stage);
    }
    if (b.sliding) this.score += this.stats.slideScore * dt;
    if (!wasGrounded && b.grounded) this.events.push({ type: 'land' });
    if (!wasSliding && b.sliding) this.events.push({ type: 'slide' });
    if (b.h < -PIT_DEPTH) this.fall();
  }

  private fly(input: Input, dt: number): void {
    const b = this.body;
    b.v = Math.max(-430, Math.min(430, b.v + (input.held || input.jump ? 2100 : -1700) * dt));
    b.h += b.v * dt;
    if (b.h < FLY_RANGE.min || b.h > FLY_RANGE.max) {
      b.h = Math.max(FLY_RANGE.min, Math.min(FLY_RANGE.max, b.h));
      b.v = 0;
    }
    this.bonus -= dt;
    if (this.bonus > 0) return;
    this.bonus = 0;
    this.grace = 1.2;
    b.v = 0;
    b.jumps = 0;
    this.events.push({ type: 'bonusEnd' });
  }

  private startBonus(): void {
    this.stars = 0;
    this.bonus = this.stats.bonusTime;
    this.skills.interrupt();
    this.events.push({ type: 'bonus' });
    Object.assign(this.body, { grounded: false, sliding: false, v: 380, jumps: 0 });
    this.bubble = 0;
    this.obstacles = [];
    this.platforms = [];
    this.pits = [];
    this.items = [];
    const from = this.x + 260;
    // 飛行期間會持續加速，多留一點距離
    const to = this.x + this.pace * this.bonus * 1.05;
    for (let x = from, i = 0; x < to; x += 46, i++) {
      const h = 170 + 105 * Math.sin((x - from) / 230);
      const kind: ItemKind = i % 16 === 15 ? 'bigCoin' : i % 8 === 7 ? 'bigJelly' : i % 4 === 3 ? 'coin' : 'jelly';
      this.addItem(kind, x, h);
      if (kind === 'jelly' || kind === 'coin') this.addItem('jelly', x, h + 46);
    }
    this.skipTo = to + 500;
    this.skippedSoda = false;
  }

  private fall(): void {
    this.events.push({ type: 'fall' });
    // 掉進斷層就直接結束，不接力也不復活；只有帶小雨傘時每場能飄回來一次
    if (!this.stats.umbrella || this.umbrellaUsed) {
      this.hp = 0;
      this.fallen = true;
      this.over = true;
      this.events.push({ type: 'over' });
      return;
    }
    this.umbrellaUsed = true;
    this.hp -= this.stats.fallDamage;
    this.bubble = 1.1;
    this.hurt = 0.4;
    this.skills.onHit();
    this.invincible = Math.max(this.invincible, 2.4);
  }

  private collide(): void {
    if (this.skills.safe) return;
    const smash = this.dash > 0 || this.giant > 0 || this.skills.smashing;
    if (!smash && (this.invincible > 0 || this.grace > 0)) return;
    const me = bodyBox(this.body, this.x, this.size);
    for (const o of this.obstacles) {
      if (o.broken || Math.abs(o.x - this.x) > 110) continue;
      if (!overlaps(me, obstacleBox(o.kind, o.x, this.x, o.stretch, o.up))) continue;
      if (smash) this.smash(o, false);
      else {
        this.hit();
        return;
      }
    }
  }

  smash(o: Obstacle, zap: boolean): void {
    o.broken = true;
    this.score += BREAK_SCORE * this.stats.breakScore;
    this.events.push({ type: 'break', x: this.where(o), kind: o.kind, zap });
    this.skills.onBreak();
  }

  /** 障礙目前真正的位置（會動的敵人和落點不同） */
  where(o: Obstacle): number {
    return o.x + obstacleShift(o.kind, o.x - this.x, o.stretch);
  }

  private hit(): void {
    if (this.shield) {
      this.shield = false;
      this.score += this.stats.blockScore;
      this.events.push({ type: 'block' });
      this.skills.onBlock();
    } else {
      this.events.push({ type: 'hit' });
      this.hp -= this.stats.hitDamage;
      this.hurt = 0.5;
      this.skills.onHit();
    }
    this.invincible = this.stats.invincible;
  }

  private drain(dt: number): void {
    const s = this.stats;
    const low = this.hp < s.hpMax * 0.25 ? s.lowDrain : 1;
    this.hp -= (DRAIN + DRAIN_GROW * this.time) * this.skills.drain * s.drain * low * dt;
    if (this.hp > 0) return;
    if (this.skills.rescue() || this.rescue()) {
      this.invincible = 2;
      this.events.push({ type: 'revive' });
    } else if (this.relay && !this.relayed) {
      this.relayed = true;
      this.stats = this.relay;
      this.skills.reset();
      this.hp = this.relay.hpMax * Math.min(1, RELAY_HP + this.relay.relayHp);
      this.dash = 2;
      this.events.push({ type: 'relay' });
    } else {
      this.hp = 0;
      this.over = true;
      this.events.push({ type: 'over' });
    }
  }

  /** 寶物的復活，每場一次 */
  private rescue(): boolean {
    if (!this.stats.rescue || this.rescued) return false;
    this.rescued = true;
    this.hp = Math.min(this.stats.hpMax, this.stats.rescue);
    return true;
  }

  /** 給予短暫保護，落在坑上也不會掉下去 */
  protect(seconds: number): void {
    this.grace = Math.max(this.grace, seconds);
  }

  private pull(dt: number): void {
    const range = this.magnet > 0 ? MAGNET_RANGE : this.stats.reach;
    if (!range) return;
    const cy = this.body.h + 45 * this.size;
    for (const it of this.items) {
      const dx = this.x - it.x;
      const dy = cy - it.h;
      const d = Math.hypot(dx, dy);
      if (d < 4 || d > range) continue;
      const move = Math.min(1, (780 * dt) / d);
      it.pulled = { time: this.time, dx: dx * move + this.speed * dt, dh: dy * move };
      it.x += it.pulled.dx;
      it.h += it.pulled.dh;
    }
  }

  private collect(): void {
    const me = bodyBox(this.body, this.x, this.size);
    const [left, right, low, high] = [me.left - 18, me.right + 18, me.bottom - 16, me.top + 16];
    // 每一步都會跑，場上可能有幾百顆，所以沒吃到時不建立新陣列
    const touch = (it: Item): boolean => it.x > left && it.x < right && it.h > low && it.h < high;
    if (!this.items.some(touch)) return;
    const taken = this.items.filter(touch);
    this.items = this.items.filter((it) => !taken.includes(it));
    // 吃到最後一顆星會清空場上道具，所以先移除再逐一結算
    taken.forEach((it) => this.pickup(it));
  }

  /** 直接吃掉場上的一個道具 */
  take(it: Item): void {
    this.items = this.items.filter((other) => other !== it);
    this.pickup(it);
  }

  private worth(kind: ItemKind): number {
    const { snackScore, starScore } = this.stats;
    if (kind === 'special') return this.skills.points * snackScore;
    if (kind === 'petTreat') return this.skills.petPoints * snackScore;
    if (kind === 'jelly' || kind === 'bigJelly') return ITEM[kind].score * snackScore;
    if (kind === 'star') return ITEM.star.score + starScore;
    if (kind === 'heart') return HEART_SCORE * (this.stats.skill?.k ?? 1);
    return ITEM[kind].score;
  }

  private pickup({ kind, x, h }: Item): void {
    const s = this.stats;
    this.events.push({ type: 'pickup', kind, x, h });
    this.score += this.worth(kind);
    this.coins += ITEM[kind].coins * s.coinValue * this.coinRate;
    switch (kind) {
      case 'soda':
        this.heal(SODA_HEAL * s.heal);
        break;
      case 'miniSoda':
        this.heal(MINI_HEAL);
        break;
      case 'magnet':
        this.magnet = Math.max(this.magnet, MAGNET_TIME * s.powerTime);
        break;
      case 'dash':
        this.dash = Math.max(this.dash, DASH_TIME * s.powerTime);
        break;
      case 'giant':
        this.giant = Math.max(this.giant, GIANT_TIME * s.powerTime);
        break;
      case 'shield':
        this.shield = true;
        break;
      case 'star':
        this.stars += 1;
        if (this.stars >= STARS_NEEDED && this.bonus <= 0) this.startBonus();
        break;
    }
    this.skills.onPickup(kind, x);
  }

  heal(amount: number): void {
    this.hp = Math.min(this.stats.hpMax, this.hp + amount);
  }

  /** 這張地圖跑到 x 時的速度倍率 */
  private paceAt(x: number): number {
    return paceAt(x, this.map.pace);
  }

  /** 先選好下一段並算它的路線，最多試 tries 種走法。算多算少只影響何時算完，不影響結果 */
  private prepare(tries: number): void {
    const at = this.cursor;
    if (at > this.x + SPAWN_AHEAD + PLAN_AHEAD) return;
    if (this.plan?.at !== at) {
      const pattern = this.choose();
      const stretch = stretchAt(this.paceAt(at), lateAt(at));
      this.plan = { pattern, at, stretch, work: routeWork({ ...this.build(pattern, at, stretch), from: at, to: at + pattern.len * stretch, stretch, pace: this.map.pace }) };
    }
    const { plan } = this;
    for (let i = 0; plan && !plan.route && i < tries; i++) {
      const { done, value } = plan.work.next();
      if (done) plan.route = value ?? [];
    }
  }

  /** 片段放到 at 之後的實際位置 */
  private build(p: Pattern, at: number, stretch: number) {
    return {
      obstacles: p.obstacles?.map(([kind, x, up]) => ({ kind, x: at + x * stretch, up })) ?? [],
      pits: p.pits?.map(([x, w]) => ({ x: at + x * stretch, w: w * stretch })) ?? [],
      platforms: p.platforms?.map(([x, h, w]) => ({ x: at + x * stretch, h, w: w * stretch, rise: p.rise, stretch })) ?? [],
      key: p.key && { ...p.key, x: at + p.key.x * stretch },
    };
  }

  private spawn(): void {
    while (this.cursor < this.x + SPAWN_AHEAD) {
      this.prepare(Infinity);
      const { pattern, stretch, route } = this.plan!;
      const skip = this.cursor < this.skipTo;
      this.place(pattern, this.cursor, stretch, skip, route!);
      if (!skip && this.skippedSoda) {
        // 飛過的路段若有補給，落地後補一瓶
        this.skippedSoda = false;
        this.addItem('soda', this.cursor + 90, 60);
      }
      this.cursor += pattern.len * stretch;
      this.planTrial();
    }
  }

  /** 難路段：每張地圖每隔一段距離，連續出自己最拿手的片段，至少跑滿設定的秒數 */
  private planTrial(): void {
    const { trial } = this.map;
    if (!trial || this.cursor < this.trialEnd) return;
    if (this.trialEnd) {
      // 剛排完一段：終點對齊最後一個片段
      this.trials[this.trials.length - 1].to = this.cursor;
      this.trialAt = this.cursor + trial.every * 10;
      this.trialEnd = 0;
    }
    if (this.cursor < this.trialAt) return;
    // 路上還會加速，用終點附近的速度換算距離
    this.trialEnd = this.cursor + trial.seconds * BASE_SPEED * this.paceAt(this.cursor + trial.seconds * 600);
    this.trials = [...this.trials.filter((t) => t.to > this.x), { from: this.cursor, to: this.trialEnd }];
  }

  private choose(): Pattern {
    const next = this.pickPattern();
    this.lastPattern = next.id;
    this.metFoe ||= next.tag === 'foe';
    this.recent = [...this.recent, next.id].slice(-MEMORY);
    return next;
  }

  /** 依權重抽一個，盡量避開最近出現過的 */
  private draw(pool: readonly Pattern[], weight: (p: Pattern) => number): Pattern {
    const fresh = pool.filter((p) => !this.recent.includes(p.id));
    return pickWeighted(this.rng, fresh.length ? fresh : pool, weight);
  }

  private pickPattern(): Pattern {
    const { trial, rank, flow } = this.map;
    // 速度到頂後改由第 6 級片段接手，越跑出現得越多
    const late = lateAt(this.cursor);
    const fits = (p: Pattern, limit: number): boolean => (p.level === 6 ? late > 0 : p.level <= limit);
    const share = (p: Pattern): number => (p.level === 6 ? late : 1);
    if (trial && this.cursor < this.trialEnd) {
      const limit = 3 + 2 * Math.min(1, this.cursor / FULL_DIFFICULTY);
      const wave = PATTERNS.filter((p) => trial.tags.includes(p.tag) && p.level > 1 && fits(p, limit) && p.id !== this.lastPattern);
      return this.draw(wave, (p) => share(p) * p.level ** (1 + late * 2));
    }
    // 跑得越遠、地圖越後面，難的片段越早加入，簡單的越來越少，喘息段也漸漸消失
    const far = Math.min(1, this.cursor / FULL_DIFFICULTY + rank * 0.35);
    const warm = this.cursor < WARM_UP * (1 - rank * 0.5);
    if (!warm && !this.metStack && this.map.weights.stack) {
      this.metStack = true;
      return PATTERNS.find((p) => p.id === FIRST_STACK)!;
    }
    const cap = warm ? 1 : 2 + far * 3;
    // 照這張地圖的段落順序走；平常的片段依地圖特色抽
    const next = BEAT[flow[this.beat++ % flow.length]];
    const swap = next === 'feast' && late > 0 && this.rng() < LATE_SWAP * late;
    const tag = swap ? undefined : !this.metFoe && this.cursor > FOE_BY && this.map.weights.foe ? 'foe' : next;
    if (tag) {
      const stages = PATTERNS.filter((p) => p.tag === tag && fits(p, cap) && !(warm && p.pits));
      if (stages.length) return this.draw(stages, (p) => share(p) * p.level ** (far * 1.6 + late * 1.8));
    }
    const pool = PATTERNS.filter((p) => fits(p, cap) && !(warm && p.pits) && p.id !== this.lastPattern && this.map.weights[p.tag]);
    if (!pool.length || (this.lastPattern && this.lastPattern !== REST.id && this.rng() < 0.08 * (1 - far))) return REST;
    return this.draw(pool, (p) => (this.map.weights[p.tag] ?? 0) * share(p) * p.level ** (far * 3.2 + late * 1.8));
  }

  newId(): number {
    return this.nextId++;
  }

  addItem(kind: ItemKind, x: number, h: number): number {
    const id = this.newId();
    this.items.push({ id, kind, x, h });
    return id;
  }

  private place(p: Pattern, at: number, stretch: number, skip: boolean, route: Step[]): void {
    const { obstacles, pits, platforms, key } = this.build(p, at, stretch);
    const foods = p.food ?? [];
    // 已經排滿食物的範圍不再鋪路線點心
    const full = foods.filter((f) => f.full).map((f) => [at + f.from * stretch - CLEAR, at + f.to * stretch + CLEAR]);
    const snacks = snackLine(route, SNACK_GAP, SNACK_LEAD * stretch).filter(({ x }) => !full.some(([a, b]) => x > a && x < b));
    if (skip) {
      this.trailCount += snacks.length;
      if (p.slot && this.slotItem(at) === 'soda') this.skippedSoda = true;
      return;
    }
    obstacles.forEach((o) => this.obstacles.push({ ...o, id: this.nextId++, stretch, broken: false }));
    // 道具牆：下面兩層、上面尖刺，中間的縫鑽不過去
    p.walls?.forEach((x) => (['stack', 'ceil'] as const).forEach((kind) => this.obstacles.push({ id: this.nextId++, kind, x: at + x * stretch, stretch, broken: false, wall: true })));
    snacks.forEach(({ x, h }) => {
      // 每 5 顆放 1 枚金幣，每 23 顆放 1 顆大軟糖
      const n = ++this.trailCount;
      const kind: ItemKind = n % 23 === 0 ? 'bigJelly' : n % 61 === 0 ? 'bigCoin' : n % 5 === 0 ? 'coin' : this.skills.id === 'strawberry' ? 'special' : 'jelly';
      this.addItem(kind, x, h);
    });
    // 跳過障礙時走道上的食物跟著抬高；和障礙、路線點心或道具重疊的不放
    const half = BASE_SPEED * this.paceAt(at) * HOP_TIME;
    const slotX = at + (p.slot ?? -1) * stretch;
    for (const food of foods) {
      const bumps = food.hop ? obstacles.filter((o) => HOPPED.includes(o.kind) && Math.abs((o.up ?? 0) - food.h) < 60) : [];
      for (const { kind, x, h: base, row } of spread(food, at, stretch)) {
        const h = base + Math.max(0, ...bumps.map((o) => HOP * (1 - ((x - o.x) / half) ** 2)));
        const taken = (o: { x: number; h: number }, room: number): boolean => Math.abs(o.x - x) < room && Math.abs(o.h - h) < room;
        const blocked = this.obstacles.some((o) => {
          if (Math.abs(o.x - x) > 90) return false;
          const b = obstacleBox(o.kind, o.x, o.x, stretch, o.up);
          return x > b.left - 16 && x < b.right + 16 && h > b.bottom - 14 && h < b.top + 14;
        });
        if (!blocked && !snacks.some((s) => taken(s, 32)) && !(key && taken(key, 50)) && Math.abs(x - slotX) > 30) this.items.push({ id: this.nextId++, kind, x, h, row });
      }
    }
    if (key) this.items.push({ id: this.nextId++, kind: key.kind, x: key.x, h: key.h, key: true });
    if (p.slot) {
      const kind = this.slotItem(at);
      if (kind) this.addItem(kind, slotX, routeHeight(route, slotX) + SLOT_RISE);
    }
    pits.forEach((pit) => this.pits.push({ ...pit, id: this.nextId++ }));
    platforms.forEach((platform) => this.platforms.push({ ...platform, id: this.nextId++ }));
  }

  /** 決定片段的特殊道具位置要放什麼。間隔以秒計，換算成當時速度下的距離 */
  private slotItem(at: number): ItemKind | null {
    const after = (seconds: number): number => at + seconds * BASE_SPEED * this.paceAt(at);
    if (at >= this.sodaAt) {
      this.sodaAt = after(14);
      return 'soda';
    }
    if (at >= this.starAt) {
      this.starAt = after(8);
      return 'star';
    }
    if (at >= this.powerAt) {
      this.powerAt = after(11);
      return pick(this.rng, POWERS);
    }
    return null;
  }

  private cleanup(): void {
    const edge = this.x - KEEP_BEHIND;
    if (this.items.length && this.items[0].x < edge) this.items = this.items.filter((it) => it.x >= edge);
    if (this.obstacles.length && this.obstacles[0].x < edge) this.obstacles.shift();
    if (this.pits.length && this.pits[0].x + this.pits[0].w < edge) this.pits.shift();
    if (this.platforms.length && this.platforms[0].x + this.platforms[0].w < edge) this.platforms.shift();
  }
}
