import type { Power } from './items';
import type { MapId } from './maps';
import type { ObstacleKind } from './obstacles';
import type { Pattern } from './patterns';
import { pick, type Rng } from './rng';
import { Draft, type BuilderId } from './stages';
import type { TrailId } from './trails';

/**
 * 每張地圖怎麼跑。一張地圖大部分時間都是同一種主要跑法（全程浮島、全程洞頂、障礙地獄……），
 * 障礙的種類、疏密、節奏也各自固定，所以換一張地圖就要換一種玩法，不只是換背景。
 *
 * 尺寸單位和 stages.ts 相同（基礎速度下的距離）。走不走得通一樣由 route.ts 確認。
 */

type Act = 'jump' | 'duck' | 'double';
/** 一個動作要躲的一組東西，x 從左端算起 */
interface Block { act: Act; w: number; put: readonly (readonly [ObstacleKind, number, number?])[]; pit?: number; /** 坑從哪裡開始 */ pitAt?: number }
type Make = (g: Rng, hard: number) => Block;

const int = (g: Rng, a: number, b: number): number => Math.round(a + g() * (b - a));
const line = (act: Act, kind: ObstacleKind, n: number, gap = 0): Block => ({ act, w: (n - 1) * gap, put: Array.from({ length: n }, (_, i) => [kind, i * gap] as const) });
/** 一排的數量，越難越長 */
const grow = (g: Rng, hard: number, a: number, b: number): number => int(g, a, b + Math.min(2, hard));

const BLOCKS = {
  low: () => line('jump', 'low', 1),
  low2: () => line('jump', 'low', 2, 54),
  low3: () => line('jump', 'low', 3, 54),
  pop: () => line('jump', 'pop', 1),
  pop2: () => line('jump', 'pop', 2, 53),
  pop3: () => line('jump', 'pop', 3, 52),
  drop: () => line('jump', 'drop', 1),
  drop2: () => line('jump', 'drop', 2, 54),
  bob: () => line('jump', 'bob', 1),
  walk: () => line('jump', 'walk', 1),
  walk2: () => line('jump', 'walk', 2, 54),
  dart: () => line('jump', 'dart', 1),
  dart2: () => line('jump', 'dart', 2, 54),
  roll: () => line('jump', 'roll', 1),
  tall: () => line('jump', 'tall', 1),
  pit: (g) => ({ act: 'jump', w: 0, put: [], pit: int(g, 125, 170) }),
  /** 上下夾住的縫，只能小跳 */
  slit: () => ({ act: 'jump', w: 0, put: [['low', 0], ['ceil', 0]] }),
  slitpop: () => ({ act: 'jump', w: 0, put: [['pop', 0], ['ceil', 0]] }),
  /** 坑上還有尖刺 */
  slitpit: (g) => { const pit = int(g, 125, 150); return { act: 'jump', w: 0, put: [['ceil', pit / 2]], pit }; },
  /** 腳下一顆、頭上一排，從中間跳過去 */
  cross: () => ({ act: 'jump', w: 0, put: [['dart', 0], ['arrow', -58, 205], ['arrow', 0, 215], ['arrow', 58, 205]] }),
  /** 坑的對岸馬上又有東西冒出來，要一次跳過 */
  firepit: (g) => { const pit = int(g, 100, 122); return { act: 'jump', w: pit + 36, put: [['pop', pit + 36]], pit }; },
  /** 腳下兩個、頭上一排尖刺 */
  jaws: () => ({ act: 'jump', w: 54, put: [['low', 0], ['low', 54], ['ceil', -34], ['ceil', 27], ['ceil', 88]] }),
  /** 地上走一群、天上飛一群 */
  mob: () => ({ act: 'jump', w: 54, put: [['walk', 0], ['walk', 54], ['arrow', -40, 205], ['arrow', 27, 218], ['arrow', 94, 205]] }),
  /** 一整排小東西，單跳跨不過去，要二段跳飛越 */
  rank: () => line('double', 'low', 5, 54),
  legion: () => line('double', 'walk', 5, 54),
  lava: () => line('double', 'pop', 5, 54),
  /** 坑的兩邊各站一個，要二段跳一次飛過 */
  moat: (g) => { const pit = int(g, 110, 130); return { act: 'double', w: pit + 84, put: [['low', 0], ['low', pit + 84]], pit, pitAt: 42 }; },
  hang1: () => line('duck', 'hang', 1),
  shot: () => line('duck', 'arrow', 1),
  hang: (g, k) => line('duck', 'hang', grow(g, k, 1, 3), 80),
  curtain: (g, k) => line('duck', 'hang', grow(g, k, 6, 9), 74),
  arrow: (g, k) => line('duck', 'arrow', grow(g, k, 2, 3), 68),
  volley: (g, k) => line('duck', 'arrow', grow(g, k, 4, 7), 66),
  fly: () => line('duck', 'fly', 1),
  fly2: () => line('duck', 'fly', 2, 62),
  stack: () => line('double', 'stack', 1),
  gulf: (g) => ({ act: 'double', w: 0, put: [], pit: int(g, 285, 330) }),
} satisfies Record<string, Make>;
export type BlockId = keyof typeof BLOCKS;

/** 上一個動作的結尾到下一個動作的開頭，最少要多遠才來得及（最高速時）；疏密倍率 1 就是剛剛好 */
const NEED: Record<Act, Record<Act, number>> = {
  jump: { jump: 305, duck: 198, double: 395 },
  duck: { jump: 155, duck: 118, double: 265 },
  double: { jump: 405, duck: 295, double: 490 },
};

/** 這一段要用的障礙與疏密；tight 1 是剛好來得及，越大越鬆 */
type Riff = readonly BlockId[];
export interface Kit { blocks: readonly BlockId[]; /** 編好的組合：整組照順序出完再換下一組；沒寫就一個一個隨機抽 */ riffs?: readonly Riff[]; tight: number; /** 跳完接蹲、蹲完接跳的機率；沒寫就完全隨機 */ swap?: number }

