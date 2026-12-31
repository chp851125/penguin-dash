import type { ItemKind } from './items';
import { SHAPES, type Shape } from './shapes';
import type { ObstacleKind } from './obstacles';
import type { Pattern, Tag } from './patterns';
import { pick, pickWeighted, type Rng } from './rng';

/**
 * 會變化的路段：每個函式是一種地形，寬度、高度、數量、障礙都由亂數決定，所以同一種地形每次長得都不一樣。
 * 單位和 patterns.ts 相同（基礎速度下的距離）。排不排得過由 route.ts 用遊戲物理確認，走不通的不會用。
 */

/** 一片食物。x 會隨速度拉長，格子大小不變，所以跑得越快排得越多，看起來永遠是緊緊一排 */
export interface Food {
  shape: Shape;
  from: number;
  to: number;
  /** 最下面一列離地多高 */
  h: number;
  /** 這段已經排滿，不用再鋪安全路線的點心 */
  full?: boolean;
}

/** 一條走法。via 是必須經過的高度；第一條是安全的主線，其餘是可以選的岔路 */
export interface Lane {
  via: readonly Via[];
  /** 岔路上的食物，依序重複：o 小糖豆、c 金幣 */
  treats?: string;
  /** 岔路盡頭的獎品 */
  prize?: ItemKind;
}
export interface Via { x: number; min?: number; max?: number }

/** 一張地圖裡每一關的地形 */
export type Style = 'isles' | 'decks' | 'stairs' | 'tunnel' | 'sky' | 'spikes' | 'storm';

export const CELL = { w: 40, h: 38 } as const;
const FOOD_KIND: Record<string, ItemKind> = { o: 'bean', c: 'coin', B: 'bigJelly' };
export const treat = (code: string): ItemKind => FOOD_KIND[code];

/** 把一片食物攤成一顆一顆；放不滿就重複，整體置中 */
export function spread(food: Food, at: number, stretch: number): { kind: ItemKind; x: number; h: number; row: number }[] {
  const cols = food.shape[0].length;
  const [left, right] = [at + food.from * stretch, at + food.to * stretch];
  const n = Math.max(1, Math.floor((right - left) / (cols * CELL.w)));
  const start = (left + right - (n * cols - 1) * CELL.w) / 2;
  const list: { kind: ItemKind; x: number; h: number; row: number }[] = [];
  for (let i = 0; i < n * cols; i++) {
    food.shape.forEach((row, r) => {
      const kind = FOOD_KIND[row[i % cols]];
      if (kind) list.push({ kind, x: start + i * CELL.w, h: food.h + (food.shape.length - 1 - r) * CELL.h, row: r + Math.round(food.h / CELL.h) });
    });
  }
  return list;
}

/** 一組連在一起的障礙，x 從這一組的左端算起 */
interface Token { w: number; obstacles?: [ObstacleKind, number, number?][]; pit?: number; /** 前後多留的空間 */ room?: number; /** 前面再多留的空間 */ lead?: number }
const row = (kind: ObstacleKind, n: number, gap: number): Token => ({ w: (n - 1) * gap, obstacles: Array.from({ length: n }, (_, i) => [kind, i * gap]) });
type Maker = (g: Rng, hard: number) => Token;
const int = (g: Rng, a: number, b: number): number => Math.round(a + g() * (b - a));
const some = (g: Rng, hard: number, max: number): number => 1 + Math.floor(g() * Math.min(max, 1 + hard * (max - 1) + 0.5));

