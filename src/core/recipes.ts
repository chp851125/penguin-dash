import type { ItemKind } from './items';
import type { Obstacle, Sim } from './sim';
import type { Skills } from './skills';

/** 點心排出來的形狀 */
export type Shape = 'line' | 'arc' | 'wave' | 'stairs' | 'rows' | 'ring' | 'heart';

/** 發動瞬間做的事，可以任意組合 */
export interface Burst {
  /** 把前方幾個障礙變成點心 */
  morph?: number;
  /** 震碎前方幾個障礙 */
  smash?: number;
  /** 把前方幾顆點心換成專屬點心 */
  swap?: number;
  rain?: readonly [Shape, number];
  /** 每次輪流送一樣道具 */
  gifts?: readonly ItemKind[];
  heal?: number;
  dash?: number;
  giant?: number;
  magnet?: number;
  shield?: boolean;
  /** 震碎眼前所有障礙 */
  wipe?: boolean;
  /** 排成形狀的金幣，數量隨等級增加 */
  coins?: readonly [Shape, number];
}

/** 用資料描述的技能：新角色只要填表，不必另外寫程式 */
export interface Recipe extends Burst {
  /** 累積什麼來發動：秒數、跳躍、二段跳、滑行秒數、點心、金幣、公尺、打碎障礙、連續沒受傷的秒數、受傷次數、收齊一組鑰匙；never 只有常駐或復活效果 */
  on: 'time' | 'jump' | 'double' | 'slide' | 'snack' | 'coin' | 'run' | 'break' | 'safe' | 'hurt' | 'set' | 'never';
  need: number;
  /** 專屬點心每顆的分數 */
  score?: number;
  /** 持續幾秒，以及期間的效果 */
  time?: number;
  /** fly 自己控制高度、drift 自動飄、ride 不怕障礙、smash 撞碎障礙 */
  mode?: 'fly' | 'drift' | 'ride' | 'smash';
  /** 沿路鋪點心；coin 會夾雜金幣 */
  stream?: 'treat' | 'coin';
  /** 期間點心全部換成專屬點心 */
  change?: boolean;
  /** 期間經過的障礙直接震碎 */
  zap?: boolean;
  /** 期間每秒加分、每閃過一個障礙加分 */
  tick?: number;
  dodge?: number;
  /** 期間每跳一下打出幾顆點心 */
  bounce?: number;
  /** 期間每跳一下震碎幾個障礙 */
  slash?: number;
  /** 期間得到的分數再加成多少比例 */
  boost?: number;
  /** 期間每吃一顆點心，加分就多疊一層 */
  chain?: number;
  /** 期間前方有金豬逃跑：吃幾顆點心就追上，追上才執行 end */
  chase?: number;
  /** 每發動一次升一階（最多 3 階），點心與每秒得分各多這個比例 */
  evolve?: number;
  /** 期間體力少扣的比例 */
  calm?: number;
  /** 結束時再做一次 */
  end?: Burst;
  /** 護盾擋下撞擊時 */
  guard?: Burst;
  /** 體力歸零時復活一次並回復多少 */
  rescue?: number;
  /** 體力歸零時變成幽靈，再跑幾秒 */
  haunt?: number;
}

const n = (v: number): string => String(Math.round(v * 10) / 10);

/** 把說明裡的 {score} 等欄位換成目前等級的數值，說明和實際效果就不會對不上 */
export const fillNote = (note: string, r: Recipe, k: number): string => note.replace(/\{(\w+)\}/g, (_, key: string) => {
  if (key === 'need' || key === 'time' || key === 'chase') return n(r[key] ?? 0);
  if (key === 'calm') return String(Math.round(Math.min(0.8, (r.calm ?? 0) * k) * 100));
  if (key === 'boost' || key === 'evolve') return String(Math.round((r[key] ?? 0) * k * 100));
  if (key === 'coins') return String(Math.round((r.coins ?? r.end?.coins ?? ['', 0])[1] * k));
  if (key === 'heal') return n((r.heal ?? r.end?.heal ?? 0) * k);
  return n((r[key as 'score' | 'tick' | 'dodge' | 'rescue' | 'chain' | 'haunt'] ?? 0) * k);
});

const BOUNCES = 8;
const CHAIN_MAX = 15;
export const STAGES = 3;
/** 隔幾秒擺出一組鑰匙 */
const SET_GAP = 8;
/** 金豬一開始領先多遠 */
const LEAD = 470;

export function shapePoints(shape: Shape, count: number): { x: number; h: number }[] {
  return Array.from({ length: count }, (_, i) => {
    const u = count > 1 ? i / (count - 1) : 0;
    const t = (i / count) * Math.PI * 2;
    switch (shape) {
      case 'line': return { x: i * 44, h: 40 };
      case 'arc': return { x: i * 44, h: 45 + 115 * Math.sin(u * Math.PI) };
      case 'wave': return { x: i * 44, h: 90 + 50 * Math.sin(i * 0.8) };
      case 'stairs': return { x: i * 44, h: 35 + 135 * u };
      case 'rows': return { x: Math.floor(i / 3) * 46, h: 36 + (i % 3) * 46 };
      case 'ring': return { x: 62 + 62 * Math.cos(t), h: 105 + 62 * Math.sin(t) };
      case 'heart': return { x: 84 + 5.2 * 16 * Math.sin(t) ** 3, h: 105 + 5 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) };
    }
  });
}