/** 比較高的東西要早點跳、晚點落地，前後多留一點 */
const extra = (b: Block): number => (b.put.some(([kind]) => kind === 'pop' || kind === 'tall' || kind === 'roll') ? 18 : 0);
const isJump = (b: Block): boolean => b.act !== 'duck';
const kindOf = (id: BlockId): Act => (BLOCKS[id] as Make)(() => 0, 0).act;
/** 從 from 到 to 連續排障礙，回傳最後一個的結尾 */
function string(d: Draft, from: number, to: number, { blocks, tight, swap = 0, riffs }: Kit, up = 0): number {
  let x = from;
  let end = from;
  const used: BlockId[] = [];
  let riff: Riff = [];
  let next: BlockId[] = [];
  let before: Block | null = null;
  for (;;) {
    if (riffs && !next.length) next = [...(riff = pick(d.g, riffs.filter((r) => r !== riff)))];
    // 同一種最多連續兩次
    const tired = used.length > 1 && used[used.length - 1] === used[used.length - 2] ? used[used.length - 1] : null;
    const last = before;
    const turn = last && swap && d.chance(swap) ? blocks.filter((b) => b !== tired && (kindOf(b) === 'duck') !== (last.act === 'duck')) : [];
    const id: BlockId = next.shift() ?? pick(d.g, turn.length ? turn : blocks.some((b) => b !== tired) ? blocks.filter((b) => b !== tired) : blocks);
    const block: Block = (BLOCKS[id] as Make)(d.g, d.hard);
    const w = Math.max(block.pit ?? 0, block.w);
    if (!before && block.act === 'double') x += 50;
    if (before) {
      // 跳過一整排時，弧頂對著中間，所以寬的前後可以接近一點
      const reach = (isJump(before) ? Math.max(before.pit ?? 0, before.w) : 0) + (isJump(block) ? w : 0);
      x = end + (NEED[before.act][block.act] - reach * 0.4 + extra(before) + extra(block)) * tight + d.g() * 40 * tight;
    }
    x = Math.round(x);
    // 二段跳跳得遠，結尾多留一點落地的地方
    if (x + w > to) return end + (before?.act === 'double' ? 60 : 0);
    if (block.act === 'double') d.solo.push([x, x + w]);
    if (block.pit) d.pits.push([x + (block.pitAt ?? 0), block.pit]);
    block.put.forEach(([kind, dx, h = 0]) => d.put(kind, x + dx, up + h));
    end = x + w;
    used.push(id);
    before = block;
  }
}

type Span = readonly [number, number];
/** 一種跑法：每次呼叫產生一長段 */
type Play = (d: Draft, kit: Kit) => Pattern;
/** 起點與結尾，前後兩段才接得起來 */
const START = 175;
const long = (d: Draft, a: number, b: number): number => d.int(a, b) + Math.round(350 * Math.min(1.5, d.hard));

/** 平地上障礙一個接一個，沒有平台也沒有休息 */
const gauntlet = (size: Span = [1300, 1700]): Play => (d, kit) => {
  const end = string(d, START, long(d, ...size), kit);
  // 有空檔的地方，上面多一條路
  if (d.chance(0.75)) shelves(d, 330, end);
  return d.done('gauntlet', end, { loose: true });
};

/** 大片食物之間偶爾一個障礙 */
const picnic: Play = (d, kit) => {
  let x = 175;
  const n = d.int(3, 4);
  for (let i = 0; i < n; i++) {
    // 越後面食物越短、障礙越近
    const w = Math.round(d.int(300, 460) * Math.min(1, kit.tight / 1.6));
    const kind = d.int(0, 3);
    if (kind === 1) {
      d.platforms.push([x + 30, 120, w - 40]);
      d.mass(x + 30, x + w - 20, 158, ['thick', 'bricks', 'band']);
    }
    d.mass(x, x + w, 36, kind === 1 ? ['line'] : ['thick', 'columns', 'checks', 'zigzag', 'bricks', 'chevron', 'rings'], true);
    if (kind === 2) d.mass(x, x + w, 210, ['band', 'line', 'dots']);
    x += w;
    if (i === n - 1) break;
    // 從板子上跑下來要先落地，才來得及蹲
    const room = kind === 1 ? 240 : 150;
    x = string(d, x + room, x + room + 270, kit) + 165;
  }
  return d.done('picnic', x);
};

/** 整段沒有地面，只有一塊一塊的板子 */
interface Isles { h: Span; w: Span; gap: Span; n: Span; shape: 'wave' | 'zig' | 'climb' | 'rand'; rise?: 'up' | 'down'; roof?: boolean; treat?: boolean }
const isles = (o: Isles): Play => (d) => {
  const n = d.n(...o.n);
  const turn = d.int(0, 6);
  const [low, high] = o.h;
  const mid = (low + high) / 2;
  let x = 255;
  const list = Array.from({ length: n }, (_, i): [number, number, number] => {
    const t = { wave: Math.sin((i + turn) * 0.95), zig: (i + turn) % 2 ? 1 : -1, climb: 1 - Math.abs(((i + turn) % 6) - 3) / 1.5, rand: d.g() * 2 - 1 }[o.shape];
    const board: [number, number, number] = [x, Math.round(mid + ((high - low) / 2) * t), d.int(...o.w)];
    x += board[2] + d.int(...o.gap);
    return board;
  });
  const end = list[n - 1][0] + list[n - 1][2];
  d.platforms.push(...list);
  d.pits.push([list[0][0] + 20, end - list[0][0] - 45]);
  if (o.roof) list.slice(1).forEach(([at], i) => d.put('ceil', at - 52, Math.max(0, list[i][1] + 14)));
  if (o.treat) list.forEach(([at, h, w], i) => i % 3 === 1 && d.mass(at, at + w, h + 38, ['line', 'band', 'thick'], true));
  return d.done('isles2', end, o.rise ? { rise: o.rise } : {});
};

