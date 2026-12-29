import { BASE_SPEED, bodyBox, newBody, overlaps, overPit, PIT_DEPTH, stepBody, type Body, type Input as BodyInput, type Pit, type Platform } from './body';
import { ITEM, POWERS, type ItemKind } from './items';
import type { MapDef } from './maps';
import { obstacleBox, type ObstacleKind } from './obstacles';
import { PATTERNS, REST, trailPoints, type Pattern } from './patterns';
import { makeRng, pick, pickWeighted, type Rng } from './rng';
import { BASE_STATS, type Stats, type Timed } from './stats';

export const STEP = 1 / 120;
const SPAWN_AHEAD = 1500;
const KEEP_BEHIND = 500;
const SODA_HEAL = 18;
const DASH_TIME = 4;
const GIANT_TIME = 5;
const MAGNET_TIME = 7;
const DASH_SPEED = 1.7;
const MAGNET_RANGE = 230;
const BREAK_SCORE = 200;
const RELAY_HP = 0.6;
export const GIANT_SIZE = 2;
/** 獎勵時間可飛行的高度範圍 */
export const FLY = { min: 20, max: 300 } as const;

export interface Input extends BodyInput {
  /** 跳躍鍵是否按住：獎勵時間用來上升 */
  held?: boolean;
}
export interface Obstacle { id: number; kind: ObstacleKind; x: number; stretch: number; broken: boolean }
export interface PlacedPlatform extends Platform { id: number }
export interface PlacedPit extends Pit { id: number }
export interface Item { id: number; kind: ItemKind; x: number; h: number }

export type AutoKey = 'autoMagnet' | 'autoGiant' | 'autoShield' | 'autoZap' | 'autoJelly' | 'autoSoda' | 'autoPotion';
export type SimEvent =
  | { type: 'pickup'; kind: ItemKind; x: number; h: number }
  | { type: 'break'; x: number; kind: ObstacleKind; zap: boolean }
  | { type: 'jump'; stage: number }
  | { type: 'auto'; key: AutoKey }
  | { type: 'land' | 'slide' | 'hit' | 'fall' | 'block' | 'bonus' | 'bonusEnd' | 'relay' | 'revive' | 'over' };

export interface SimOptions {
  map: MapDef;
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

  invincible = 0;
  hurt = 0;
  /** 掉坑後被泡泡托起的剩餘時間 */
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
  private pace = BASE_SPEED;
  private nextId = 1;
  private cursor = 700;
  private lastPattern = '';
  private carry = 0;
  private trailCount = 0;
  private sodaAt = 9;
  private starAt = 6;
  private powerAt = 8;
  private revived = false;
  private timers: Partial<Record<AutoKey, number>> = {};

  constructor({ map, seed = Date.now(), stats = BASE_STATS, relay = null }: SimOptions) {
    this.map = map;
    this.rng = makeRng(seed);
    this.stats = stats;
    this.relay = relay;
    this.hp = stats.hpMax;
    this.dash = stats.startDash;
  }

  /** 推進任意長度的時間；input.jump 只在第一步生效 */
  advance(seconds: number, input: Input): void {
    this.events = [];
    this.carry += Math.min(seconds, 0.1);
    let jump = input.jump;
    while (this.carry >= STEP && !this.over) {
      this.carry -= STEP;
      this.step({ ...input, jump });
      jump = false;
    }
    // 還沒累積到一步就先記住按鍵，避免高更新率螢幕漏掉跳躍
    if (jump) this.body.buffer = Math.max(this.body.buffer, 0.12);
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
    return Math.floor((this.score + this.meters) * this.stats.finalScore);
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
    this.pace = BASE_SPEED * Math.min(1.6, 1 + (0.04 * this.time) / 15);
    this.speed = this.pace * (this.dash > 0 ? DASH_SPEED : 1);
    this.x += this.speed * dt;
    this.countdown(dt);
    this.spawn();
    if (this.bonus > 0) this.fly(input, dt);
    else {
      this.auto(dt);
      this.move(input, dt);
      this.collide();
      this.drain(dt);
    }
    this.pull(dt);
    this.collect();
    this.cleanup();
  }

  private countdown(dt: number): void {
    const powered = this.dash > 0 || this.giant > 0;
    this.invincible = Math.max(0, this.invincible - dt);
    this.hurt = Math.max(0, this.hurt - dt);
    this.magnet = Math.max(0, this.magnet - dt);
    this.grace = Math.max(0, this.grace - dt);
    if (this.bonus > 0) return;
    this.dash = Math.max(0, this.dash - dt);
    this.giant = Math.max(0, this.giant - dt);
    if (powered && this.dash <= 0 && this.giant <= 0) this.grace = 0.9;
    // 保護結束時如果正好在坑上，等走過去才恢復
    if (powered || this.grace > 0) this.ignorePits = true;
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
    const stage = stepBody(b, this.x, input, dt, this, this.stats.maxJumps);
    if (stage) {
      this.events.push({ type: 'jump', stage });
      if (stage === 2) this.score += this.stats.doubleJumpScore;
      if (stage === 3) this.score += this.stats.thirdJumpScore;
    }
    if (!wasGrounded && b.grounded) this.events.push({ type: 'land' });
    if (!wasSliding && b.sliding) this.events.push({ type: 'slide' });
    if (b.sliding) this.score += this.stats.slideScore * dt;
    if (b.h < -PIT_DEPTH) this.fall();
  }