/** 執行一份 Recipe；企鵝技能與搭檔能力共用 */
export class Performer {
  active = 0;
  gauge = 0;
  private turn = 0;
  private bounced = 0;
  private chained = 0;
  private lastScore = 0;
  private eaten = 0;
  private piggy = 0;
  private setClock = SET_GAP / 2;
  private haunted = false;
  /** 幽靈狀態剩幾秒 */
  haunting = 0;
  stage = 0;
  private rescued = false;
  private readonly sim: Sim;

  constructor(private readonly host: Skills, readonly recipe: Recipe, private readonly k: number, private readonly treat: 'special' | 'petTreat', private readonly fired: () => void) {
    this.sim = host.sim;
  }

  get points(): number {
    return (this.recipe.score ?? 0) * this.k * this.growth;
  }

  private get growth(): number {
    return 1 + (this.recipe.evolve ?? 0) * this.k * this.stage;
  }

  get flying(): boolean {
    return this.active > 0 && (this.recipe.mode === 'fly' || this.recipe.mode === 'drift');
  }

  get drain(): number {
    return this.active > 0 ? 1 - Math.min(0.8, (this.recipe.calm ?? 0) * this.k) : 1;
  }

  get progress(): number {
    const { time, need, shield } = this.recipe;
    if (this.active > 0 && time) return this.active / time;
    return shield && this.sim.shield ? 1 : Math.min(1, this.gauge / need);
  }

  count(what: Recipe['on'], amount = 1): void {
    if (this.recipe.on === what && this.active <= 0) this.gauge = Math.min(this.recipe.need, this.gauge + amount);
  }

  /** rate：累積秒數的速度，持續時間不受影響 */
  tick(dt: number, rate = 1): void {
    if (this.haunting > 0) this.fade(dt);
    if (this.active > 0) {
      this.during(dt);
      return;
    }
    const { sim, recipe } = this;
    if (recipe.shield && sim.shield) return;
    this.count('time', dt * rate);
    this.count('safe', dt);
    this.count('run', (sim.speed * dt) / 10);
    if (sim.body.sliding) this.count('slide', dt);
    if (recipe.on === 'set') this.lay(dt);
    if (this.gauge < recipe.need || sim.bubble > 0 || !this.useful()) return;
    this.gauge = 0;
    if (recipe.evolve) this.stage = Math.min(STAGES, this.stage + 1);
    this.burst(recipe);
    if (recipe.time) this.start(recipe.time);
    this.fired();
  }

  jumped(stage: number): void {
    this.count('jump');
    if (stage === 2) this.count('double');
    const { bounce = 0, slash = 0 } = this.recipe;
    if (this.active > 0 && slash) this.host.ahead(700, 30).slice(0, slash).forEach((o) => this.sim.smash(o, true));
    if (this.active <= 0 || !bounce || this.bounced >= BOUNCES) return;
    this.bounced += 1;
    for (let i = 0; i < bounce; i++) this.sim.addItem(this.treat, this.sim.x + 330 + i * 50, 60 + i * 50);
  }

  /** 受傷或掉進斷層 */
  hurt(): void {
    if (this.recipe.on === 'safe') this.gauge = 0;
    this.count('hurt');
  }

  /** 吃到點心：連鎖中越吃越多分 */
  ate(): void {
    this.count('snack');
    if (this.active <= 0) return;
    this.eaten += 1;
    if (!this.recipe.chain) return;
    this.chained = Math.min(CHAIN_MAX, this.chained + 1);
    this.sim.score += this.recipe.chain * this.k * this.chained;
  }

  /** 追上金豬 */
  caught(): void {
    if (this.active <= 0 || !this.recipe.chase) return;
    this.active = 0;
    if (this.recipe.end) this.burst(this.recipe.end);
  }

  /** 擺出一組鑰匙；上一組沒收齊就重來 */
  private lay(dt: number): void {
    const { sim, recipe } = this;
    this.setClock += dt;
    if (this.setClock < SET_GAP || this.gauge >= recipe.need) return;
    this.setClock = 0;
    this.gauge = 0;
    for (let i = 0; i < recipe.need; i++) sim.addItem('rune', sim.x + 620 + i * 170, i % 2 ? 125 : 55);
  }

  /** 幽靈時間用體力條倒數，結束才真的倒下 */
  private fade(dt: number): void {
    const { sim } = this;
    this.haunting = Math.max(0, this.haunting - dt);
    if (!this.haunting) sim.protect(0.5);
    sim.hp = sim.stats.hpMax * this.haunting / ((this.recipe.haunt ?? 1) * this.k);
  }

