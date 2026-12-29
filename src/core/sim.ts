import { BASE_SPEED, bodyBox, newBody, overlaps, PIT_DEPTH, stepBody, type Body, type Input, type Pit, type Platform } from './body';
import { obstacleBox, type ObstacleKind } from './obstacles';
import { ITEM, type ItemKind } from './items';
import { PATTERNS, REST, trailPoints, type Pattern } from './patterns';
import type { MapDef } from './maps';
import { makeRng, pickWeighted, type Rng } from './rng';

export const STEP = 1 / 120;
const SPAWN_AHEAD = 1500;
const KEEP_BEHIND = 500;
export const HP_MAX = 100;
const HIT_DAMAGE = 14;
const FALL_DAMAGE = 20;
const SODA_HEAL = 18;
const SODA_EVERY = 14;

export interface Obstacle { id: number; kind: ObstacleKind; x: number; stretch: number; broken: boolean }
export interface PlacedPlatform extends Platform { id: number }
export interface PlacedPit extends Pit { id: number }

export interface Item { id: number; kind: ItemKind; x: number; h: number }

export type SimEvent = { type: 'pickup'; kind: ItemKind; x: number; h: number } | { type: 'jump'; stage: number } | { type: 'land' | 'slide' | 'hit' | 'fall' | 'over' };

export interface SimOptions { map: MapDef; seed?: number }

/** 一場跑酷的完整狀態。不依賴畫面，固定步長推進 */
export class Sim {
  time = 0;
  x = 0;
  speed = BASE_SPEED;
  readonly body: Body = newBody();
  invincible = 0;
  hurt = 0;
  /** 掉坑後被泡泡托起的剩餘時間 */
  bubble = 0;
  hp = HP_MAX;
  score = 0;
  coins = 0;
  over = false;
  obstacles: Obstacle[] = [];
  items: Item[] = [];
  platforms: PlacedPlatform[] = [];
  pits: PlacedPit[] = [];
  /** 這次 advance 期間發生的事，給畫面與音效用 */
  events: SimEvent[] = [];

  protected readonly rng: Rng;
  protected readonly map: MapDef;
  protected nextId = 1;
  private cursor = 700;
  private lastPattern = '';
  private carry = 0;
  private sodaAt = 9;
  private trailCount = 0;

  constructor({ map, seed = Date.now() }: SimOptions) {
    this.map = map;
    this.rng = makeRng(seed);
  }

  /** 推進任意長度的時間；input.jump 只在第一步生效 */
  advance(seconds: number, input: Input): void {
    this.events = [];
    this.carry += Math.min(seconds, 0.1);
    let jump = input.jump;
    while (this.carry >= STEP && !this.over) {
      this.carry -= STEP;
      this.step({ jump, slide: input.slide });
      jump = false;
    }
    // 還沒累積到一步就先記住按鍵，避免高更新率螢幕漏掉跳躍
    if (jump) this.body.buffer = Math.max(this.body.buffer, 0.12);
  }

  protected step(input: Input): void {
    const dt = STEP;
    this.time += dt;
    this.speed = BASE_SPEED * Math.min(1.6, 1 + (0.04 * this.time) / 15);
    this.x += this.speed * dt;
    this.invincible = Math.max(0, this.invincible - dt);
    this.hurt = Math.max(0, this.hurt - dt);
    this.spawn();
    this.move(input, dt);
    this.collide();
    this.collect();
    this.drain(dt);
    this.cleanup();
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
    const press = input.jump || b.buffer > 0;
    const stage = stepBody(b, this.x, { jump: input.jump, slide: input.slide }, dt, this);
    if (stage && press) this.events.push({ type: 'jump', stage });
    if (!wasGrounded && b.grounded) this.events.push({ type: 'land' });
    if (!wasSliding && b.sliding) this.events.push({ type: 'slide' });
    if (b.h < -PIT_DEPTH) this.fall();
  }

  private fall(): void {
    this.events.push({ type: 'fall' });
    this.hp -= FALL_DAMAGE;
    this.bubble = 1.1;
    this.hurt = 0.4;
    this.invincible = Math.max(this.invincible, 2.4);
  }

  private collide(): void {
    if (this.invincible > 0) return;
    const me = bodyBox(this.body, this.x);
    for (const o of this.obstacles) {
      if (o.broken || Math.abs(o.x - this.x) > 90) continue;
      if (!overlaps(me, obstacleBox(o.kind, o.x, this.x, o.stretch))) continue;
      this.hit();
      return;
    }
  }

