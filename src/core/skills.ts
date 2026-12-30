import { FLY_RANGE } from './body';
import type { ItemKind } from './items';
import type { ClassicId, PenguinId } from './penguins';
import { Performer } from './recipes';
import { castOf } from './roster';
import type { Item, Obstacle, Sim } from './sim';

/** 技能與搭檔用同一個代號；k 是等級倍率 */
export interface Skill { id: PenguinId; k: number }

export interface Tuning {
  /** 幾秒發動一次、持續幾秒；沒有 every 的是常駐或另有條件 */
  every?: number;
  time?: number;
  /** 專屬點心每顆的分數，會隨等級提高 */
  score: number;
}

/** 最早 16 隻企鵝的技能數值；其他企鵝的技能寫在 roster.ts */
export const SKILL: Record<ClassicId, Tuning> = {
  bobo: { every: 22, time: 3, score: 0 },
  peach: { every: 26, time: 4, score: 14 },
  mint: { score: 0 },
  lemon: { every: 20, score: 0 },
  strawberry: { score: 3 },
  grape: { every: 28, time: 5, score: 90 },
  sea: { every: 25, score: 25 },
  caramel: { every: 28, time: 4, score: 22 },
  cotton: { every: 6.5, score: 30 },
  melon: { every: 27, time: 5, score: 70 },
  matcha: { every: 7, score: 25 },
  sakura: { every: 29, time: 5, score: 18 },
  popcorn: { every: 10, score: 25 },
  cocoa: { every: 30, time: 7, score: 28 },
  star: { every: 23, time: 5, score: 28 },
  rainbow: { every: 25, time: 5, score: 28 },
};

/** 搭檔能力的數值；score 是搭檔點心的分數，hp 是藥水回復量 */
export const PET_SKILL: Record<ClassicId, Tuning & { hp?: number }> = {
  bobo: { every: 8, score: 45 },
  peach: { score: 0, hp: 20 },
  mint: { every: 22, score: 30, hp: 4 },
  lemon: { every: 24, time: 2, score: 0 },
  strawberry: { every: 20, score: 0, hp: 2 },
  grape: { every: 28, time: 5, score: 0 },
  sea: { every: 20, score: 0, hp: 4 },
  caramel: { every: 18, score: 25 },
  cotton: { every: 21, time: 3, score: 0 },
  melon: { every: 15, score: 0 },
  matcha: { every: 1.5, score: 15, hp: 6 },
  sakura: { every: 26, score: 25, hp: 4 },
  popcorn: { every: 2, score: 12 },
  cocoa: { every: 25, score: 25, hp: 6 },
  star: { every: 24, time: 6, score: 90 },
  rainbow: { every: 21, score: 35 },
};

export const FLOWER_GAP = 3600;
export const LETTERS = 5;
const TEA_NEEDED = 10;
const REVIVE_COINS = 20;
const VISIBLE = 760;

const FLIGHTS: readonly PenguinId[] = ['caramel', 'sakura', 'star', 'rainbow'];
export const isSnack = (kind: ItemKind): boolean => kind === 'jelly' || kind === 'special' || kind === 'petTreat';

/** 企鵝技能與搭檔能力的進行狀態。只透過 Sim 的公開狀態影響比賽 */
export class Skills {
  /** 企鵝技能、搭檔能力剩餘的作用時間 */
  active = 0;
  petActive = 0;
  /** 種子、信件、茶滴等累積數 */
  gauge = 0;
  petGauge = 0;
  private clock = 0;
  private petClock = 0;
  private flowerAt = FLOWER_GAP;
  private fed = false;

  /** 用資料描述的技能；最早 16 隻企鵝沒有 */
  private act: Performer | null = null;
  private readonly petAct: Performer | null;

  constructor(readonly sim: Sim) {
    this.act = this.perform();
    const pet = sim.stats.petSkill;
    const cast = pet && castOf(pet.id);
    this.petAct = cast ? new Performer(this, cast.pet.skill, pet.k, 'petTreat', () => this.firePet()) : null;
  }

  private perform(): Performer | null {
    const { skill } = this.sim.stats;
    const cast = skill && castOf(skill.id);
    return cast ? new Performer(this, cast.skill, skill.k, 'special', () => this.fire()) : null;
  }

  get id(): PenguinId | null {
    return this.sim.stats.skill?.id ?? null;
  }