/** 樓層：地面、二樓、（三樓），一路都能選要跑哪一層 */
const storeys = (floors: 2 | 3, board: Span = [420, 620], gap: Span = [80, 125]): Play => (d, kit) => {
  const h = d.int(174, 184);
  d.platforms.push([235, d.int(82, 90), 135]);
  let x = 392;
  const first = Array.from({ length: d.n(2, 3) }, (): [number, number, number] => {
    const b: [number, number, number] = [x, h, d.int(...board)];
    x += b[2] + d.int(...gap);
    return b;
  });
  const end = first[first.length - 1][0] + first[first.length - 1][2];
  string(d, 480, end - 60, kit);
  const second = floors === 2 ? [] : first.map(([a, , w]): [number, number, number] => [a + d.int(150, 190), h + d.int(108, 116), w - d.int(190, 240)]);
  // 沒有三樓的地方，二樓也有東西要躲
  if (floors === 2) first.forEach(([a, , w]) => { if (w > 330 && d.chance(0.35 + d.hard * 0.4)) d.above(d.of(['low', 'pop', 'walk'] as const), a + Math.round(w * 0.58), h); });
  d.platforms.push(...first, ...second);
  const ground = first.map((b) => d.under(b));
  const middle = first.map((b) => d.over(b, 0.25));
  if (floors === 2) d.fork(ground, middle, 'bigCoin');
  else d.lanes = [{ via: middle.map((v, i) => ({ ...v, max: second[i][1] - 8 })) }, { via: ground, treats: 'oooc' }, { via: second.map((b) => d.over(b, 0.5)), treats: 'oc', prize: 'bigCoin' }];
  return d.done('storeys', end + 30);
};

/** 頭上一路都是尖刺，只能小跳；二段跳會撞到 */
const cave = (size: Span = [1150, 1500]): Play => (d, kit) => {
  const end = string(d, 210, long(d, ...size), kit);
  for (let x = 130; x < end + 130; x += 112) d.put('ceil', x);
  return d.done('cave', end + 30);
};

/** 走在高低起伏的屋脊上，底下整片過不去 */
const ridgeline = (rise: Span, w: Span, n: Span, below: ObstacleKind, guards: readonly ObstacleKind[] = []): Play => (d) => {
  const step = d.int(...rise);
  const count = d.n(...n);
  const turn = d.int(0, 1);
  let x = 245;
  const list = Array.from({ length: count }, (_, i): [number, number, number] => {
    // 1 2 3 2 1 2 3……來回上下
    const t = [1, 2, 3, 2][(i + (i ? turn : 0)) % 4];
    const wide = guards.length > 0 && i > 0 && i % 2 === 0;
    const b: [number, number, number] = [x, 28 + t * step, wide ? d.int(390, 440) : d.int(...w)];
    if (wide) d.put(d.of(guards), x + 245, b[1]);
    x += b[2] + d.int(6, 30);
    return b;
  });
  const end = x - 20;
  d.platforms.push(...list);
  for (let o = 420; o < end - 190; o += 62) d.put(below, o);
  d.main(...list.map((b) => d.over(b)));
  return d.done('ridgeline', end + 30);
};

/** 很長的橋，橋面上一路都是障礙；踩空就掉下去 */
const bridge = (w: Span, gap: Span, h: Span = [40, 75]): Play => (d, kit) => {
  let x = 250;
  const up = d.int(...h);
  const list = Array.from({ length: 2 }, (_, i): [number, number, number] => {
    const b: [number, number, number] = [x, up + (i ? d.int(-10, 25) : 0), d.int(...w) + Math.round(150 * Math.min(1.4, d.hard))];
    // 從前一段橋晚一點起跳，落地後也要來得及躲第一個
    const last = string(d, x + (i ? 285 : 215), x + b[2] - 205, kit, b[1]);
    b[2] = Math.max(330, last - x + 205);
    x += b[2] + d.int(...gap);
    return b;
  });
  const end = list[1][0] + list[1][2];
  d.platforms.push(...list);
  d.pits.push([270, end - 295]);
  return d.done('bridge2', end);
};

/** 地面滿是坑，每塊地只夠落腳 */
const holes = (w: Span): Play => (d, kit) => {
  let x = 200;
  for (let i = 0, n = d.n(4, 6); i < n; i++) {
    const pit = d.int(...w);
    d.pits.push([x, pit]);
    x += pit;
    if (i === n - 1) break;
    if (i % 3 === 2) x = string(d, x + 235, x + 420, kit) + 235;
    else x += Math.round((318 - pit * 0.95) * Math.min(1.25, kit.tight));
  }
  return d.done('holes', x + 20);
};

/** 一座座高牆，幾乎每個都要二段跳 */
const walls: Play = (d, kit) => {
  const end = string(d, 265, long(d, 1700, 2100), kit);
  const top = d.obstacles.filter(([kind]) => kind === 'stack');
  top.forEach(([, x], i) => i && d.mass(top[i - 1][1] + 190, x - 190, 36, ['line', 'band'], false));
  return d.done('walls', end + 70);
};

/** 固定拍子：每一格距離完全相同，J 跳、D 蹲、. 休息，同一小節重複好幾次。連續兩個 J 之間要隔一格 */
const beat = (bars: readonly string[]): Play => (d, kit) => {
  const unit = 200 * kit.tight * (1 + d.g() * 0.06);
  const bar = d.of(bars);
  const choose = (act: Act): BlockId => pick(d.g, kit.blocks.filter((b) => kindOf(b) === act));
  const looks: Record<string, BlockId> = { J: choose('jump'), D: choose('duck') };
  const loops = Math.max(2, Math.round(long(d, 1400, 1800) / (unit * bar.length)));
  [...bar.repeat(loops)].forEach((c, i) => {
    // 蹲的東西一拍只放一個，才不會佔到下一拍
    if (c !== '.') (BLOCKS[looks[c]] as Make)(d.g, 0).put.slice(0, c === 'D' ? 1 : undefined).forEach(([kind, dx, h = 0]) => d.put(kind, Math.round(230 + i * unit + dx), h));
  });
  return d.done('beat2', 230 + (bar.length * loops - 1) * unit + 20);
};