  protected hit(): void {
    this.events.push({ type: 'hit' });
    this.hp -= HIT_DAMAGE;
    this.hurt = 0.5;
    this.invincible = 1.6;
  }

  private drain(dt: number): void {
    this.hp -= (1.7 + 0.018 * this.time) * dt;
    if (this.hp > 0) return;
    this.hp = 0;
    this.over = true;
    this.events.push({ type: 'over' });
  }

  private collect(): void {
    const me = bodyBox(this.body, this.x);
    const taken = this.items.filter((it) => Math.abs(it.x - this.x) < 38 && it.h > me.bottom - 16 && it.h < me.top + 16);
    if (!taken.length) return;
    this.items = this.items.filter((it) => !taken.includes(it));
    taken.forEach((it) => this.pickup(it));
  }

  protected pickup({ kind, x, h }: Item): void {
    this.events.push({ type: 'pickup', kind, x, h });
    this.score += ITEM[kind].score;
    this.coins += ITEM[kind].coins;
    if (kind === 'soda') this.heal(SODA_HEAL);
  }

  protected heal(amount: number): void {
    this.hp = Math.min(HP_MAX, this.hp + amount);
  }

  private spawn(): void {
    while (this.cursor < this.x + SPAWN_AHEAD) {
      const pattern = this.choose();
      this.place(pattern, this.cursor, this.speed / BASE_SPEED);
      this.cursor += pattern.len * (this.speed / BASE_SPEED);
    }
  }

  private choose(): Pattern {
    // 難度隨時間提高，但不超過這張地圖的星數上限
    const cap = Math.min(5, this.map.stars + 1, 1 + this.map.stars * 0.5 + this.time / 25);
    const pool = PATTERNS.filter((p) => p.level <= cap && p.id !== this.lastPattern && this.map.weights[p.tag]);
    if (!pool.length || (this.lastPattern && this.lastPattern !== REST.id && this.rng() < 0.12)) {
      this.lastPattern = REST.id;
      return REST;
    }
    const chosen = pickWeighted(this.rng, pool, (p) => this.map.weights[p.tag] ?? 0);
    this.lastPattern = chosen.id;
    return chosen;
  }

  protected place(p: Pattern, at: number, stretch: number): void {
    p.obstacles?.forEach(([kind, x]) => this.obstacles.push({ id: this.nextId++, kind, x: at + x * stretch, stretch, broken: false }));
    p.trails?.forEach((trail) => trailPoints(trail).forEach(({ x, h }) => {
      // 每 5 顆放 1 枚金幣，每 23 顆放 1 顆大軟糖
      const n = ++this.trailCount;
      const kind: ItemKind = n % 23 === 0 ? 'bigJelly' : n % 61 === 0 ? 'bigCoin' : n % 5 === 0 ? 'coin' : 'jelly';
      this.items.push({ id: this.nextId++, kind, x: at + x * stretch, h });
    }));
    if (p.slot) {
      const kind = this.slotItem();
      if (kind) this.items.push({ id: this.nextId++, kind, x: at + p.slot[0] * stretch, h: p.slot[1] });
    }
    p.pits?.forEach(([x, w]) => this.pits.push({ id: this.nextId++, x: at + x * stretch, w: w * stretch }));
    p.platforms?.forEach(([x, h, w]) => this.platforms.push({ id: this.nextId++, x: at + x * stretch, h, w: w * stretch }));
  }

  /** 決定片段的特殊道具位置要放什麼 */
  protected slotItem(): ItemKind | null {
    if (this.time < this.sodaAt - 4) return null;
    this.sodaAt = Math.max(this.sodaAt, this.time) + SODA_EVERY;
    return 'soda';
  }

  protected cleanup(): void {
    const edge = this.x - KEEP_BEHIND;
    if (this.items.length && this.items[0].x < edge) this.items = this.items.filter((it) => it.x >= edge);
    if (this.obstacles.length && this.obstacles[0].x < edge) this.obstacles.shift();
    if (this.pits.length && this.pits[0].x + this.pits[0].w < edge) this.pits.shift();
    if (this.platforms.length && this.platforms[0].x + this.platforms[0].w < edge) this.platforms.shift();
  }

  /** 含距離分的總分 */
  get total(): number {
    return Math.floor(this.score + this.meters);
  }

  /** 走了幾公尺 */
  get meters(): number {
    return Math.floor(this.x / 10);
  }
}