  get petId(): PenguinId | null {
    return this.sim.stats.petSkill?.id ?? null;
  }

  get flying(): boolean {
    return this.act ? this.act.flying : this.active > 0 && this.id !== null && FLIGHTS.includes(this.id);
  }

  /** 踩著東西在地上滑 */
  get riding(): boolean {
    return this.active > 0 && (this.id === 'grape' || this.act?.recipe.mode === 'ride');
  }

  /** 這段時間碰到障礙也沒事 */
  get safe(): boolean {
    return this.haunting || (this.active > 0 && (this.flying || this.riding || this.id === 'peach'));
  }

  /** 體力歸零後的幽靈時間 */
  get haunting(): boolean {
    return (this.act?.haunting ?? 0) > 0 || (this.petAct?.haunting ?? 0) > 0;
  }

  /** 成長型技能目前第幾階 */
  get stage(): number {
    return this.act?.stage ?? 0;
  }

  get smashing(): boolean {
    return this.active > 0 && (this.id === 'bobo' || this.act?.recipe.mode === 'smash');
  }

  /** 體力遞減倍率 */
  get drain(): number {
    if (this.haunting) return 0;
    const slow = this.petActive > 0 ? { grape: 0.44, cotton: 0.3, star: 0.3 }[this.petId as string] ?? 0 : 0;
    return Math.max(0.2, (1 - slow * (this.sim.stats.petSkill?.k ?? 1)) * (this.act?.drain ?? 1) * (this.petAct?.drain ?? 1));
  }

  /** 距離下次發動的進度 0～1；發動中則是剩餘時間 */
  get progress(): number {
    if (this.act) return this.act.progress;
    const { every, time } = this.tuning;
    if (this.active > 0 && time) return this.active / time;
    if (this.id === 'mint') return 1 - Math.max(0, this.flowerAt - this.sim.x) / FLOWER_GAP;
    if (this.id === 'cotton') return this.gauge / LETTERS;
    if (this.id === 'lemon' && this.sim.shield) return 1;
    if (this.id === 'matcha' && this.gauge) return 1;
    return every ? Math.min(1, this.clock / every) : 1;
  }

  get points(): number {
    if (this.act) return this.act.points;
    return this.id === 'strawberry' ? 10 + this.tuning.score * this.k : this.tuning.score * this.k;
  }

  get petPoints(): number {
    return this.petAct ? this.petAct.points : this.petTuning.score * this.petK;
  }

  get petHeal(): number {
    return (this.petTuning.hp ?? 0) * this.petK;
  }

  /** 換企鵝上場時，技能重新計時；搭檔不變 */
  reset(): void {
    this.active = 0;
    this.gauge = 0;
    this.clock = 0;
    this.flowerAt = this.sim.x + FLOWER_GAP;
    this.act = this.perform();
  }

  /** 進入獎勵時間時中斷 */
  interrupt(): void {
    this.active = 0;
    this.petActive = 0;
    if (this.act) this.act.active = 0;
    if (this.petAct) this.petAct.active = 0;
  }

  tick(dt: number): void {
    if (this.act) {
      this.act.tick(dt, this.sim.stats.skillRate);
      if (this.active > 0 && this.act.active <= 0) this.sim.events.push({ type: 'skillEnd' });
      this.active = this.act.active;
    } else this.tickPenguin(dt);
    if (this.petAct) {
      this.petAct.tick(dt);
      this.petActive = this.petAct.active;
    } else this.tickPet(dt);
  }

  /** 飛行中的高度控制：月亮會自己飄，其他由玩家操作 */
  steer(up: boolean, dt: number): void {
    const b = this.sim.body;
    b.grounded = false;
    b.sliding = false;
    if (this.id === 'star' || this.act?.recipe.mode === 'drift') {
      b.v = 0;
      b.h += (this.path(this.sim.x) - 40 - b.h) * Math.min(1, dt * 7);
      return;
    }
    b.v = Math.max(-430, Math.min(430, b.v + (up ? 2100 : -1700) * dt));
    b.h += b.v * dt;
    if (b.h < FLY_RANGE.min || b.h > FLY_RANGE.max) {
      b.h = Math.max(FLY_RANGE.min, Math.min(FLY_RANGE.max, b.h));
      b.v = 0;
    }
  }