/** 上面一條斷斷續續的高空路，底下障礙很密：選上面比較難踩，選下面比較忙 */
const overpass = (w: Span, gap: Span): Play => (d, kit) => {
  const h = d.int(182, 205);
  const list: [number, number, number][] = [[235, d.int(86, 96), 150]];
  let x = 420;
  for (let i = 0, n = d.n(3, 5); i < n; i++) {
    list.push([x, h + (i % 2) * d.int(0, 24), d.int(...w)]);
    x += list[i + 1][2] + d.int(...gap);
  }
  const end = list[list.length - 1][0] + list[list.length - 1][2];
  d.platforms.push(...list);
  string(d, 500, end - 30, kit);
  d.fork(list.slice(1).map((b) => d.under(b)), list.slice(1).map((b) => d.over(b)), 'bigCoin');
  return d.done('overpass', end + 60);
};

/** 深坑上的兩層路：下層寬、上層短，掉下來就接著跑下層 */
const twin: Play = (d, kit) => {
  const low = d.boards(255, Array.from({ length: d.n(4, 5) }, (_, i) => [i ? d.int(110, 140) : 0, d.int(35, 55), d.int(240, 300)] as const));
  const high = d.boards(255 + 270, Array.from({ length: low.length - 2 }, (_, i) => [i ? d.int(130, 170) : 0, d.int(208, 222), d.int(210, 260)] as const));
  const end = low[low.length - 1][0] + low[low.length - 1][2];
  d.pits.push([275, end - 300]);
  // 上層從一開始就要跳上去；下層寬一點的板子中間有東西要躲，用這張地圖自己的障礙
  const guards = (['dart', 'bob', 'low'] as const).filter((k) => kit.blocks.includes(k));
  if (kit.tight < 1.3) low.slice(1, -1).forEach((b) => { if (b[2] > 285) d.put(d.of(guards.length ? guards : ['low'] as const), b[0] + b[2] / 2, b[1]); });
  d.fork(high.map((b) => d.under(b)), high.map((b) => d.over(b)), 'bigCoin');
  return d.done('twin', end + 20);
};

/** 上面沒有垂掛物、尖刺的空檔，架一塊高處的板子：要二段跳才上得去，底下照跑 */
const shelves = (d: Draft, from: number, to: number, most = 2): void => {
  const walls = [...d.solo, ...d.obstacles.filter(([kind, , up = 0]) => up > 60 || ['hang', 'ceil', 'arrow', 'fly'].includes(kind)).map(([, x]) => [x, x] as const), [to, to] as const].sort((a, b) => a[0] - b[0]);
  const spans: [number, number][] = [];
  let open = from;
  for (const [a, b] of walls) {
    if (a - 95 - open > 250) spans.push([open, a - 95]);
    // 從垂掛物底下出來，要先站起來才跳得上去
    open = Math.max(open, b + 190);
  }
  const boards: [number, number, number][] = [];
  for (const [a, b] of spans) {
    if (boards.length === most) break;
    const last = boards[boards.length - 1];
    if (last && a < last[0] + last[2] + 420) continue;
    const w = Math.min(b - a, d.int(300, 460));
    boards.push([Math.round(a + d.g() * (b - a - w)), d.int(186, 212), w]);
  }
  if (!boards.length) return;
  d.platforms.push(...boards);
  // 下面那條整段都留在板子底下
  d.lanes = [{ via: boards.flatMap((b) => [0.05, 0.5, 0.97].map((at) => d.under(b, at))) }, { via: boards.map((b) => d.over(b)), treats: 'oocoB', prize: 'bigCoin' }];
};

type Board = [number, number, number];
/** 長板子一塊接一塊：上面一路跳、底下一路蹲，兩條路要的動作完全不同 */
const tunnel = (w: Span, n: Span): Play => (d) => {
  const h = d.int(112, 124);
  const list = d.boards(250, Array.from({ length: d.n(...n) }, (_, i) => [i ? d.int(70, 110) : 0, h + (i % 2) * d.int(0, 18), d.int(...w)] as const));
  const end = list[list.length - 1][0] + list[list.length - 1][2];
  list.forEach(([x, up, width], i) => {
    for (let o = x + (i ? 250 : 270); o < x + width - 180; o += d.int(300, 335)) d.put(d.of(['low', 'pop', 'walk'] as const), o, up);
  });
  let x = 400;
  while (x < end - 120) {
    const k = d.int(2, 4);
    d.row('arrow', x, k, 68);
    x += (k - 1) * 68 + d.int(165, 215);
  }
  d.fork(list.map((b) => d.under(b)), list.map((b) => d.over(b, 0.35)), 'bigCoin');
  return d.done('tunnel', end + 30);
};

/** 天空小島：先上矮板，再一路二段跳到很高的小板子；底下是這張地圖自己的障礙 */
const skyway = (w: Span, gap: Span): Play => (d, kit) => {
  const list: Board[] = [[235, d.int(90, 102), 165]];
  let x = 235 + 165 + d.int(45, 75);
  for (let i = 0, n = d.n(4, 5); i < n; i++) {
    const b: Board = [x, Math.min(275, 205 + i * 26 - (i % 3 === 2 ? 40 : 0)), d.int(...w)];
    list.push(b);
    x += b[2] + d.int(...gap);
  }
  const top = list.slice(1);
  const end = top[top.length - 1][0] + top[top.length - 1][2];
  d.platforms.push(...list);
  string(d, 500, end - 30, kit);
  d.lanes = [{ via: top.map((b) => d.under(b)) }, { via: top.map((b) => d.over(b)), treats: 'oc', prize: 'bigCoin' }];
  return d.done('skyway', end + 40);
};

/** 深坑上兩種跳法：下面很多小石頭一直跳，上面幾塊大板子隔很遠要二段跳 */
const stones: Play = (d) => {
  const low = d.boards(255, Array.from({ length: d.n(6, 7) }, (_, i) => [i ? d.int(98, 122) : 0, d.int(25, 60), d.int(138, 168)] as const));
  const end = low[low.length - 1][0] + low[low.length - 1][2];
  const high: Board[] = [];
  for (let x = low[1][0] + 30; x + 190 < end - 60;) {
    const b: Board = [x, d.int(206, 226), d.int(190, 240)];
    high.push(b);
    x += b[2] + d.int(200, 240);
  }
  d.platforms.push(...high);
  d.pits.push([275, end - 300]);
  d.fork(high.map((b) => d.under(b)), high.map((b) => d.over(b)), 'bigCoin');
  return d.done('stones', end + 20);
};

