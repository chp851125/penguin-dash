import { BASE_SPEED, bodyBox, CAP_X, FLY_RANGE, lateAt, newBody, overlaps, overPit, paceAt, PICKUP, PIT_DEPTH, stepBody, stretchAt, type Body, type Input as BodyInput, type Pit, type Platform } from './body';
import { ITEM, POWERS, type ItemKind } from './items';
import { COURSES, makePlay, type Part } from './courses';
import { mapSeed, type MapDef } from './maps';
import type { PenguinId } from './penguins';
import { obstacleBox, obstacleShift, type ObstacleKind } from './obstacles';
import { FIRST_STACK, PATTERNS, REST, type Pattern } from './patterns';
import { makeRng, pick, pickWeighted, type Rng } from './rng';
import { routeHeight, routeWork, snackLine, type Course, type Step } from './route';
import { isSnack, Skills } from './skills';
import { makeSignature } from './signatures';
import { FEASTS, makeStage, spread, treat, type BuilderId } from './stages';
import { BASE_STATS, type Stats } from './stats';
import { layTrail, type Crumb, type TrailId } from './trails';

export const STEP = 1 / 120;
const SPAWN_AHEAD = 1700;
/** 提早這麼多開始算下一段的路線，每個畫面算一點，才不會一次算完而頓一下 */
const PLAN_AHEAD = 1600;
const PLAN_TRIES = 64;
/** 寬螢幕左邊看得到比較遠，離開畫面才移除 */
const KEEP_BEHIND = 1000;
const SODA_HEAL = 18;
const DASH_TIME = 4;
const GIANT_TIME = 5;
const MAGNET_TIME = 7;
export const DASH_SPEED = 1.5;
const MAGNET_RANGE = 230;
/** 彩虹糖漿的時間；金粉罐最多變幾顆；拉炮與金粉罐作用到前方多遠 */
export const DOUBLE_TIME = 8;
const GOLD_MAX = 16;
const GIFT_RANGE = 950;
/** 抽到這張地圖偏好道具的機率 */
const GIFT_SHARE = 0.55;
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
/** 到這裡還沒遇過會動的敵人或斷層，就先出一個 */
const MEET_BY = 8000;
/** 每跑這麼遠（px）出一段整片食物讓人喘口氣；最難的地圖隔兩倍遠 */
const BREAK_GAP = 8500;
/** 一種共用地形隔幾段才能再出現 */
const STAGE_MEMORY = 4;
/** 後期把整片食物換成主要跑法的機率：速度到頂時是 SWAP，再慢慢升到 LATE_SWAP */
const SWAP = 0.35;
const LATE_SWAP = 0.9;
/** 走不通時放鬆一點重排，最多幾次；還是不行才換手排的片段 */
const RETRIES = 4;
const MINI_HEAL = 8;
/** 滑翔斗篷：往下掉最快多少 */
const GLIDE_FALL = 110;
const HEART_SCORE = 400;
/** 里程回復的間隔（px） */
const WALK_GAP = 5000;
/** 點心的間距固定，跑得快也是緊緊一排；LEAD 是跳躍、滑行前後多鋪多長（基礎速度下的 px） */
const SNACK_GAP = 44;
const SNACK_LEAD = 30;
/** 連著幾段只有一條路時，下一段就出岔路；5 顆星的地圖以連續障礙為主，隔久一點 */
const PLAIN_MAX = 2;
const PLAIN_HARD = 4;
/** 岔路盡頭的獎品輪流換：難走的那條路常有補給 */
const PRIZES: readonly ItemKind[] = ['bigCoin', 'miniSoda', 'bigCoin', 'bigJelly', 'miniSoda'];
/** 特殊道具比同一處的點心高多少 */
const SLOT_RISE = 24;
/** 排滿食物的地方前後留多少空 */
const CLEAR = 24;
/** 每跑這麼遠，路上金幣的價值就再加一級 */
const RICH_GAP = 3000;
const RICH_STEP = 0.1;
export const RICH_MAX = 2;
/** 體力每秒減少的量，以及每過一秒再多減多少 */
const DRAIN = 1.9;
const DRAIN_GROW = 0.03;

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
  | { type: 'skillEnd' | 'land' | 'slide' | 'hit' | 'fall' | 'block' | 'bonus' | 'bonusEnd' | 'relay' | 'revive' | 'blast' | 'speedup' | 'over' };