  onJump(stage: number): void {
    const { sim } = this;
    this.act?.jumped(stage);
    this.petAct?.jumped(stage);
    if (this.id === 'matcha' && stage === 2 && this.gauge) {
      this.gauge = 0;
      this.clock = 0;
      // 樹：樹幹兩顆、樹冠五顆
      ([[0, 40], [0, 80], [-44, 120], [44, 120], [0, 130], [-24, 165], [24, 165]] as const).forEach(([dx, h]) => sim.addItem('special', sim.x + 460 + dx, h));
      this.fire();
    }
    if (this.id === 'melon' && this.active > 0 && this.gauge < 8) {
      this.gauge += 1;
      sim.addItem('special', sim.x + 330, 60);
      sim.addItem('special', sim.x + 380, 110);
    }
  }

  /** 護盾擋下撞擊 */
  onBlock(): void {
    this.act?.blocked();
    this.petAct?.blocked();
    if (this.id !== 'lemon') return;
    this.clock = 0;
    this.ahead(VISIBLE).forEach((o) => this.sim.smash(o, true));
    this.fire();
  }

  /** 打碎一個障礙 */
  onBreak(): void {
    this.act?.count('break');
    this.petAct?.count('break');
  }

  onHit(): void {
    this.act?.hurt();
    this.petAct?.hurt();
    if (this.petId === 'popcorn') this.petGauge = 0;
  }

  onPickup(kind: ItemKind, x: number): void {
    const { sim } = this;
    if (kind === 'rune') this.act?.count('set');
    if (kind === 'runaway') this.act?.caught();
    const group = isSnack(kind) || kind === 'bigJelly' ? 'snack' : kind === 'coin' || kind === 'bigCoin' ? 'coin' : null;
    if (group === 'snack') {
      this.act?.ate();
      this.petAct?.ate();
    } else if (group) {
      this.act?.count(group);
      this.petAct?.count(group);
    }
    if (this.id === 'cocoa' && ['soda', 'miniSoda', 'petPotion'].includes(kind)) {
      this.active = this.tuning.time ?? 0;
      this.fire();
    }
    if (kind === 'petTreat' && this.petId === 'matcha' && ++this.petGauge >= TEA_NEEDED) {
      this.petGauge = 0;
      this.potion();
    }
    if (kind !== 'petPotion') return;
    sim.heal(this.petHeal);
    if (this.petId === 'sakura') for (let i = 0; i < 9; i++) sim.addItem('petTreat', x + 200 + i * 42, 60 + 110 * Math.sin((i / 8) * Math.PI));
    if (this.petId === 'mint') this.swap('petTreat', 1100, 12);
  }

  /** 體力歸零：有復活能力的先用，小桃子則用金幣換一次 */
  rescue(): boolean {
    const { sim } = this;
    if (this.act?.rescue() || this.petAct?.rescue()) return true;
    if (this.petId !== 'peach' || this.fed || sim.coins < REVIVE_COINS) return false;
    this.fed = true;
    sim.coins -= REVIVE_COINS;
    sim.hp = Math.min(sim.stats.hpMax, this.petHeal);
    this.firePet();
    return true;
  }

  private get tuning(): Tuning {
    return SKILL[this.id as ClassicId] ?? { score: 0 };
  }

  private get petTuning(): Tuning & { hp?: number } {
    return PET_SKILL[this.petId as ClassicId] ?? { score: 0 };
  }

  private get k(): number {
    return this.sim.stats.skill?.k ?? 1;
  }

  private get petK(): number {
    return this.sim.stats.petSkill?.k ?? 1;
  }

  private fire(): void {
    if (this.id) this.sim.events.push({ type: 'skill', id: this.id });
  }

  private firePet(): void {
    if (this.petId) this.sim.events.push({ type: 'pet', id: this.petId });
  }

  ahead(range: number, from = 0): Obstacle[] {
    const { x, obstacles } = this.sim;
    return obstacles.filter((o) => !o.broken && o.x > x + from && o.x < x + range);
  }

  /** 把前方的點心換成別種；換新編號，畫面才會重畫。回傳換了幾顆 */
  swap(to: ItemKind, range: number, limit = Infinity, from = 60): number {
    const { sim } = this;
    let n = 0;
    sim.items = sim.items.map((it): Item => {
      if (!isSnack(it.kind) || it.kind === to || it.x < sim.x + from || it.x > sim.x + range || n >= limit) return it;
      n += 1;
      return { ...it, id: sim.newId(), kind: to };
    });
    return n;
  }