/** 一階一階爬到最高，上面有障礙也有一大片食物；沒爬上去就在底下一路躲 */
const ascent = (w: Span): Play => (d, kit) => {
  const steps = d.boards(235, [[0, d.int(84, 94), 165], [d.int(20, 50), d.int(174, 186), 185], [d.int(25, 55), d.int(262, 276), d.int(...w)]]);
  const [x, h, width] = steps[2];
  for (let o = x + 270; o < x + width - 190; o += d.int(310, 350)) d.put(d.of(['low', 'walk', 'pop'] as const), o, h);
  const end = x + width;
  string(d, 480, end - 40, kit);
  d.mass(x + 30, end - 30, h + 104, ['line', 'dots']);
  d.fork([{ x: steps[1][0] + 90, max: steps[1][1] - 8 }, { x: x + width / 2, max: h - 8 }], [d.over(steps[1]), d.over(steps[2], 0.4)], 'bigCoin');
  return d.done('ascent', end + 40);
};

/** 深坑上三層板子：最下面有敵人、中間普通、最上面又短又遠 */
const trio: Play = (d, kit) => {
  const low = d.boards(255, Array.from({ length: d.n(4, 5) }, (_, i) => [i ? d.int(105, 135) : 0, d.int(20, 36), d.int(290, 335)] as const));
  const end = low[low.length - 1][0] + low[low.length - 1][2];
  const span = (from: number, to: number, h: Span, w: Span, gap: Span): Board[] => {
    const list: Board[] = [];
    for (let x = from; x + w[0] < to;) {
      const b: Board = [x, d.int(...h), Math.min(to - x, d.int(...w))];
      list.push(b);
      x += b[2] + d.int(...gap);
    }
    d.platforms.push(...list);
    return list;
  };
  const mid = span(525, end - 60, [206, 214], [230, 290], [120, 155]);
  const top = span(mid[0][0] + 250, end - 120, [298, 306], [190, 240], [140, 175]);
  d.pits.push([275, end - 300]);
  const guards = (['dart', 'bob', 'walk', 'low'] as const).filter((k) => kit.blocks.includes(k));
  low.slice(1, -1).forEach((b) => { if (b[2] > 310) d.put(d.of(guards.length ? guards : ['low'] as const), b[0] + b[2] / 2, b[1]); });
  d.lanes = [{ via: mid.map((b) => d.under(b)) }, { via: mid.map((b) => d.over(b, 0.3)), treats: 'ooc' }, ...(top.length ? [{ via: top.map((b) => d.over(b)), treats: 'oc', prize: 'bigCoin' as const }] : [])];
  return d.done('trio', end + 20);
};

/** 高空路要走近才出現：第一次來不及反應，記得位置就能提早跳 */
const sudden = (rise: 'up' | 'down', w: Span, gap: Span): Play => (d, kit) => ({ ...overpass(w, gap)(d, kit), id: 'sudden', rise });

export interface Course {
  /** 玩法，四個字左右，顯示在選圖畫面 */
  play: string;
  /** 段落順序：M 主要跑法、N 第二種、S 專屬路段、y 岔路、x 共用地形、f 整片食物、g 道具牆 */
  script: string;
  main: Play;
  side: Play;
  /** 岔路的樣子，輪流出現；底下用這張地圖自己的障礙 */
  forks: readonly Play[];
  /** 食物沿著路線怎麼排，一段換一種 */
  trails: readonly TrailId[];
  blocks: readonly BlockId[];
  /** 主要跑法的障礙組合，像一句一句編好的動作；沒寫就隨機排 */
  riffs?: readonly Riff[];
  /** 第二種跑法用的障礙；沒寫就和主要的一樣 */
  extra?: readonly BlockId[];
  /** 岔路底下用的障礙；沒寫就從主要的裡面挑矮的 */
  under?: readonly BlockId[];
  /** 障礙疏密：開頭、後期。1 是剛好來得及 */
  tight: Span;
  /** 跳和蹲交替得多勤 */
  swap?: number;
  /** 這張地圖比較常出現的道具，配合它的地形 */
  gifts: readonly Power[];
  /** 這張地圖會用到的共用地形 */
  shared?: readonly BuilderId[];
}