  blocked(): void {
    if (this.recipe.guard) this.burst(this.recipe.guard);
  }

  /** 體力歸零時復活一次；回傳是否成功 */
  rescue(): boolean {
    const { rescue, haunt } = this.recipe;
    if (haunt && !this.haunted) {
      this.haunted = true;
      this.haunting = haunt * this.k;
      this.sim.hp = this.sim.stats.hpMax;
      this.fired();
      return true;
    }
    if (!rescue || this.rescued) return false;
    this.rescued = true;
    this.sim.hp = Math.min(this.sim.stats.hpMax, rescue * this.k);
    this.fired();
    return true;
  }

  /** 只針對障礙或點心的技能，前方沒有目標時先等著 */
  private useful(): boolean {
    const { morph, smash, swap, rain, gifts, heal, dash, giant, magnet, shield, time, wipe, coins } = this.recipe;
    if (rain || coins || gifts || heal || dash || giant || magnet || shield || time) return true;
    return Boolean(((morph || smash || wipe) && this.host.ahead(800, 60).length) || (swap && this.host.snacksAhead(1000)));
  }

  private burst(b: Burst): void {
    const { sim, host, treat } = this;
    if (b.morph) host.ahead(900, 60).slice(0, b.morph).forEach((o) => host.convert(o, treat, 3));
    if (b.smash) host.ahead(800, 60).slice(0, b.smash).forEach((o) => sim.smash(o, true));
    if (b.wipe) host.ahead(900, 30).forEach((o) => sim.smash(o, true));
    if (b.swap) host.swap(treat, 1000, b.swap);
    if (b.rain) shapePoints(...b.rain).forEach(({ x, h }) => sim.addItem(treat, sim.x + 400 + x, h));
    if (b.coins) shapePoints(b.coins[0], Math.round(b.coins[1] * this.k)).forEach(({ x, h }) => sim.addItem('coin', sim.x + 420 + x, h));
    if (b.gifts) sim.addItem(b.gifts[this.turn++ % b.gifts.length], sim.x + 540, 90);
    if (b.heal) sim.heal(b.heal * this.k);
    if (b.dash) sim.dash = Math.max(sim.dash, b.dash);
    if (b.giant) sim.giant = Math.max(sim.giant, b.giant);
    if (b.magnet) sim.magnet = Math.max(sim.magnet, b.magnet);
    if (b.shield) sim.shield = true;
  }

  private start(time: number): void {
    const { sim, recipe } = this;
    this.active = time;
    this.bounced = 0;
    this.chained = 0;
    this.lastScore = sim.score;
    this.eaten = 0;
    if (recipe.chase) this.piggy = sim.addItem('runaway', sim.x + LEAD, 50);
    if (this.flying) Object.assign(sim.body, { grounded: false, sliding: false, v: 380, jumps: 0 });
    if (!recipe.stream) return;
    const end = sim.speed * time;
    for (let d = 200, i = 0; d < end; d += 50, i++) {
      const x = sim.x + d;
      sim.addItem(recipe.stream === 'coin' && i % 4 === 3 ? 'coin' : this.treat, x, this.flying ? this.host.path(x) : 42 + 14 * Math.sin(d / 120));
    }
  }

  private during(dt: number): void {
    const { sim, host, recipe } = this;
    this.active = Math.max(0, this.active - dt);
    if (recipe.tick) sim.score += recipe.tick * this.k * this.growth * dt;
    if (recipe.chase) this.flee(recipe.chase);
    if (recipe.boost) {
      sim.score += Math.max(0, sim.score - this.lastScore) * recipe.boost * this.k;
      this.lastScore = sim.score;
    }
    if (recipe.change) host.swap(this.treat, 700);
    if (recipe.zap) host.passed(dt).forEach((o) => sim.smash(o, true));
    else if (recipe.dodge) host.passed(dt).forEach((o) => this.dodge(o));
    if (this.active > 0) return;
    if (recipe.mode) {
      // 收尾時給短暫保護，不會一落地就撞到
      sim.protect(1);
      if (recipe.mode === 'fly' || recipe.mode === 'drift') Object.assign(sim.body, { v: 0, jumps: 0 });
    }
    if (recipe.chase) sim.items = sim.items.filter((it) => it.id !== this.piggy);
    else if (recipe.end) this.burst(recipe.end);
  }

  /** 金豬保持在前方，每吃一顆點心就近一點 */
  private flee(need: number): void {
    const { sim } = this;
    const pig = sim.items.find((it) => it.id === this.piggy);
    if (!pig) return;
    const gap = Math.max(0, 1 - this.eaten / need);
    pig.x = sim.x + LEAD * gap;
    pig.h = gap > 0 ? 50 : sim.body.h + 45;
  }

  private dodge(o: Obstacle): void {
    const points = (this.recipe.dodge ?? 0) * this.k;
    o.broken = true;
    this.sim.score += points;
    this.sim.events.push({ type: 'dodge', points: Math.round(points) });
  }
}