const MAKE: Partial<Record<Tag, readonly Maker[]>> = {
  jump: [(g, k) => row('low', some(g, k, 3), 55)],
  slide: [(g, k) => row('hang', some(g, k, 4), int(g, 78, 120))],
  tall: [(g, k) => row('tall', g() < k * 0.4 ? 2 : 1, 62)],
  stack: [() => ({ ...row('stack', 1, 0), room: 120, lead: 70 })],
  pit: [(g) => ({ w: 0, pit: int(g, 130, 185) }), (g) => ({ w: 0, pit: int(g, 280, 330), room: 20 })],
  bob: [() => row('bob', 1, 0)],
  drop: [(g, k) => row('drop', g() < k * 0.5 ? 2 : 1, 55)],
  foe: [(g, k) => row('walk', g() < k * 0.5 ? 2 : 1, 55), () => ({ ...row('fly', 1, 0), room: 20 })],
  gap: [(g) => ({ w: 0, obstacles: [[g() < 0.5 ? 'low' : 'pop', 0], ['ceil', 0]] }), () => ({ w: 100, obstacles: [['ceil', 0], ['low', 50], ['ceil', 100]] })],
  swarm: [
    (g, k) => row('arrow', 1 + some(g, k, 3), 68),
    (g) => ({ w: 40, room: 20, obstacles: [['dart', 0], ['arrow', 40, int(g, 190, 215)]] }),
  ],
  roll: [() => ({ ...row('roll', 1, 0), room: 40 })],
  pop: [(g, k) => row('pop', some(g, k, 3), 55)],
  mix: [(g) => row(g() < 0.5 ? 'low' : 'hang', 2, g() < 0.5 ? 55 : 85)],
};
/** 上面還有一層路時，下面只能放單跳或蹲就過得去的東西，才不會跳到上層去 */
export const UNDER: readonly Maker[] = [
  ...MAKE.jump!, ...MAKE.foe!,
  (g, k) => row('pop', some(g, k, 2), 55),
  (g, k) => row('arrow', 1 + some(g, k, 3), 68),
  () => row('dart', 1, 0),
  (g) => ({ w: 0, pit: int(g, 125, 160) }),
];
const CROUCH: readonly ObstacleKind[] = ['arrow', 'fly', 'hang'];
/** 上層很低時，下面只能蹲著過 */
export const CRAWL: readonly Maker[] = [(g, k) => row('arrow', 1 + some(g, k, 3), 68), () => row('fly', 1, 0)];

export type Weights = Partial<Record<Tag, number>>;

/** 0～1 之間固定的亂數，同樣的輸入永遠一樣 */
const fixed = (seed: number, n: number): number => {
  const h = Math.imul(seed ^ Math.imul(n + 1, 0x9e3779b1), 0x85ebca6b);
  return ((h ^ (h >>> 15)) >>> 0) / 2 ** 32;
};

/** 排路段用的草稿 */
export class Draft {
  obstacles: [ObstacleKind, number, number?][] = [];
  pits: [number, number][] = [];
  platforms: [number, number, number][] = [];
  food: Food[] = [];
  lanes: Lane[] = [{ via: [] }];
  private asked = 0;
  /** accent：這張地圖的習慣。共用的地形在每張地圖各有偏好的寬度、高度、數量，不給就平均抽 */
  constructor(readonly g: Rng, readonly hard: number, readonly weights: Weights, private readonly accent = 0) {}

  int(a: number, b: number): number {
    if (!this.accent) return int(this.g, a, b);
    const t = fixed(this.accent, this.asked++) + (this.g() - 0.5) * 0.5;
    return Math.round(a + Math.min(1, Math.max(0, t)) * (b - a));
  }
  chance(p: number): boolean { return this.g() < p; }
  of<T>(list: readonly T[]): T {
    if (!this.accent || list.length < 4) return pick(this.g, list);
    // 選項多時，每張地圖只用其中一部分
    const mine = list.map((item, i) => ({ item, rank: fixed(this.accent + list.length, i) })).sort((a, b) => a.rank - b.rank).slice(0, Math.ceil(list.length * 0.45));
    return pick(this.g, mine).item;
  }
  /** 數量：越難的地方上限越高 */
  n(a: number, b: number): number { return this.int(a, b + Math.min(1.6, this.hard)); }