/** 受傷的原因：頭上的、地上的、會動的、掉進斷層 */
export type Danger = 'high' | 'low' | 'foe' | 'pit';
const DANGER: Record<ObstacleKind, Danger> = { hang: 'high', ceil: 'high', arrow: 'high', fly: 'high', low: 'low', tall: 'low', stack: 'low', pop: 'low', drop: 'low', walk: 'foe', dart: 'foe', roll: 'foe', bob: 'foe' };
/** 連擊鈴鐺：每隔幾秒疊一層、最多幾層 */
const CALM_STEP = 8;
export const CALM_MAX = 10;
/** 全勤徽章的距離（px）、便當每幾顆點心、受傷後放慢的倍率、急救箱幾秒補完 */
const CLEAN_GAP = 10000;
const BITES = 60;
const SLOW = 0.7;
const MEND_TIME = 6;
/** 站在多高以上算「高處」 */
const HIGH = 100;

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
  /** 掉進斷層被救起來的次數 */
  private saved = 0;
  /** 第三跳、泡泡手環、反擊彩砲還要等幾秒；滑翔還能飄多久 */
  private wait = { spring: 0, bubble: 0, confetti: 0 };
  private float = 0;
  /** 急救箱還沒補完的體力、受傷後放慢的剩餘時間、最後衝刺 */
  private mend = 0;
  slow = 0;
  private blast: 'ready' | 'on' | 'off' = 'ready';
  /** 幾秒沒受傷、上一次受傷的位置、便當吃了幾顆 */
  calm = 0;
  private cleanFrom = 0;
  private bites = 0;
  /** 這一場被什麼撞到幾次，結算時建議寶物用 */
  readonly hurtBy: Record<Danger, number> = { high: 0, low: 0, foe: 0, pit: 0 };
  private rescued = false;

  invincible = 0;
  hurt = 0;
  /** 掉坑後被小雨傘帶回來的剩餘時間 */
  bubble = 0;
  dash = 0;
  giant = 0;
  magnet = 0;
  shield = false;
  /** 彩虹糖漿剩餘時間 */
  double = 0;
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
  private recentStages: BuilderId[] = [];
  private signatures: string[] = [];
  /** 這張地圖怎麼用共用的地形；沒有放障礙的測試場地不會用到 */
  private readonly accent: number;
  /** 節奏走到哪裡，以及下一次喘口氣的位置 */
  private beat = 0;
  /** 主要跑法連著出現了幾段 */
  private streak = 0;
  /** 連著幾段沒有岔路、輪到第幾種岔路、第幾種食物排法、第幾個獎品 */
  private plain = 0;
  private forkTurn = 0;
  private trailTurn = 0;
  private prizeTurn = 0;
  private breakAt: number;
  /** 正在準備的這一段是哪一種跑法，重排過幾次 */
  private play: { part: Part; extra: number; tries: number; turn: number } | null = null;
  /** 正在準備的下一段。routes 依走法排列，走不通的岔路是空的 */
  private plan: { pattern: Pattern; at: number; stretch: number; work: Generator<void, Step[][] | null>; routes?: Step[][] } | null = null;
  private metStack = false;
  private metFoe = false;
  private metPit = false;
  private carry = 0;
  /** 最後一步的位移，給畫面補間用 */
  private readonly last = { dx: 0, dh: 0 };
  private trailCount = 0;
  /** 最近排好的難路段（還在排時 to 是預定的終點），以及下一段的位置 */
  private trials: { from: number; to: number }[] = [];
  private trialAt: number;
  private trialEnd = 0;
  private trialTurn = 0;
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
    this.accent = mapSeed(map.id);
    this.breakAt = this.breakGap;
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
    const points = this.score;
    const doubled = this.double > 0;
    this.time += dt;
    const ratio = this.paceAt(this.x);
    if (Math.floor(ratio * 5) > Math.floor((this.pace / BASE_SPEED) * 5)) this.events.push({ type: 'speedup' });
    this.pace = BASE_SPEED * ratio;
    this.speed = this.pace * (this.dash > 0 ? DASH_SPEED : this.slow > 0 ? SLOW : 1);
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
    const combo = this.stats.comboRate * Math.min(CALM_MAX, Math.floor(this.calm / CALM_STEP)) + (this.bonus > 0 ? this.stats.bonusScore : 0);
    if (combo) this.score += Math.max(0, this.score - points) * combo;
    if (doubled) this.score += Math.max(0, this.score - points);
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
    this.double = Math.max(0, this.double - dt);
    this.slow = Math.max(0, this.slow - dt);
    if (this.bonus > 0) return;
    this.charms(dt);
    this.dash = Math.max(0, this.dash - dt);
    this.giant = Math.max(0, this.giant - dt);
    if (powered && this.dash <= 0 && this.giant <= 0) this.grace = 0.9;
    // 保護結束時如果正好在坑上，等走過去才恢復
    if (powered || this.grace > 0 || this.skills.safe) this.ignorePits = true;
    else if (!overPit(this.x, this.pits)) this.ignorePits = false;
  }

  /** 隨時間起作用的寶物 */
  private charms(dt: number): void {
    const { stats: s, wait } = this;
    this.calm += dt;
    wait.spring = Math.max(0, wait.spring - dt);
    wait.confetti = Math.max(0, wait.confetti - dt);
    if (s.shieldEvery && !this.shield) {
      wait.bubble += dt;
      if (wait.bubble >= s.shieldEvery) {
        wait.bubble = 0;
        this.shield = true;
      }
    }
    if (this.mend > 0) {
      const back = Math.min(this.mend, Math.max(0.4, this.mend / MEND_TIME) * dt);
      this.mend -= back;
      this.heal(back);
    }
    if (s.cleanScore && this.x - this.cleanFrom >= CLEAN_GAP) {
      this.cleanFrom += CLEAN_GAP;
      this.score += s.cleanScore;
      this.events.push({ type: 'dodge', points: Math.round(s.cleanScore) });
    }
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
    const { stats: s } = this;
    const stage = stepBody(b, this.x, input, dt, this, s.springWait && !this.wait.spring ? 3 : 2);
    // 緩衝鞋：跑出平台邊緣後還有多一點時間可以起跳
    if (wasGrounded && !b.grounded && !b.jumps) b.coyote += s.ledge;
    if (b.grounded || stage === 1) this.float = s.glide;
    else if (this.float > 0 && input.held && b.jumps >= 2 && b.v < -GLIDE_FALL) {
      b.v = -GLIDE_FALL;
      this.float -= dt;
    }
    if (stage === 3) this.wait.spring = s.springWait;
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
    this.hurtBy.pit += 1;
    if (this.saved >= Number(this.stats.umbrella) + this.stats.lifebuoys) {
      this.hp = 0;
      this.fallen = true;
      this.over = true;
      this.events.push({ type: 'over' });
      return;
    }
    this.saved += 1;
    this.broken();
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
    const slim = smash ? 0 : this.stats.slim;
    if (slim) {
      const [w, h] = [(me.right - me.left) * slim * 0.5, (me.top - me.bottom) * slim * 0.5];
      Object.assign(me, { left: me.left + w, right: me.right - w, bottom: me.bottom + h, top: me.top - h });
    }
    for (const o of this.obstacles) {
      if (o.broken || Math.abs(o.x - this.x) > 110) continue;
      const box = obstacleBox(o.kind, o.x, this.x, o.stretch, o.up);
      if (!overlaps(me, box)) continue;
      if (smash) this.smash(o, false);
      else if (this.stomps(o, box.top)) continue;
      else {
        this.hit(DANGER[o.kind]);
        return;
      }
    }
  }

  /** 踩踩靴：從上面落到會動的敵人頭上就踩扁，再彈起來 */
  private stomps(o: Obstacle, top: number): boolean {
    const b = this.body;
    if (!this.stats.stompScore || DANGER[o.kind] !== 'foe' || b.grounded || b.v > 0 || b.h < top - 34) return false;
    this.smash(o, false);
    this.score += this.stats.stompScore;
    b.v = 560;
    b.jumps = 1;
    return true;
  }

  /** 受傷就中斷的累積 */
  private broken(): void {
    this.calm = 0;
    this.cleanFrom = this.x;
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

  private hit(by: Danger): void {
    if (this.shield) {
      this.shield = false;
      this.score += this.stats.blockScore;
      this.events.push({ type: 'block' });
      this.skills.onBlock();
    } else {
      this.events.push({ type: 'hit' });
      const s = this.stats;
      const pain = s.hitDamage * this.map.sting * (1 - Math.min(0.85, by === 'high' ? s.guardHigh : by === 'low' ? s.guardLow : 0));
      this.hp -= pain;
      this.mend = pain * s.mend;
      this.slow = s.slowTime;
      this.hurt = 0.5;
      this.hurtBy[by] += 1;
      this.broken();
      if (s.blowback && !this.wait.confetti) {
        this.wait.confetti = 8;
        this.obstacles.filter((o) => !o.broken && this.where(o) > this.x - 60 && o.x < this.x + s.blowback).forEach((o) => this.smash(o, true));
      }
      this.skills.onHit();
    }
    this.invincible = this.stats.invincible;
  }

  private drain(dt: number): void {
    const s = this.stats;
    if (this.blast === 'on') {
      // 最後衝刺：跑完這段就真的結束
      if (this.dash > 0) return;
      this.blast = 'off';
      this.hp = 0;
    }
    const low = this.hp < s.hpMax * 0.25 ? s.lowDrain : 1;
    this.hp -= (DRAIN + DRAIN_GROW * this.time) * this.skills.drain * s.drain * low * dt;
    if (this.hp > 0) return;
    if (this.skills.rescue() || this.rescue()) {
      this.invincible = 2;
      this.events.push({ type: 'revive' });
    } else if (s.lastDash && this.blast === 'ready') {
      this.blast = 'on';
      this.hp = 0.01;
      this.dash = s.lastDash;
      this.events.push({ type: 'blast' });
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
    const [left, right, low, high] = [me.left - PICKUP.x, me.right + PICKUP.x, me.bottom - PICKUP.h, me.top + PICKUP.h];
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
    if (kind === 'coin' || kind === 'bigCoin') return ITEM[kind].score + this.stats.coinScore;
    if (kind === 'jelly' || kind === 'bigJelly') return ITEM[kind].score * snackScore;
    if (kind === 'star') return ITEM.star.score + starScore;
    if (kind === 'heart') return HEART_SCORE * (this.stats.skill?.k ?? 1);
    return ITEM[kind].score;
  }

  private pickup({ kind, x, h }: Item): void {
    const s = this.stats;
    this.events.push({ type: 'pickup', kind, x, h });
    const snack = isSnack(kind) || kind === 'bean' || kind === 'bigJelly';
    this.score += this.worth(kind) * (snack && h > HIGH ? 1 + s.highScore : 1);
    if (snack && s.biteHeal && ++this.bites % BITES === 0) this.heal(s.biteHeal);
    if ((POWERS as readonly ItemKind[]).includes(kind)) this.heal(s.powerHeal);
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
      case 'popper':
        this.obstacles.filter((o) => !o.broken && this.where(o) > this.x - 20 && o.x < this.x + GIFT_RANGE).forEach((o) => this.smash(o, true));
        break;
      case 'gold':
        this.skills.swap('coin', GIFT_RANGE, GOLD_MAX);
        break;
      case 'double':
        this.double = Math.max(this.double, DOUBLE_TIME * s.powerTime);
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
    return paceAt(x, this.map.pace, this.map.top);
  }

  /** 先選好下一段並算它的路線，最多試 tries 種走法。算多算少只影響何時算完，不影響結果 */
  private prepare(tries: number): void {
    const at = this.cursor;
    if (at > this.x + SPAWN_AHEAD + PLAN_AHEAD) return;
    if (this.plan?.at !== at) this.plan = this.draft(this.choose(), at);
    for (let i = 0; !this.plan!.routes && i < tries; i++) {
      const { done, value } = this.plan!.work.next();
      if (!done) continue;
      if (value) this.plan!.routes = value;
      // 抽到走不通的組合就放鬆一點重排，真的不行才換一段手排的
      else this.plan = this.draft(this.again() ?? this.common(), at);
    }
  }

  private draft(pattern: Pattern, at: number): NonNullable<Sim['plan']> {
    const stretch = stretchAt(this.paceAt(at), lateAt(at));
    return { pattern, at, stretch, work: this.findRoutes(pattern, at, stretch) };
  }

  /** 每一種走法都用遊戲物理算過一遍；主線走不通就整段不用 */
  private* findRoutes(p: Pattern, at: number, stretch: number): Generator<void, Step[][] | null> {
    const routes: Step[][] = [];
    for (const { via } of p.lanes ?? [{ via: [] }]) {
      const course: Course = { ...this.build(p, at, stretch), from: at, to: at + p.len * stretch, stretch, pace: this.map.pace, top: this.map.top, via: via.map((v) => ({ ...v, x: at + v.x * stretch })) };
      const route = yield* routeWork(course);
      if (!route && !routes.length) return null;
      routes.push(route ?? []);
    }
    return routes;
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
      const { pattern, stretch, routes } = this.plan!;
      const skip = this.cursor < this.skipTo;
      this.place(pattern, this.cursor, stretch, skip, routes!);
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
    this.play = null;
    let next = this.pickPattern();
    // 主要跑法連著四段就換第二種，才不會膩
    this.streak = next.id.startsWith('main-') ? this.streak + 1 : 0;
    if (this.streak > 4) {
      next = this.run('side');
      this.streak = 0;
    } else if (!this.streak && next.id === this.lastPattern && this.play) {
      // 第二種跑法、岔路不連著來
      next = this.run('main');
      this.streak = 1;
    }
    // 一直只有一條路會膩：排一段可以選的
    if (this.plain >= (this.map.stars === 5 ? PLAIN_HARD : PLAIN_MAX) && /^(main|side)-/.test(next.id) && this.cursor >= this.trialEnd && (next.lanes?.length ?? 1) < 2) {
      next = this.run('fork');
      this.streak = 0;
    }
    this.plain = (next.lanes?.length ?? 1) > 1 ? 0 : this.plain + 1;
    this.lastPattern = next.id;
    this.metFoe ||= Boolean(next.obstacles?.some(([kind]) => kind === 'walk' || kind === 'fly'));
    this.metPit ||= Boolean(next.pits?.length);
    this.recent = [...this.recent, next.id].slice(-MEMORY);
    return next;
  }

  /** 依權重抽一個，盡量避開最近出現過的 */
  private draw(pool: readonly Pattern[], weight: (p: Pattern) => number): Pattern {
    const fresh = pool.filter((p) => !this.recent.includes(p.id));
    return pickWeighted(this.rng, fresh.length ? fresh : pool, weight);
  }

  /** 產生的路段有多難：一路加到速度到頂，後期再繼續加 */
  private get hard(): number {
    return 0.35 + this.map.rank * 0.3 + 0.45 * Math.min(1, this.cursor / CAP_X) + lateAt(this.cursor) * 0.9;
  }

  /** 手排的片段有多難：跑得越遠、地圖越後面越難，0～1 */
  private get far(): number {
    return Math.min(1, this.cursor / FULL_DIFFICULTY + this.map.rank * 0.35);
  }

  /** 速度到頂後改由第 6 級片段接手，越跑出現得越多 */
  private fits(p: Pattern, limit: number): boolean {
    return p.level === 6 ? lateAt(this.cursor) > 0 : p.level <= limit;
  }

  private share(p: Pattern): number {
    return p.level === 6 ? lateAt(this.cursor) : 1;
  }

  /** 手排的片段，依這張地圖的權重抽 */
  private common(warm = false): Pattern {
    const { far } = this;
    const late = lateAt(this.cursor);
    const { weights } = this.map;
    const pool = PATTERNS.filter((p) => this.fits(p, warm ? 1 : 2 + far * 3) && !(warm && p.pits) && p.id !== this.lastPattern && weights[p.tag]);
    if (!pool.length) return REST;
    return this.draw(pool, (p) => (weights[p.tag] ?? 0) * this.share(p) * p.level ** (far * 3.2 + late * 1.8));
  }

  /** 從幾種路段裡抽一種，最近用過的先不出 */
  private stage(ids: readonly BuilderId[]): Pattern {
    const fresh = ids.filter((id) => !this.recentStages.includes(id));
    const others = fresh.length ? fresh : ids.filter((id) => id !== this.recentStages[this.recentStages.length - 1]);
    if (!others.length) return this.common();
    const id = pick(this.rng, others);
    this.recentStages = [...this.recentStages, id].slice(-STAGE_MEMORY);
    return makeStage(id, this.rng, this.hard, this.accent);
  }

  /** 這張地圖專屬的路段，三種輪流 */
  private signature(extra = 0): Pattern {
    const next = makeSignature(this.map.id, this.signatures, this.rng, Math.max(0, this.hard + extra));
    // 三種都輪過才會再出現
    this.signatures = [...this.signatures, next.id].slice(-2);
    return next;
  }

  /** 這張地圖的跑法；extra 是難路段再加多少 */
  private run(part: Part, extra = 0, tries = 0, turn = part === 'fork' ? this.forkTurn++ : 0): Pattern {
    this.play = { part, extra, tries, turn };
    // 開頭到速度到頂先變密一半，剩下的到後期才變
    const t = 0.45 * Math.min(1, this.cursor / CAP_X) + 0.55 * lateAt(this.cursor) + extra;
    return makePlay(this.map.id, part, this.rng, this.hard + extra, t, tries * 0.07, turn);
  }

  private again(): Pattern | null {
    if (!this.play || this.play.tries >= RETRIES) return null;
    const { part, extra, tries, turn } = this.play;
    return this.run(part, extra, tries + 1, turn);
  }

  private get breakGap(): number {
    return BREAK_GAP * (this.map.stars === 5 ? 2 : 1);
  }

  private pickPattern(): Pattern {
    const { map } = this;
    // 沒有設定障礙的空場地，只給測試用
    if (!map.weights.stack) return this.common();
    const missing = this.cursor < MEET_BY ? null : !this.metFoe ? 'foe' : !this.metPit ? 'pit' : null;
    if (missing) return this.draw(PATTERNS.filter((p) => p.tag === missing && this.fits(p, 4)), () => 1);
    // 難的路段：同樣的跑法，但更密、更長
    if (map.trial && this.cursor < this.trialEnd) return this.trialTurn++ % 4 === 2 ? this.signature(0.4) : this.run(this.trialTurn % 4 ? 'main' : 'side', 0.4);
    if (this.cursor < WARM_UP * (1 - map.rank * 0.5)) {
      // 第一段很簡單，接著就是這張地圖專屬的路段（簡單版），一開跑就知道在哪張地圖
      if (this.lastPattern && !this.signatures.length) return this.signature(-1);
      return this.common(true);
    }
    if (!this.metStack) {
      this.metStack = true;
      return PATTERNS.find((p) => p.id === FIRST_STACK)!;
    }
    const { script, shared } = COURSES[map.id];
    const swap = SWAP * Math.min(1, this.cursor / CAP_X) + (LATE_SWAP - SWAP) * lateAt(this.cursor);
    if (this.cursor > this.breakAt) {
      this.breakAt = this.cursor + this.breakGap;
      if (this.rng() > swap) return this.stage(FEASTS);
    }
    const next = script[this.beat++ % script.length];
    if (next === 'S') return this.signature();
    if (next === 'N') return this.run('side');
    if (next === 'y') return this.run('fork');
    if (next === 'g') return this.stage(['gate']);
    if (next === 'x' && shared) return this.stage(shared);
    // 難圖難歸難，打完一段還是有一大片可以吃
    if (next === 'f' && (map.stars >= 4 || this.rng() > swap)) return this.stage(FEASTS);
    return this.run('main');
  }

  newId(): number {
    return this.nextId++;
  }

  addItem(kind: ItemKind, x: number, h: number): number {
    const id = this.newId();
    this.items.push({ id, kind, x, h });
    return id;
  }

  private place(p: Pattern, at: number, stretch: number, skip: boolean, [route, ...forks]: Step[][]): void {
    const { obstacles, pits, platforms: boards, key } = this.build(p, at, stretch);
    const platforms = p.loose && !forks.some((f) => f.length) ? [] : boards;
    const foods = p.food ?? [];
    // 已經排滿食物的範圍不再鋪路線點心
    const full = foods.filter((f) => f.full).map((f) => [at + f.from * stretch - CLEAR, at + f.to * stretch + CLEAR]);
    const snacks = snackLine(route, SNACK_GAP, SNACK_LEAD * stretch, { platforms, pits }).filter(({ x }) => !full.some(([a, b]) => x > a && x < b));
    if (skip) {
      this.trailCount += snacks.length;
      if (p.slot && this.slotItem(at) === 'soda') this.skippedSoda = true;
      return;
    }
    obstacles.forEach((o) => this.obstacles.push({ ...o, id: this.nextId++, stretch, broken: false }));
    // 道具牆：下面兩層、上面尖刺，中間的縫鑽不過去
    p.walls?.forEach((x) => (['stack', 'ceil'] as const).forEach((kind) => this.obstacles.push({ id: this.nextId++, kind, x: at + x * stretch, stretch, broken: false, wall: true })));
    // 食物的排法一段換一種；草莓波的小點心會變成草莓
    const trail = layTrail(this.nextTrail(), snacks, this.trailCount);
    this.trailCount += snacks.length;
    trail.forEach(({ kind, x, h }) => this.addItem(kind === 'jelly' && this.skills.id === 'strawberry' ? 'special' : kind, x, h));
    const slotX = at + (p.slot ?? -1) * stretch;
    const taken = (o: { x: number; h: number }, x: number, h: number, room: number): boolean => Math.abs(o.x - x) < room && Math.abs(o.h - h) < room;
    // 岔路：只在和主線分開的地方放食物，盡頭放獎品
    const laid: { x: number; h: number }[] = [...snacks, ...trail];
    forks.forEach((fork, i) => {
      const { treats = 'o', prize } = p.lanes![i + 1];
      const line = snackLine(fork, SNACK_GAP, Infinity, { platforms, pits }).filter(({ x, h }) => Math.abs(h - routeHeight(route, x)) > 40 && !laid.some((s) => taken(s, x, h, 34)));
      const last = line[line.length - 1];
      const extra: Crumb[] = layTrail(this.nextTrail(), line, 0);
      extra.forEach(({ kind, x, h }, n) => {
        if (prize && x === last.x) return;
        laid.push({ x, h });
        this.items.push({ id: this.nextId++, kind: kind === 'jelly' ? treat(treats[n % treats.length]) : kind, x, h, row: i });
      });
      if (!prize || !last) return;
      const gift = prize === 'bigCoin' ? PRIZES[this.prizeTurn++ % PRIZES.length] : prize;
      laid.push(last);
      this.addItem(gift, last.x, last.h);
    });
    // 整片食物：和障礙、路線點心或道具重疊的不放
    for (const food of foods) {
      for (const { kind, x, h, row } of spread(food, at, stretch)) {
        const blocked = this.obstacles.some((o) => {
          if (Math.abs(o.x - x) > 90) return false;
          const b = obstacleBox(o.kind, o.x, o.x, stretch, o.up);
          return x > b.left - 16 && x < b.right + 16 && h > b.bottom - 14 && h < b.top + 14;
        });
        if (!blocked && !laid.some((s) => taken(s, x, h, 32)) && !(key && taken(key, x, h, 50)) && Math.abs(x - slotX) > 30) this.items.push({ id: this.nextId++, kind, x, h, row });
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

  private nextTrail(): TrailId {
    const { trails } = COURSES[this.map.id];
    return trails[this.trailTurn++ % trails.length];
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
      // 困難的地圖道具比較多
      this.powerAt = after(this.map.stars >= 4 ? 8 : 11);
      return pick(this.rng, this.rng() < GIFT_SHARE ? COURSES[this.map.id].gifts : POWERS);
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