  private fly(input: Input, dt: number): void {
    const b = this.body;
    b.v = Math.max(-430, Math.min(430, b.v + (input.held || input.jump ? 2100 : -1700) * dt));
    b.h += b.v * dt;
    if (b.h < FLY.min || b.h > FLY.max) {
      b.h = Math.max(FLY.min, Math.min(FLY.max, b.h));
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
    this.events.push({ type: 'bonus' });
    Object.assign(this.body, { grounded: false, sliding: false, v: 380, jumps: 0 });
    this.bubble = 0;
    this.obstacles = [];
    this.platforms = [];
    this.pits = [];
    this.items = [];
    const from = this.x + 260;
    const to = this.x + this.pace * this.bonus;
    for (let x = from, i = 0; x < to; x += 46, i++) {
      const h = 170 + 105 * Math.sin((x - from) / 230);
      const kind: ItemKind = i % 16 === 15 ? 'bigCoin' : i % 8 === 7 ? 'bigJelly' : i % 4 === 3 ? 'coin' : 'jelly';
      this.addItem(kind, x, h);
      if (kind === 'jelly' || kind === 'coin') this.addItem('jelly', x, h + 46);
    }
    this.cursor = to + 500;
  }

  private fall(): void {
    this.events.push({ type: 'fall' });
    this.hp -= this.stats.fallDamage;
    this.bubble = 1.1;
    this.hurt = 0.4;
    this.invincible = Math.max(this.invincible, 2.4);
  }

  private collide(): void {
    const smash = this.dash > 0 || this.giant > 0;
    if (!smash && (this.invincible > 0 || this.grace > 0)) return;
    const me = bodyBox(this.body, this.x, this.size);
    for (const o of this.obstacles) {
      if (o.broken || Math.abs(o.x - this.x) > 110) continue;
      if (!overlaps(me, obstacleBox(o.kind, o.x, this.x, o.stretch))) continue;
      if (smash) this.smash(o, false);
      else {
        this.hit();
        return;
      }
    }
  }

  private smash(o: Obstacle, zap: boolean): void {
    o.broken = true;
    this.score += BREAK_SCORE * this.stats.breakScore;
    this.events.push({ type: 'break', x: o.x, kind: o.kind, zap });
  }

  private hit(): void {
    if (this.shield) {
      this.shield = false;
      this.events.push({ type: 'block' });
    } else {
      this.events.push({ type: 'hit' });
      this.hp -= this.stats.hitDamage;
      this.hurt = 0.5;
    }
    this.invincible = this.stats.invincible;
  }

  private drain(dt: number): void {
    const s = this.stats;
    const low = this.hp < s.hpMax * 0.25 ? s.lowDrain : 1;
    this.hp -= (1.7 + 0.018 * this.time) * s.drain * low * dt;
    if (this.hp > 0) return;
    if (s.revive > 0 && !this.revived) {
      this.revived = true;
      this.hp = s.hpMax * s.revive;
      this.invincible = 2;
      this.events.push({ type: 'revive' });
    } else if (this.relay && !this.relayed) {
      this.relayed = true;
      this.revived = false;
      this.timers = {};
      this.stats = this.relay;
      this.hp = this.relay.hpMax * RELAY_HP;
      this.dash = 2;
      this.events.push({ type: 'relay' });
    } else {
      this.hp = 0;
      this.over = true;
      this.events.push({ type: 'over' });
    }
  }

  /** 企鵝與寵物定時發動的能力 */
  private auto(dt: number): void {
    const run = (key: AutoKey, fire: (timed: Timed) => boolean): void => {
      const timed = this.stats[key];
      if (!timed) return;
      const left = (this.timers[key] ?? timed.every) - dt;
      this.timers[key] = left;
      if (left > 0 || !fire(timed)) return;
      this.timers[key] = timed.every;
      this.events.push({ type: 'auto', key });
    };
    run('autoMagnet', ({ amount }) => {
      this.magnet = Math.max(this.magnet, amount);
      return true;
    });
    run('autoGiant', ({ amount }) => {
      this.giant = Math.max(this.giant, amount);
      return true;
    });
    run('autoShield', () => (this.shield ? false : (this.shield = true)));
    run('autoZap', () => {
      const target = this.obstacles.find((o) => !o.broken && o.x > this.x + 60 && o.x < this.x + 640);
      if (target) this.smash(target, true);
      return Boolean(target);
    });
    run('autoJelly', () => {
      this.addItem('bigJelly', this.x + 520, 120);
      return true;
    });
    run('autoSoda', () => {
      this.addItem('miniSoda', this.x + 520, 90);
      return true;
    });
    run('autoPotion', () => this.brewPotions());
  }

  /** 把前方的小點心平均挑 3 顆變成藥水；點心不夠就等下一批 */
  private brewPotions(): boolean {
    const ahead = this.items.filter((it) => it.kind === 'jelly' && it.x > this.x + 250 && it.x < this.x + 1000);
    if (ahead.length < 3) return false;
    const picked = new Set([0.2, 0.5, 0.8].map((u) => ahead[Math.floor(u * ahead.length)].id));
    // 換新編號，畫面才會重畫成藥水
    this.items = this.items.map((it) => (picked.has(it.id) ? { ...it, id: this.nextId++, kind: 'potion' } : it));
    return true;
  }

  private pull(dt: number): void {
    const { jellyMagnet } = this.stats;
    if (this.magnet <= 0 && !jellyMagnet) return;
    const cy = this.body.h + 45 * this.size;
    for (const it of this.items) {
      const dx = this.x - it.x;
      const dy = cy - it.h;
      const d = Math.hypot(dx, dy);
      const jelly = it.kind === 'jelly' || it.kind === 'bigJelly';
      if (d < 4 || d > Math.max(this.magnet > 0 ? MAGNET_RANGE : 0, jelly ? jellyMagnet : 0)) continue;
      const move = Math.min(1, (780 * dt) / d);
      it.x += dx * move + this.speed * dt;
      it.h += dy * move;
    }
  }

  private collect(): void {
    const me = bodyBox(this.body, this.x, this.size);
    const [left, right] = [me.left - 18, me.right + 18];
    const taken = this.items.filter((it) => it.x > left && it.x < right && it.h > me.bottom - 16 && it.h < me.top + 16);
    if (!taken.length) return;
    this.items = this.items.filter((it) => !taken.includes(it));
    // 吃到最後一顆星會清空場上道具，所以先移除再逐一結算
    taken.forEach((it) => this.pickup(it));
  }

  private pickup({ kind, x, h }: Item): void {
    const s = this.stats;
    this.events.push({ type: 'pickup', kind, x, h });
    const jelly = kind === 'jelly' || kind === 'bigJelly';
    const base = ITEM[kind].score + (kind === 'jelly' ? s.berryScore : 0);
    this.score += base * (jelly ? s.jellyScore : 1) * (this.bonus > 0 ? s.bonusScore : 1);
    this.coins += ITEM[kind].coins * s.coinValue;
    if (jelly && s.jellyCoinChance && this.rng() < s.jellyCoinChance) this.coins += 1;
    switch (kind) {
      case 'soda':
        this.heal(SODA_HEAL * s.heal);
        break;
      case 'miniSoda':
        this.heal(s.autoSoda?.amount ?? 8);
        break;
      case 'potion':
        this.heal(s.autoPotion?.amount ?? 2);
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
        this.score += s.starScore;
        if (this.stars >= s.starsNeeded && this.bonus <= 0) this.startBonus();
        break;
    }
  }

  private heal(amount: number): void {
    this.hp = Math.min(this.stats.hpMax, this.hp + amount);
  }

  private spawn(): void {
    while (this.cursor < this.x + SPAWN_AHEAD) {
      const pattern = this.choose();
      const stretch = this.pace / BASE_SPEED;
      this.place(pattern, this.cursor, stretch);
      this.cursor += pattern.len * stretch;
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

  private addItem(kind: ItemKind, x: number, h: number): void {
    this.items.push({ id: this.nextId++, kind, x, h });
  }

  private place(p: Pattern, at: number, stretch: number): void {
    p.obstacles?.forEach(([kind, x]) => this.obstacles.push({ id: this.nextId++, kind, x: at + x * stretch, stretch, broken: false }));
    p.trails?.forEach((trail) => trailPoints(trail).forEach(({ x, h }) => {
      // 每 5 顆放 1 枚金幣，每 23 顆放 1 顆大軟糖
      const n = ++this.trailCount;
      const kind: ItemKind = n % 23 === 0 ? 'bigJelly' : n % 61 === 0 ? 'bigCoin' : n % 5 === 0 ? 'coin' : 'jelly';
      this.addItem(kind, at + x * stretch, h);
    }));
    if (p.slot) {
      const kind = this.slotItem();
      if (kind) this.addItem(kind, at + p.slot[0] * stretch, p.slot[1]);
    }
    p.pits?.forEach(([x, w]) => this.pits.push({ id: this.nextId++, x: at + x * stretch, w: w * stretch }));
    p.platforms?.forEach(([x, h, w]) => this.platforms.push({ id: this.nextId++, x: at + x * stretch, h, w: w * stretch }));
  }

  /** 決定片段的特殊道具位置要放什麼。片段約提早 4 秒產生，所以用抵達時間來算 */
  private slotItem(): ItemKind | null {
    const arrive = this.time + 4;
    if (arrive >= this.sodaAt) {
      this.sodaAt = arrive + 14;
      return 'soda';
    }
    if (arrive >= this.starAt) {
      this.starAt = arrive + 8;
      return 'star';
    }
    if (arrive >= this.powerAt) {
      this.powerAt = arrive + 11;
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