  put(kind: ObstacleKind, x: number, up = 0): void { this.obstacles.push(up ? [kind, x, up] : [kind, x]); }
  /** 一排同樣的障礙，回傳最後一個的位置 */
  row(kind: ObstacleKind, x: number, n: number, gap: number, up = 0): number {
    for (let i = 0; i < n; i++) this.put(kind, x + i * gap, up);
    return x + (n - 1) * gap;
  }
  /** 從 x 開始接著放平台，每塊是 [和前一塊的距離, 高度, 寬度]；回傳放好的平台 */
  boards(x: number, list: readonly (readonly [gap: number, h: number, w: number])[]): [number, number, number][] {
    const placed = list.map(([gap, h, w]): [number, number, number] => {
      const board: [number, number, number] = [x + gap, h, w];
      x += gap + w;
      return board;
    });
    this.platforms.push(...placed);
    return placed;
  }

  /** 從 a 排到 b，障礙之間留 room；回傳排到哪裡 */
  fill(a: number, b: number, menu: Weights | readonly Maker[], up = 0): number {
    const list = Array.isArray(menu) ? (menu as readonly Maker[]).map((make) => ({ makers: [make], weight: 1 }))
      : (Object.keys(menu) as Tag[]).filter((t) => MAKE[t] && (menu as Weights)[t]).map((t) => ({ makers: MAKE[t]!, weight: (menu as Weights)[t]! }));
    const tight = 270 - 55 * Math.min(1.4, this.hard);
    let x = a;
    let last = list[0];
    for (let n = 0; n < 9; n++) {
      // 同一種不連續出現兩次，跳和蹲才會一直換
      const entry = pickWeighted(this.g, n && list.length > 1 ? list.filter((e) => e !== last) : list, (e) => e.weight);
      const t = this.of(entry.makers)(this.g, this.hard);
      const w = t.w + (t.pit ?? 0);
      // 前一跳就算晚了一點，落地後也來得及二段跳
      x += (t.room ?? 0) + (n ? t.lead ?? 0 : 0);
      if (x + w > b) break;
      last = entry;
      // 連成一長排的落地比較晚，後面多留一點
      const room = tight + (t.obstacles && t.w > 60 ? 28 : 0);
      if (t.pit) this.pits.push([x, t.pit]);
      t.obstacles?.forEach(([kind, dx, h = 0]) => this.obstacles.push(up + h ? [kind, x + dx, up + h] : [kind, x + dx]));
      x += w + room + (t.room ?? 0) + this.int(0, 50);
    }
    return x - tight;
  }

  /** 上層的障礙：正下方不能有要跳的東西，不然底下的人跳起來會撞到它 */
  above(kind: ObstacleKind, x: number, h: number): void {
    const clear = (a: number, b: number): boolean => b < x - 230 || a > x + 230;
    this.obstacles = this.obstacles.filter(([k, at, up]) => up || CROUCH.includes(k) || clear(at, at));
    this.pits = this.pits.filter(([at, w]) => clear(at, at + w));
    this.obstacles.push([kind, x, h]);
  }

  /** 第一條走法改成要經過這些高度 */
  main(...via: Via[]): void { this.lanes[0] = { via }; }

  /** 加一條岔路；swap 時它變成主線 */
  fork(low: Via[], high: Via[], prize: ItemKind = 'bigJelly'): void {
    // 高的那條要跳上去、比較難，所以給金幣；也有些路段反過來
    const swap = this.chance(0.35);
    this.lanes = [{ via: swap ? high : low }, { via: swap ? low : high, treats: swap ? 'ooooc' : 'ooc', prize: swap ? 'bigJelly' : prize }];
  }

  /** 平台 p 上（或下）方必須通過 */
  over([x, h, w]: readonly [number, number, number], at = 0.5): Via { return { x: x + w * at, min: h - 6 }; }
  under([x, h, w]: readonly [number, number, number], at = 0.5): Via { return { x: x + w * at, max: h - 8 }; }

  shape(names: readonly (keyof typeof SHAPES)[]): Shape { return SHAPES[this.of(names)]; }
  mass(from: number, to: number, h: number, names: readonly (keyof typeof SHAPES)[], full = false): void {
    this.food.push({ shape: this.shape(names), from, to, h, full });
  }