/** 越後面的地圖大致越難，但前面也有難圖 */
export const COURSES: Record<MapId, Course> = {
  cupcake: { play: '輕鬆野餐', script: 'MSyMfSxMyM', main: picnic, side: picnic, blocks: ['low', 'hang', 'low2'], tight: [1.6, 1.25], forks: [overpass([240, 320], [80, 120]), tunnel([480, 620], [2, 2]), storeys(3)], trails: ['line', 'band', 'zigzag', 'columns'], gifts: ['magnet', 'gold'], shared: ['hill', 'stairs'] },
  matcha: { play: '三層樹屋', script: 'MSMxMSMMf', main: storeys(3), side: storeys(3), blocks: ['low', 'arrow', 'walk'], tight: [1.5, 1.2], forks: [ascent([620, 820]), tunnel([460, 600], [2, 3]), skyway([190, 250], [70, 110])], trails: ['pairs', 'line', 'rainbow', 'steps'], gifts: ['magnet', 'gold'], shared: ['triple', 'deck'] },
  beach: { play: '跳島衝浪', script: 'MNMSyxSNMf', main: isles({ h: [25, 125], w: [150, 195], gap: [100, 130], n: [6, 8], shape: 'wave', treat: true }), side: holes([120, 165]), blocks: ['low', 'walk'], tight: [1.5, 1.2], forks: [twin, stones, trio], trails: ['rainbow', 'dashes', 'coins', 'line'], gifts: ['dash', 'gold'], shared: ['posts', 'isles'] },
  maple: { play: '連續高牆', script: 'MMSMxgySMN', main: walls, side: gauntlet(), blocks: ['stack', 'stack', 'tall', 'gulf'], under: ['roll', 'low', 'low2'], extra: ['roll', 'low', 'tall', 'hang'], tight: [1.25, 1.06], forks: [storeys(2), skyway([200, 260], [90, 130]), ascent([600, 760])], trails: ['crown', 'line', 'columns', 'beads'], gifts: ['giant', 'popper'], shared: ['ridge'] },
  snow: { play: '一路滑行', script: 'MMSyMSyfMx', main: gauntlet([1700, 2200]), side: gauntlet(), blocks: ['curtain', 'volley', 'curtain', 'low', 'pit'], tight: [1.4, 1.15], forks: [tunnel([560, 760], [2, 3]), overpass([220, 300], [90, 130]), sudden('down', [230, 300], [90, 120])], trails: ['dashes', 'band', 'gems', 'zigzag'], gifts: ['double', 'magnet'], shared: ['pillars'] },
  night: { play: '忽上忽下', script: 'MMSNMySMg', main: gauntlet(), side: overpass([190, 260], [95, 140]), blocks: ['bob', 'fly', 'tall', 'bob', 'fly2', 'stack'], extra: ['bob', 'pop'], tight: [1.3, 1.08], forks: [sudden('up', [210, 280], [95, 135]), storeys(3), trio], trails: ['zigzag', 'crown', 'beads', 'pairs'], gifts: ['popper', 'shield'] },
  jelly: { play: '低頂小跳', script: 'MSMMNySMf', main: cave(), side: isles({ h: [35, 75], w: [180, 230], gap: [105, 130], n: [4, 6], shape: 'rand', roof: true }), blocks: ['low', 'pit', 'pop', 'pit'], tight: [1.35, 1.12], forks: [trio, tunnel([440, 560], [2, 3]), stones], trails: ['rainbow', 'pairs', 'zigzag', 'gems'], gifts: ['shield', 'double'] },
  volcano: { play: '岩漿地獄', script: 'MMSyMfNMMyM', main: gauntlet([2000, 2500]), side: holes([125, 165]), blocks: ['firepit', 'hang1', 'lava', 'shot', 'firepit', 'pit', 'hang1', 'slitpop', 'lava'], riffs: [['firepit', 'firepit', 'hang1', 'lava'], ['hang1', 'pop2', 'hang1', 'pop2'], ['shot', 'firepit', 'slitpop', 'shot'], ['lava', 'hang1', 'hang1', 'firepit'], ['moat', 'shot', 'pit', 'hang1']], tight: [1.12, 1.02], swap: 0.85, forks: [sudden('up', [200, 270], [100, 140]), twin, ascent([560, 720])], trails: ['gems', 'crown', 'dashes', 'coins'], gifts: ['popper', 'giant'] },
  cloudcity: { play: '高空遠跳', script: 'MMSyNMSyMf', main: isles({ h: [40, 130], w: [200, 260], gap: [215, 260], n: [4, 6], shape: 'rand' }), side: isles({ h: [60, 250], w: [160, 200], gap: [55, 85], n: [6, 7], shape: 'climb', treat: true }), blocks: ['low'], tight: [1.4, 1.2], forks: [stones, trio, skyway([170, 220], [110, 150])], trails: ['rainbow', 'crown', 'line', 'coins'], gifts: ['dash', 'magnet'] },
  galaxy: { play: '流星彈幕', script: 'MMSyMfMyMSMg', main: gauntlet([1800, 2300]), side: gauntlet(), blocks: ['cross', 'volley', 'dart2', 'arrow', 'dart', 'cross'], riffs: [['cross', 'cross', 'shot', 'dart2'], ['volley', 'dart2', 'shot'], ['dart', 'shot', 'dart', 'shot', 'cross']], tight: [1.2, 1.05], swap: 0.5, forks: [skyway([180, 240], [100, 140]), sudden('down', [200, 270], [100, 140]), tunnel([460, 600], [2, 3])], trails: ['gems', 'rainbow', 'steps', 'dashes'], gifts: ['popper', 'shield'] },
  meadow: { play: '敵人大隊', script: 'MNMSyxfMNS', main: gauntlet(), side: picnic, blocks: ['walk', 'fly', 'walk2', 'fly2'], tight: [1.45, 1.15], forks: [overpass([230, 310], [85, 125]), ascent([620, 800]), tunnel([500, 660], [2, 3])], trails: ['columns', 'line', 'pairs', 'coins'], gifts: ['giant', 'popper'], shared: ['hill'] },
  desert: { play: '遍地流沙', script: 'MMSMySMNf', main: holes([130, 180]), side: ridgeline([58, 76], [150, 190], [7, 9], 'low'), blocks: ['pop', 'pop2'], tight: [1.3, 1.05], forks: [stones, sudden('up', [220, 290], [95, 130]), storeys(2)], trails: ['dashes', 'steps', 'crown', 'line'], gifts: ['dash', 'gold'] },
  onsen: { play: '跳蹲節拍', script: 'MMSyMNyMSf', main: beat(['JD', 'JDD', 'JDJDD']), side: bridge([620, 760], [115, 150], [70, 100]), blocks: ['low', 'hang'], tight: [1.3, 1.1], forks: [tunnel([460, 600], [3, 3]), storeys(3), overpass([210, 280], [95, 135])], trails: ['steps', 'beads', 'line', 'rainbow'], gifts: ['double', 'shield'] },
  mushroom: { play: '傘頂散步', script: 'MMSMxySNM', main: ridgeline([62, 82], [165, 215], [6, 8], 'bob', ['bob', 'low']), side: cave([1000, 1300]), blocks: ['bob', 'hang', 'low'], tight: [1.3, 1.1], forks: [ascent([640, 840]), trio, skyway([200, 260], [80, 120])], trails: ['pairs', 'zigzag', 'crown', 'band'], gifts: ['magnet', 'double'], shared: ['weave'] },
  toybox: { play: '玩具輸送帶', script: 'MNSxNySNg', main: bridge([700, 900], [110, 150]), side: isles({ h: [35, 150], w: [190, 260], gap: [95, 135], n: [5, 7], shape: 'rand', rise: 'down' }), blocks: ['drop', 'drop2', 'roll', 'low'], tight: [1.35, 1.12], forks: [twin, sudden('down', [220, 290], [95, 135]), storeys(2)], trails: ['beads', 'columns', 'coins', 'line'], gifts: ['dash', 'gold'], shared: ['fall'] },
  castle: { play: '機關長廊', script: 'MNSyMfMyMN', main: bridge([1150, 1450], [110, 150], [30, 60]), side: cave([1700, 2100]), blocks: ['jaws', 'hang1', 'low2', 'shot', 'slit', 'hang1', 'pop2', 'tall', 'shot'], riffs: [['hang1', 'low2', 'hang1', 'low2'], ['jaws', 'shot', 'slit', 'hang1'], ['hang1', 'low2', 'shot', 'tall'], ['slit', 'shot', 'slit', 'hang1'], ['pop2', 'hang1', 'shot', 'jaws']], extra: ['low2', 'shot', 'pop', 'hang1', 'pit'], tight: [1.13, 1.02], swap: 0.85, forks: [trio, tunnel([440, 580], [3, 3]), ascent([560, 700])], trails: ['gems', 'columns', 'dashes', 'crown'], gifts: ['popper', 'shield'] },
  bakery: { play: '連續彈跳', script: 'MMSxyMNSyf', main: gauntlet([1500, 1900]), side: storeys(2), blocks: ['pop3', 'pop', 'pop2', 'low3'], extra: ['pop', 'pop2'], tight: [1.2, 1.03], forks: [storeys(3), overpass([200, 270], [100, 140]), sudden('up', [210, 280], [95, 135])], trails: ['crown', 'rainbow', 'columns', 'beads'], gifts: ['giant', 'double'], shared: ['buffet'] },
  harbor: { play: '甲板砲戰', script: 'MMSNMNSMg', main: twin, side: bridge([760, 960], [125, 165], [50, 85]), blocks: ['dart', 'arrow', 'dart2', 'volley'], tight: [1.2, 1.06], swap: 0.5, forks: [trio, stones, sudden('down', [210, 280], [100, 140])], trails: ['coins', 'dashes', 'band', 'steps'], gifts: ['dash', 'popper'] },
  jungle: { play: '樹屋滾石', script: 'MMSxMSNMf', main: storeys(2, [300, 430], [95, 140]), side: isles({ h: [40, 155], w: [170, 215], gap: [105, 135], n: [5, 7], shape: 'zig', treat: true }), blocks: ['roll', 'low', 'roll', 'walk'], tight: [1.3, 1.1], forks: [skyway([190, 250], [90, 130]), storeys(3), ascent([600, 780])], trails: ['steps', 'line', 'rainbow', 'coins'], gifts: ['magnet', 'giant'], shared: ['highroad'] },
  crystal: { play: '黑暗洞窟', script: 'MMSMySMNM', main: cave([1500, 1900]), side: isles({ h: [35, 80], w: [175, 220], gap: [100, 125], n: [5, 7], shape: 'zig', roof: true }), blocks: ['low', 'hang', 'pop2', 'arrow', 'low2'], tight: [1.22, 1.05], swap: 0.6, forks: [tunnel([440, 560], [3, 3]), stones, twin], trails: ['gems', 'pairs', 'dashes', 'rainbow'], gifts: ['shield', 'double'] },
  circus: { play: '空中飛人', script: 'MMSMMNSMg', main: overpass([165, 210], [205, 245]), side: gauntlet(), blocks: ['roll', 'bob', 'walk'], extra: ['roll', 'bob', 'dart', 'stack'], tight: [1.2, 1.06], forks: [skyway([165, 210], [130, 170]), trio, sudden('up', [190, 250], [110, 150])], trails: ['rainbow', 'zigzag', 'crown', 'coins'], gifts: ['gold', 'dash'] },
  rainy: { play: '雨下不停', script: 'MMSNMSMNf', main: gauntlet([1500, 1900]), side: storeys(2, [300, 360], [60, 95]), blocks: ['drop', 'drop2', 'drop', 'drop2', 'hang'], extra: ['drop', 'arrow'], tight: [1.25, 1.06], forks: [overpass([200, 270], [100, 140]), tunnel([460, 600], [2, 3]), storeys(3)], trails: ['dashes', 'pairs', 'steps', 'line'], gifts: ['popper', 'magnet'] },
  orchard: { play: '跳個不停', script: 'MMSMyMSMN', main: gauntlet([1900, 2300]), side: holes([125, 165]), blocks: ['low', 'low3', 'pit', 'low2', 'jaws', 'low3'], riffs: [['low3', 'low', 'low3', 'jaws'], ['low2', 'pit', 'low3'], ['rank', 'low2', 'low3'], ['jaws', 'pit', 'jaws']], extra: ['low2', 'low3'], tight: [1.1, 1.01], forks: [ascent([600, 760]), storeys(2), stones], trails: ['columns', 'crown', 'beads', 'rainbow'], gifts: ['giant', 'double'] },
  clock: { play: '機械升降', script: 'MMSxNySMM', main: isles({ h: [35, 205], w: [180, 235], gap: [90, 125], n: [6, 8], shape: 'zig', rise: 'up' }), side: cave(), blocks: ['bob', 'hang', 'pit'], tight: [1.22, 1.06], forks: [twin, sudden('up', [200, 260], [100, 140]), trio], trails: ['steps', 'gems', 'zigzag', 'dashes'], gifts: ['dash', 'magnet'], shared: ['rise'] },
  pumpkin: { play: '百鬼夜行', script: 'MMSyMfMNyM', main: gauntlet([1900, 2400]), side: storeys(2, [330, 440], [90, 130]), blocks: ['mob', 'fly', 'walk2', 'shot', 'mob', 'fly', 'legion', 'fly2', 'stack'], riffs: [['mob', 'fly', 'mob', 'fly'], ['legion', 'fly2', 'walk2', 'shot'], ['stack', 'shot', 'walk2', 'fly'], ['fly', 'fly', 'mob', 'legion'], ['shot', 'walk2', 'shot', 'walk2']], extra: ['walk', 'shot', 'walk2'], tight: [1.13, 1.03], swap: 0.8, forks: [sudden('down', [200, 270], [100, 140]), ascent([560, 700]), tunnel([440, 580], [3, 3])], trails: ['zigzag', 'gems', 'pairs', 'dashes'], gifts: ['popper', 'giant'] },
  lab: { play: '管線爬行', script: 'MMSyNMSMM', main: gauntlet([1700, 2200]), side: isles({ h: [45, 220], w: [215, 270], gap: [70, 105], n: [5, 7], shape: 'zig', rise: 'up', treat: true }), blocks: ['curtain', 'pop', 'volley', 'slitpop', 'pop2'], riffs: [['curtain', 'pop2', 'curtain'], ['volley', 'pop', 'slitpop', 'hang1'], ['pop2', 'volley', 'pop']], tight: [1.18, 1.04], swap: 0.45, forks: [trio, skyway([180, 240], [100, 140]), overpass([190, 250], [110, 150])], trails: ['beads', 'steps', 'gems', 'band'], gifts: ['double', 'popper'] },
  music: { play: '快板節奏', script: 'MMMSyMNS', main: beat(['JDJDJDD.', 'JDDJDJ.J', 'DJDJDD.', 'J.JDJDJD']), side: ridgeline([44, 52], [150, 180], [8, 10], 'low'), blocks: ['low', 'arrow', 'pop', 'hang'], tight: [1.14, 1.02], forks: [storeys(3), stones, skyway([180, 240], [100, 140])], trails: ['beads', 'zigzag', 'steps', 'crown'], gifts: ['double', 'gold'] },
  rail: { play: '斷軌列車', script: 'MSMxySMNMg', main: bridge([520, 680], [150, 180], [38, 55]), side: isles({ h: [30, 70], w: [230, 300], gap: [200, 240], n: [4, 5], shape: 'rand' }), blocks: ['roll', 'walk2', 'hang', 'roll'], tight: [1.2, 1.06], forks: [twin, trio, sudden('down', [210, 280], [110, 150])], trails: ['coins', 'dashes', 'gems', 'line'], gifts: ['dash', 'shield'], shared: ['bridge'] },
  storm: { play: '雷雨彈幕', script: 'NMSyNMfNyMxN', main: gauntlet([2100, 2600]), side: isles({ h: [60, 225], w: [155, 195], gap: [90, 125], n: [8, 10], shape: 'zig' }), blocks: ['cross', 'shot', 'drop2', 'hang1', 'cross', 'shot', 'stack', 'volley', 'gulf'], riffs: [['cross', 'shot', 'cross', 'hang1'], ['drop2', 'shot', 'drop2', 'stack'], ['shot', 'drop2', 'hang1', 'gulf', 'hang1'], ['drop2', 'shot', 'moat', 'hang1'], ['shot', 'cross', 'shot', 'drop2']], tight: [1.12, 1.06], swap: 0.85, forks: [stones, skyway([165, 215], [120, 160]), sudden('up', [190, 250], [110, 150])], trails: ['gems', 'dashes', 'rainbow', 'zigzag'], gifts: ['popper', 'shield'], shared: ['cloudbank'] },
  wish: { play: '全部一起', script: 'MNSyMfyNMgM', main: gauntlet([2100, 2600]), side: bridge([1200, 1500], [120, 160]), blocks: ['stack', 'jaws', 'shot', 'firepit', 'cross', 'hang1', 'gulf', 'fly', 'drop2', 'rank', 'mob', 'shot', 'slitpit', 'hang1'], riffs: [['firepit', 'hang1', 'jaws', 'shot'], ['rank', 'fly', 'mob', 'fly'], ['curtain', 'pop2', 'hang1', 'gulf'], ['cross', 'shot', 'slitpit', 'hang1'], ['stack', 'hang1', 'lava', 'shot'], ['drop2', 'shot', 'moat', 'hang1'], ['low3', 'low3', 'hang1', 'hang1']], extra: ['low2', 'shot', 'dart2', 'stack', 'hang1', 'roll', 'pop2', 'fly'], tight: [1.09, 1.01], swap: 0.85, forks: [trio, tunnel([440, 560], [3, 3]), skyway([170, 220], [120, 160]), stones], trails: ['gems', 'crown', 'rainbow', 'steps', 'columns'], gifts: ['popper', 'double'] },
};