  snacksAhead(range: number): boolean {
    const { x, items } = this.sim;
    return items.some((it) => isSnack(it.kind) && it.x > x + 60 && it.x < x + range);
  }

  /** 這一步剛經過的障礙 */
  passed(dt: number): Obstacle[] {
    const { x, speed, obstacles } = this.sim;
    return obstacles.filter((o) => !o.broken && o.x <= x && o.x > x - speed * dt * 1.5);
  }

  /** 把障礙變成幾顆點心 */
  convert(o: Obstacle, to: ItemKind, count: number): void {
    o.broken = true;
    const x = this.sim.where(o);
    this.sim.events.push({ type: 'morph', x, kind: o.kind });
    const h = o.kind === 'hang' ? 40 : 55;
    for (let i = 0; i < count; i++) this.sim.addItem(to, x + (i - (count - 1) / 2) * 42, h + (i % 2) * 40);
  }

  /** 自動飛行與沿路點心的高度 */
  path(x: number): number {
    return 190 + 80 * Math.sin(x / 210);
  }

  private tickPenguin(dt: number): void {
    const { id, sim } = this;
    if (!id) return;
    if (id === 'mint' && sim.x >= this.flowerAt) {
      this.flowerAt = sim.x + FLOWER_GAP;
      // 一朵金幣花：中間大金幣，等級越高花瓣越多
      const petals = Math.round(6 * this.k);
      sim.addItem('bigCoin', sim.x + 900, 130);
      for (let i = 0; i < petals; i++) sim.addItem('coin', sim.x + 900 + 62 * Math.cos((i / petals) * Math.PI * 2), 130 + 62 * Math.sin((i / petals) * Math.PI * 2));
      this.fire();
    }
    if (this.active > 0) {
      this.during(dt);
      return;
    }
    const { every } = this.tuning;
    if (!every) return;
    if (id === 'lemon' && sim.shield) return;
    this.clock = Math.min(every, this.clock + dt * sim.stats.skillRate);
    if (this.clock >= every && this.start(id)) this.clock = 0;
  }

  /** 發動；條件不合時回傳 false，等下一步再試 */
  private start(id: PenguinId): boolean {
    const { sim } = this;
    const { time = 0 } = this.tuning;
    if (sim.bubble > 0) return false;
    switch (id) {
      case 'lemon':
        sim.shield = true;
        break;
      case 'sea':
        this.ahead(900).forEach((o) => this.convert(o, 'special', 3));
        break;
      case 'cotton':
        this.gauge += 1;
        sim.addItem('special', sim.x + 520, 60);
        if (this.gauge < LETTERS) return true;
        this.gauge = 0;
        sim.addItem('heart', sim.x + 700, 100);
        break;
      case 'matcha':
        this.gauge = 1;
        return false;
      case 'popcorn': {
        const [first] = this.ahead(700, 60);
        if (first) this.convert(first, 'special', 3);
        if (!this.swap('special', 700) && !first) return false;
        break;
      }
      case 'cocoa':
        sim.addItem('miniSoda', sim.x + 520, 90);
        break;
      default:
        this.active = time;
        this.gauge = 0;
        if (id === 'peach') this.plantGrove();
        if (this.flying) this.takeOff();
    }
    this.fire();
    return true;
  }

  /** 桃花林：把這段路的障礙變成桃子，再鋪上一排 */
  private plantGrove(): void {
    const { sim } = this;
    const end = sim.speed * this.active;
    this.ahead(end, 60).forEach((o) => this.convert(o, 'special', 2));
    for (let d = 260; d < end; d += 56) sim.addItem('special', sim.x + d, 45 + 95 * Math.abs(Math.sin(d / 180)));
  }

  private takeOff(): void {
    const { sim } = this;
    Object.assign(sim.body, { grounded: false, sliding: false, v: 380, jumps: 0 });
    const end = sim.speed * this.active;
    for (let d = 200, i = 0; d < end; d += 50, i++) {
      const x = sim.x + d;
      if (this.id === 'sakura') [90, 170, 250].forEach((h, row) => (i + row) % 2 || sim.addItem('special', x, h + 20 * Math.sin(d / 90 + row)));
      else sim.addItem(this.id === 'caramel' && i % 6 === 5 ? 'coin' : 'special', x, this.path(x));
    }
  }