  done(id: string, end: number, rest: Partial<Pattern> = {}): Pattern {
    const { obstacles, pits, platforms, food, lanes } = this;
    // 越高的平台掉回地面越久，要在這一段裡落地
    const landed = Math.max(0, ...platforms.map(([x, h, w]) => x + w + 14 + 412 * Math.sqrt(h / 1300)));
    const len = Math.round(Math.max(end + 150 - 25 * Math.min(1, this.hard), landed + 45));
    return { id, tag: 'stage', level: 3, len, obstacles, pits, platforms, food, lanes, slot: len - 55, ...rest };
  }
}

export const ROWS = ['line', 'band', 'thick', 'dots', 'wave'] as const;
const PICTURES = ['heart', 'fish', 'star', 'penguin', 'cake', 'house', 'ring', 'diamond', 'moon', 'mushroom', 'boat', 'flower', 'umbrella', 'gift', 'cloud', 'crown', 'snowflake', 'arrowhead'] as const;
const BLOCKS = ['columns', 'checks', 'zigzag', 'slope', 'fall', 'bricks', 'chevron', 'rings'] as const;

export type Builder = (d: Draft) => Pattern;

export const BUILDERS = {
  /** 平地上連續換動作，障礙照這一關的特色抽 */
  combo: (d) => d.done('combo', d.fill(200, 1050 + 450 * d.hard, d.weights)),

  /** 上下兩層路：上層幾塊板子，下層另一套障礙 */
  deck: (d) => {
    const h = d.int(168, 200);
    const step = d.int(190, 230);
    d.platforms.push([step, d.int(70, 90), 135]);
    let x = step + 135 + d.int(25, 55);
    const start = x;
    const boards: [number, number, number][] = [];
    for (let i = 0, n = d.int(2, 3 + Math.min(1.6, d.hard)); i < n; i++) {
      const board: [number, number, number] = [x, h + d.of([0, 0, 25]), d.int(240, 440)];
      boards.push(board);
      x += board[2] + d.int(70, 150);
    }
    d.platforms.push(...boards);
    const end = x - 70;
    d.fill(start + 60, end - 40, UNDER);
    for (const [bx, up, w] of boards) if (w > 360 && d.chance(0.4 + d.hard * 0.5)) d.above(d.of(['low', 'pop'] as const), bx + Math.round(w * 0.55), up);
    d.fork(boards.map((b) => d.under(b)), boards.map((b) => d.over(b, 0.3)), 'bigCoin');
    return d.done('deck', end);
  },

  /** 三層：中間寬、最上面短，越高越值錢 */
  triple: (d) => {
    const h = d.int(166, 180);
    const w = d.int(760, 960);
    const top: [number, number, number] = [d.int(620, 700), h + d.int(105, 118), d.int(330, 470)];
    const mid: [number, number, number] = [400, h, w];
    d.platforms.push([225, d.int(70, 85), 130], mid, top);
    d.fill(470, 400 + w - 60, UNDER);
    if (d.chance(0.4 + d.hard * 0.4)) d.above('low', 400 + w - 150, h);
    const at = top[0] + top[2] / 2;
    d.lanes = [
      { via: [{ x: at, max: h - 8 }] },
      { via: [{ x: at, min: h - 6, max: top[1] - 8 }], treats: 'oooc' },
      { via: [{ x: at, min: top[1] - 6 }], treats: 'oc', prize: 'bigCoin' },
    ];
    return d.done('triple', 400 + w + 20);
  },

  /** 小山：從兩側的矮板跳上中間高台，或從底下一路穿過去 */
  hill: (d) => {
    const base = d.int(105, 122);
    const w = [d.int(230, 320), d.int(300, 420), d.int(230, 320)];
    const x1 = d.int(230, 270);
    const x2 = x1 + w[0] + d.int(20, 70);
    const x3 = x2 + w[1] + d.int(20, 70);
    const peak = base + d.int(105, 130);
    const boards: [number, number, number][] = [[x1, base, w[0]], [x2, peak, w[1]], [x3, base, w[2]]];
    d.platforms.push(...boards);
    d.fill(x1 + 90, x3 + w[2] - 40, CRAWL);
    d.food.push({ shape: d.shape(['band', 'thick', 'bricks']), from: x2 + 20, to: x2 + w[1] - 20, h: peak + 38 });
    d.fork(boards.map((b) => d.under(b)), boards.map((b) => d.over(b)));
    return d.done('hill', x3 + w[2]);
  },

  /** 一段走上面、一段走下面，交錯換 */
  weave: (d) => {
    let x = 260;
    const via: Via[] = [];
    for (let i = 0, n = d.int(3, 4 + Math.min(1.6, d.hard)), high = d.chance(0.7); i < n; i++, high = !high) {
      if (high) {
        const board: [number, number, number] = [x, d.int(100, 122), d.int(300, 420)];
        d.platforms.push(board);
        const kind = d.of(['low', 'pop', 'walk'] as const);
        for (let o = x + 110; o < x + board[2] - 40; o += 62) d.obstacles.push([kind, o]);
        d.mass(x + 30, x + board[2] - 20, board[1] + 38, ROWS, true);
        via.push(d.over(board, 0.25));
        x += board[2] + d.int(150, 190);
      } else {
        const n2 = d.int(3, 5);
        for (let o = 0; o < n2; o++) d.obstacles.push(['hang', x + 50 + o * 82]);
        x += 50 + (n2 - 1) * 82 + d.int(210, 240);
      }
    }
    d.main(...via);
    return d.done('weave', x - 150);
  },

  /** 短短的地塊，中間都是坑；坑上方有時多一排板子可走 */
  isles: (d) => {
    let x = d.int(230, 270);
    const boards: [number, number, number][] = [];
    const planks = d.chance(0.6);
    for (let i = 0, n = d.int(3, 4 + Math.min(1.6, d.hard)); i < n; i++) {
      const w = d.int(130, 180);
      d.pits.push([x, w]);
      if (planks) boards.push([x - 55, d.int(168, 186), w + 125]);
      x += w;
      if (i === n - 1) break;
      const long = d.chance(0.35 + d.hard * 0.25);
      if (long) {
        const kind = d.of(planks ? ['low', 'pop', 'walk'] as const : ['low', 'pop', 'hang', 'walk'] as const);
        d.obstacles.push([kind, x + 235]);
        x += 455;
        // 上面的板子一路蓋過這個障礙，走上層就不用管它
        if (planks) boards[i][2] += 260;
      } else x += d.int(165, 215);
    }
    if (planks) {
      d.platforms.push(...boards);
      d.fork(boards.map((b) => d.under(b)), boards.map((b) => d.over(b)), 'bigCoin');
    }
    // 從最後一塊板子掉回地面也要留位置
    const last = boards[boards.length - 1];
    return d.done('isles', last ? last[0] + last[2] + 60 : x);
  },

  /** 大坑裡高高低低的小柱子，上空有時另有一塊長板 */
  posts: (d) => {
    const n = d.int(3, 4 + 2 * Math.min(1.6, d.hard));
    let x = 275;
    let h = d.int(30, 70);
    const posts: [number, number, number][] = [];
    for (let i = 0; i < n; i++) {
      posts.push([x, h, d.int(135, 200)]);
      x += posts[i][2] + d.int(100, 150);
      h = Math.max(25, Math.min(115, h + d.of([-60, -35, 35, 55, 70])));
    }
    d.pits.push([255, x - 255 - 90]);
    d.platforms.push(...posts);
    if (n > 3 && d.chance(0.6)) {
      const a = posts[1];
      const b = posts[n - 2];
      const sail: [number, number, number] = [a[0] + 60, Math.max(...posts.slice(1, n - 1).map((p) => p[1])) + 160, b[0] + b[2] - a[0] - 80];
      d.platforms.push(sail);
      d.fork([d.under(sail)], [d.over(sail)], 'bigCoin');
    } else d.mass(posts[1][0], posts[n - 1][0], 250, ['line', 'band', 'wave']);
    return d.done('posts', x - 90);
  },

  /** 長浮橋：橋面上有障礙，橋板會斷開 */
  bridge: (d) => {
    const h = d.int(35, 80);
    let x = 250;
    const start = x;
    for (let i = 0, n = d.int(2, 3 + Math.min(1.6, d.hard)); i < n; i++) {
      const w = d.int(380, 560);
      const up = h + (i % 2 ? d.of([0, 30, -20]) : 0);
      d.platforms.push([x, up, w]);
      d.fill(x + 150, x + w - 140, { jump: 3, slide: 3, pop: 2 }, up);
      if (d.chance(0.5)) d.mass(x + 30, x + w - 30, up + 175, ['line', 'band', 'dots']);
      x += w + d.int(95, 150);
    }
    d.pits.push([start + 25, x - start - 130]);
    return d.done('bridge', x - 60);
  },

  /** 一階一階往上，再一階一階下來；沒爬上去就走底下 */
  stairs: (d) => {
    const pit = d.chance(0.45);
    const rise = d.int(55, 80);
    const n = d.int(3, 4);
    let x = 250;
    const steps: [number, number, number][] = [];
    const down = d.of([0, 1, 2]);
    // 0 只上、1 上完再下、2 高台往下
    const tops = down === 0 ? Array.from({ length: n }, (_, i) => i + 1) : down === 1 ? [1, 2, 3, 2, 1] : [1.6, 3, 2.2, 1.4, 0.7];
    for (const t of tops) {
      steps.push([x, Math.round(pit ? t * rise - 20 : 50 + t * rise), d.int(150, 210)]);
      x += steps[steps.length - 1][2] + d.int(30, 85);
    }
    d.platforms.push(...steps);
    const top = steps.reduce((a, b) => (b[1] > a[1] ? b : a));
    d.food.push({ shape: d.shape(['thick', 'band', 'bricks']), from: top[0], to: top[0] + top[2], h: top[1] + 76 });
    if (pit) {
      d.pits.push([270, x - 300]);
      d.main(d.over(top));
    } else {
      d.fill(410, x - 60, UNDER);
      d.fork([d.under(top)], steps.slice(1).map((s) => d.over(s)));
    }
    return d.done('stairs', x);
  },

  /** 高空長跳：幾塊隔很遠的板子要二段跳，掉下來就接著跑地面 */
  highroad: (d) => {
    let x = 240;
    const boards: [number, number, number][] = [[x, d.int(95, 120), 170]];
    x += 170 + d.int(60, 120);
    for (let i = 0, n = d.int(3, 4); i < n; i++) {
      boards.push([x, d.int(185, 215), d.int(180, 260)]);
      x += boards[i + 1][2] + d.int(110, 165);
    }
    d.platforms.push(...boards);
    d.fill(420, x - 200, UNDER);
    d.fork(boards.slice(1).map((b) => d.under(b)), boards.slice(1).map((b) => d.over(b)), 'bigCoin');
    return d.done('highroad', x - 100);
  },

  /** 垂吊隧道：蹲著穿過一排又一排，中間突然要跳 */
  pillars: (d) => {
    let x = d.int(210, 240);
    for (let i = 0, n = d.int(2, 3 + Math.min(1.6, d.hard)); i < n; i++) {
      const count = d.int(2, 4 + 2 * Math.min(1.6, d.hard));
      const gap = d.int(76, 96);
      for (let k = 0; k < count; k++) d.obstacles.push(['hang', x + k * gap]);
      x += (count - 1) * gap + d.int(225, 250);
      if (i === n - 1) break;
      const kind = d.of(['low', 'pit', 'pop', 'low2'] as const);
      if (kind === 'pit') {
        const w = d.int(130, 170);
        d.pits.push([x - 40, w]);
        x += w - 40;
      } else {
        d.obstacles.push([kind === 'low2' ? 'low' : kind, x]);
        if (kind === 'low2') d.obstacles.push(['low', x += 55]);
      }
      x += d.int(215, 240);
    }
    return d.done('pillars', x - 200);
  },

  /** 空中一大群擋在中間：從底下鑽，或跳上高處越過去 */
  cloudbank: (d) => {
    let x = d.int(420, 460);
    const step: [number, number, number] = [x - 200, d.int(95, 115), 150];
    const boards: [number, number, number][] = [];
    d.platforms.push(step);
    for (let i = 0, n = d.int(2, 3); i < n; i++) {
      const count = d.int(3, 5);
      for (let k = 0; k < count; k++) d.obstacles.push(['bob', x + 40 + k * 66, 20 + (k % 2) * 22]);
      boards.push([x - 10, d.int(208, 222), count * 66 + 60]);
      x += count * 66 + d.int(120, 170);
      if (i < n - 1 && d.chance(0.4 + d.hard * 0.4)) {
        d.obstacles.push(['pop', x + 60]);
        x += 230;
      }
    }
    d.platforms.push(...boards);
    d.fork(boards.map((b) => d.under(b)), boards.map((b) => d.over(b)), 'bigCoin');
    return d.done('cloudbank', x - 40);
  },

  /** 走近才從坑裡升起的平台 */
  rise: (d) => {
    let x = 285;
    let h = d.int(35, 80);
    const n = d.int(2, 4 + Math.min(1.6, d.hard));
    for (let i = 0; i < n; i++) {
      const w = d.int(150, 250);
      d.platforms.push([x, h, w]);
      if (d.chance(0.45)) d.mass(x, x + w, h + 150, ['band', 'thick', 'line', 'bricks']);
      x += w + d.int(105, 160);
      h = Math.max(30, Math.min(150, h + d.of([-55, -30, 40, 65])));
    }
    d.pits.push([262, x - 262 - 95]);
    return d.done('rise', x - 95, { rise: 'up' });
  },

  /** 底下整排過不去，走近才落下的板子是唯一的路 */
  fall: (d) => {
    let x = 300;
    const start = x;
    const via: Via[] = [];
    for (let i = 0, n = d.int(1, 2 + Math.min(1.6, d.hard)); i < n; i++) {
      const board: [number, number, number] = [x, d.int(108, 122) + (i % 2) * d.of([0, 45, 70]), d.int(330, 520)];
      d.platforms.push(board);
      d.mass(x + 30, x + board[2] - 20, board[1] + 38, [...ROWS, 'bricks'], true);
      if (board[2] > 430 && d.chance(d.hard * 0.6)) d.obstacles.push(['low', x + 290, board[1]]);
      via.push(d.over(board, 0.3));
      x += board[2] + d.int(70, 110);
    }
    const kind = d.of(['low', 'pop', 'walk'] as const);
    for (let o = start + 140; o < x - 130; o += 62) d.obstacles.push([kind, o]);
    d.main(...via);
    return d.done('fall', x - 40, { rise: 'down' });
  },

  /** 一座一座的高障礙，食物順著跳躍排成山，中間空檔塞滿 */
  ridge: (d) => {
    let x = d.int(250, 280);
    for (let i = 0, n = d.int(2, 3 + Math.min(1.6, d.hard)); i < n; i++) {
      const kind = d.of(['stack', 'tall', 'triple', 'roll'] as const);
      if (kind === 'triple') [0, 55, 110].forEach((o) => d.obstacles.push([d.hard > 0.6 ? 'pop' : 'low', x + o]));
      else d.obstacles.push([kind, x]);
      x += (kind === 'triple' ? 110 : 0) + d.int(430, 500);
    }
    return d.done('ridge', x - 210);
  },

  /** 道具牆：上下都封死，要先吃到前面的道具才衝得過去 */
  gate: (d) => {
    const kind = d.of(['giant', 'dash'] as const);
    let x = d.int(300, 360);
    let h = 0;
    const how = d.of(['low', 'pit', 'high', 'stack', 'board'] as const);
    if (how === 'low') { d.obstacles.push(['low', x]); h = 180; }
    if (how === 'stack') { d.obstacles.push(['stack', x += 40]); h = 325; }
    if (how === 'pit') { d.pits.push([x - 85, 170]); h = 175; }
    if (how === 'high') h = 330;
    if (how === 'board') { d.platforms.push([x - 80, 110, 220]); x += 60; h = 230; }
    const first = x + d.int(500, 580);
    const walls = Array.from({ length: d.int(3, 5) }, (_, i) => first + i * d.int(105, 125)).sort((a, b) => a - b);
    const end = walls[walls.length - 1] + d.int(260, 420);
    d.mass(first - 110, end, 36, [...BLOCKS, 'thick'], true);
    d.main({ x, min: h - 88, max: h });
    return d.done('gate', end, { key: { x, h, kind }, walls });
  },

  /** 一連串食物圖案，幾乎沒有障礙 */
  gallery: (d) => {
    let x = 175;
    let last = '';
    for (let i = 0, n = d.int(3, 4); i < n; i++) {
      const name = d.of(PICTURES.filter((p) => p !== last));
      last = name;
      const w = SHAPES[name][0].length * CELL.w;
      d.food.push({ shape: SHAPES[name], from: x, to: x + w, h: d.of([36, 36, 74, 112]), full: true });
      x += w + d.int(30, 80);
    }
    return d.done('gallery', x - 60);
  },

  /** 上下好幾大片，中間穿插小障礙或板子 */
  buffet: (d) => {
    let x = 175;
    for (let i = 0, n = d.int(2, 3); i < n; i++) {
      const w = d.int(380, 560);
      const kind = d.of(['big', 'two', 'board', 'pit'] as const);
      if (kind === 'big') d.mass(x, x + w, 36, BLOCKS, true);
      if (kind === 'two') {
        d.mass(x, x + w, 36, ['line', 'band'], true);
        d.mass(x, x + w, 206, ['band', 'thick', 'dots']);
      }
      if (kind === 'board') {
        d.platforms.push([x + 40, 125, w - 60]);
        d.mass(x, x + w, 36, ['line'], true);
        d.mass(x + 50, x + w - 30, 163, ['thick', 'bricks', 'band']);
      }
      if (kind === 'pit') {
        d.pits.push([x + w / 2 - 80, 160]);
        d.mass(x, x + w, 120, ['thick', 'bricks', 'wave'], true);
      }
      x += w + 25;
    }
    return d.done('buffet', x);
  },
} satisfies Record<string, Builder>;

export type BuilderId = keyof typeof BUILDERS;

/** 每種地形出哪些路段 */
export const STYLES: Record<Style, readonly BuilderId[]> = {
  isles: ['isles', 'posts', 'bridge', 'rise'],
  decks: ['deck', 'triple', 'hill', 'weave'],
  stairs: ['stairs', 'highroad', 'hill', 'fall'],
  tunnel: ['pillars', 'cloudbank', 'weave', 'bridge'],
  sky: ['rise', 'highroad', 'posts', 'cloudbank'],
  spikes: ['ridge', 'pillars', 'isles', 'fall'],
  storm: ['combo', 'deck', 'ridge', 'highroad'],
};
/** 有岔路可以選的路段 */
export const FORKS: readonly BuilderId[] = ['deck', 'triple', 'hill', 'highroad', 'cloudbank', 'stairs'];
export const FEASTS: readonly BuilderId[] = ['gallery', 'buffet'];

/** hard：0 剛開始、1 全部難度、再往上是後期 */
export const makeStage = (id: BuilderId, rng: Rng, hard: number, weights: Weights, accent = 0): Pattern => (BUILDERS[id] as Builder)(new Draft(rng, hard, weights, accent));