/** 開頭再鬆一點，後期才漸漸收緊；本來就排得緊的難圖只鬆一點點 */
const easeOf = (tight: number): number => Math.min(0.2, 0.04 + (tight - 1) * 0.55);
/** 疏密超過「剛好來得及」的部分只留這麼多，平常就要專心 */
const SLACK = 0.6;

/** 上面還有一層路時，底下只放單跳或蹲就過得去的。垂掛物很長，會擋到上層，改用飛來的 */
const LOW: readonly BlockId[] = ['shot', 'low', 'low2', 'low3', 'pop', 'pop2', 'pop3', 'drop', 'drop2', 'bob', 'walk', 'walk2', 'dart', 'dart2', 'roll', 'pit', 'firepit', 'arrow', 'volley', 'fly', 'fly2'];

/** 做出一段這張地圖的跑法。t：0 開頭、1 後期；slack：走不通時重排，放鬆一點；turn：輪到第幾種岔路 */
export type Part = 'main' | 'side' | 'fork';
export function makePlay(map: MapId, part: Part, rng: Rng, hard: number, t: number, slack = 0, turn = 0): Pattern {
  const c = COURSES[map];
  const [a, b] = c.tight;
  const far = Math.min(1, t);
  const play = part === 'fork' ? c.forks[turn % c.forks.length] : c[part];
  const low = (): readonly BlockId[] => c.under ?? c.blocks.map((id) => (id.startsWith('hang') || id === 'curtain' ? 'shot' : id)).filter((id) => LOW.includes(id));
  const made = play(new Draft(rng, hard), { blocks: (part === 'side' && c.extra) || (part === 'fork' ? low() : c.blocks), tight: 1 + (a + (b - a) * far - 1) * SLACK + easeOf(a) * (1 - far) + slack, swap: c.swap, riffs: part === 'main' || (part === 'side' && !c.extra) ? c.riffs : undefined });
  return { ...made, id: `${part}-${made.id}` };
}