  private during(dt: number): void {
    const { id, sim } = this;
    this.active = Math.max(0, this.active - dt);
    if (id === 'cocoa') this.swap('special', 700);
    if (id === 'grape' || id === 'rainbow') {
      const passed = this.passed(dt);
      if (id === 'rainbow') passed.forEach((o) => sim.smash(o, true));
      else passed.forEach((o) => {
        o.broken = true;
        sim.score += this.points;
        sim.events.push({ type: 'dodge', points: Math.round(this.points) });
      });
    }
    if (this.active > 0) return;
    // 收尾時給短暫保護，不會一落地就撞到
    if (id !== 'cocoa' && id !== 'melon') sim.protect(1);
    if (id && FLIGHTS.includes(id)) Object.assign(sim.body, { v: 0, jumps: 0 });
    sim.events.push({ type: 'skillEnd' });
  }

  private potion(): void {
    this.sim.addItem('petPotion', this.sim.x + 520, 80);
    this.firePet();
  }

  private tickPet(dt: number): void {
    const { petId, sim } = this;
    if (!petId) return;
    const { every, time = 0 } = this.petTuning;
    if (this.petActive > 0) {
      this.petActive = Math.max(0, this.petActive - dt);
      if (petId === 'star') sim.score += this.petPoints * dt;
    }
    if (!every) return;
    this.petClock = Math.min(every, this.petClock + dt);
    if (this.petClock < every || !this.startPet(petId, time)) return;
    this.petClock = 0;
  }

  private startPet(id: PenguinId, time: number): boolean {
    const { sim } = this;
    switch (id) {
      case 'bobo':
        if (this.swap('petTreat', 1000, 3, 300) < 1) return false;
        break;
      case 'strawberry': {
        const snacks = sim.items.filter((it) => isSnack(it.kind) && it.x > sim.x + 250 && it.x < sim.x + 1000);
        if (snacks.length < 3) return false;
        const picked = new Set([0.2, 0.5, 0.8].map((u) => snacks[Math.floor(u * snacks.length)].id));
        sim.items = sim.items.map((it) => (picked.has(it.id) ? { ...it, id: sim.newId(), kind: 'petPotion' } : it));
        break;
      }
      case 'mint':
      case 'sakura':
        this.potion();
        return true;
      case 'lemon':
        sim.dash = Math.max(sim.dash, time * this.petK);
        break;
      case 'grape':
        sim.magnet = Math.max(sim.magnet, time);
        this.petActive = time;
        break;
      case 'sea': {
        const near = this.ahead(620, 40);
        if (!near.length) return false;
        near.forEach((o) => sim.smash(o, true));
        sim.heal(this.petHeal);
        break;
      }
      case 'caramel': {
        const targets = this.ahead(700, 60).slice(0, 2);
        if (!targets.length) return false;
        targets.forEach((o) => this.convert(o, 'petTreat', 3));
        break;
      }
      case 'cotton':
        // 兩種信輪流：一封加速帶磁鐵，一封變大
        this.petGauge = 1 - this.petGauge;
        if (this.petGauge) {
          sim.dash = Math.max(sim.dash, 2);
          sim.magnet = Math.max(sim.magnet, time);
        } else sim.giant = Math.max(sim.giant, time);
        this.petActive = time * 2;
        break;
      case 'melon': {
        const [target] = this.ahead(640, 60);
        if (!target) return false;
        sim.smash(target, true);
        if (this.petK > 1.29) this.ahead(640, 60).slice(0, 1).forEach((o) => sim.smash(o, true));
        break;
      }
      case 'matcha':
        sim.addItem('petTreat', sim.x + 640, 60 + 60 * Math.abs(Math.sin(sim.x / 300)));
        return true;
      case 'popcorn':
        this.petGauge = Math.min(10, this.petGauge + 1);
        sim.score += this.petPoints * this.petGauge;
        if (this.petGauge % 5) return true;
        break;
      case 'cocoa': {
        const snacks = sim.items.filter((it) => isSnack(it.kind) && it.x > sim.x && it.x < sim.x + 500);
        if (!snacks.length) return false;
        snacks.forEach((it) => sim.take(it));
        this.potion();
        return true;
      }
      case 'star':
        this.petActive = time;
        break;
      case 'rainbow': {
        const targets = this.ahead(900, 60).slice(0, 3);
        if (!targets.length) return false;
        targets.forEach((o) => this.convert(o, 'petTreat', 3));
        break;
      }
      case 'peach':
        return false;
    }
    this.firePet();
    return true;
  }
}
