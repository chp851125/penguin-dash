import type { MapId } from './maps';
import type { ObstacleKind } from './obstacles';
import type { Pattern } from './patterns';
import { pick, type Rng } from './rng';
import { CRAWL, Draft, ROWS, UNDER, type Builder, type Weights } from './stages';

/**
 * 每張地圖專屬的路段，別張地圖不會出現。大約四成的路段是它們，所以每張地圖要用不同的跑法。
 * 寬度、高度、數量由亂數決定，走不走得通一樣由 route.ts 確認。
 *
 * 尺寸（基礎速度下的距離）：單跳約跨 250、跳 155 高；同高的平台要「空隙 ≤ 190 且 2 倍寬度＋空隙 ≥ 330」才能一跳一塊；
 * 兩次動作之間至少留 215。
 */
type Pair = Readonly<Record<string, Builder>>;
type Boards = [number, number, number][];

/** 兩個方向來回：1 2 3 2 1 */
const peak = (n: number): number[] => Array.from({ length: n * 2 - 1 }, (_, i) => Math.min(i, n * 2 - 2 - i) + 1);
const times = <T>(n: number, make: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => make(i));
const endOf = (boards: Boards): number => boards[boards.length - 1][0] + boards[boards.length - 1][2];
/** 平台下面排滿過不去的東西，只能走上面 */
const block = (d: Draft, kind: ObstacleKind, from: number, to: number): void => {
  for (let x = from; x < to; x += 62) d.put(kind, x);
};
/** 整段都是深坑，只有平台能走 */
const abyss = (d: Draft, boards: Boards): void => {
  d.pits.push([boards[0][0] + 20, endOf(boards) - boards[0][0] - 45]);
};
const split = (d: Draft, boards: Boards): void => d.fork(boards.map((b) => d.under(b)), boards.map((b) => d.over(b)), 'bigCoin');

/** 一階矮板接上一排高板，底下留給另一條路；step 是每隔一塊再高多少 */
type Range = readonly [number, number];
const roof = (d: Draft, n: number, h: Range, w: Range, gap: Range, step = 0): Boards => {
  const up = d.int(...h);
  return d.boards(238, [[0, d.int(82, 94), 145], ...times(n, (i): [number, number, number] => [i ? d.int(...gap) : 30, up + (i % 2) * step, d.int(...w)])]).slice(1);
};

/** 依序排開一串動作；間距是「上一個結束到下一個開始」 */
type Move = readonly [kinds: readonly ObstacleKind[], gap?: number];
const chain = (d: Draft, from: number, moves: readonly Move[], room: number): number => {
  // 越後面接得越緊
  const hard = Math.min(1.4, d.hard);
  let x = from;
  let end = from;
  // 有時倒過來排，間隔也長短不一，才不會每次都同一個節奏
  for (const [kinds, gap = 58] of d.chance(0.4) ? [...moves].reverse() : moves) {
    const wide = kinds.some((k) => k === 'stack') ? 105 : kinds.some((k) => k === 'roll' || k === 'tall') ? 38 : 0;
    // 二段跳要更早起跳，前一跳晚了一點也要來得及
    x += wide + (kinds.includes('stack') && x > from ? 60 : 0);
    kinds.forEach((kind, i) => d.put(kind, x + i * gap));
    end = x + (kinds.length - 1) * gap + wide;
    x += (kinds.length - 1) * gap * 1.25 + wide + room + 20 - 28 * hard + d.int(0, 56 - 26 * hard);
  }
  return end + 10;
};
const ROOM = 232;

export const SIGNATURES: Record<MapId, Pair> = {
  // 杯子蛋糕丘：一顆一顆蛋糕跳過去；一座大蛋糕，爬上去或從底下穿過
  cupcake: {
    cupcakes: (d) => {
      const cakes = d.boards(260, times(d.n(4, 6), (i) => [i ? d.int(78, 105) : 0, d.int(70, 105), d.int(135, 175)]));
      cakes.slice(1).forEach(([x], i) => i % 2 || d.put('low', x - 45));
      return d.done('cupcakes', endOf(cakes) + 40);
    },
    layercake: (d) => {
      const [low, mid, top] = [d.int(1000, 1150), d.int(560, 680), d.int(230, 300)];
      const h = d.int(88, 98);
      d.platforms.push([250, h, low], [250 + (low - mid) / 2, h * 2, mid], [250 + (low - top) / 2, h * 3, top]);
      d.fill(400, 180 + low, CRAWL);
      const at = 250 + low / 2;
      d.lanes = [{ via: [{ x: at, max: h - 8 }] }, { via: [{ x: at, min: h * 2 - 6, max: h * 3 - 8 }], treats: 'ooc' }, { via: [{ x: at, min: h * 3 - 6 }], treats: 'oc', prize: 'bigCoin' }];
      return d.done('layercake', 250 + low + 20);
    },
    candles: (d) => {
      const n = d.n(3, 4);
      const cake: [number, number, number] = [250, d.int(96, 110), 300 + n * 255];
      d.platforms.push(cake);
      times(n, (i) => d.put(i % 3 === 1 ? 'walk' : 'low', 250 + 270 + i * 255, cake[1]));
      d.fill(400, 180 + cake[2], CRAWL);
      split(d, [cake]);
      return d.done('candles', 250 + cake[2] + 40);
    },
  },
  // 抹茶森林：高低交錯的樹枝；爬上樹冠一路跑，再跳下來
  matcha: {
    branches: (d) => {
      const list = d.boards(250, times(d.n(4, 6), (i) => [i ? d.int(15, 55) : 0, i % 2 ? d.int(195, 220) : d.int(98, 116), d.int(210, 280)]));
      d.fill(400, endOf(list) - 60, CRAWL);
      split(d, list.slice(1));
      return d.done('branches', endOf(list) + 40);
    },
    canopy: (d) => {
      const steps = d.boards(240, [[0, 85, 175], [20, 170, 175], [20, d.int(240, 255), d.int(620, 800)]]);
      const [x, h, w] = steps[2];
      for (let o = x + 290; o < x + w - 200; o += d.int(320, 350)) d.put(d.of(['low', 'walk'] as const), o, h);
      d.fill(690, x + w - 80, CRAWL);
      d.fork([{ x: x + w / 2, max: h - 8 }], [d.over(steps[2], 0.5)], 'bigCoin');
      return d.done('canopy', x + w + 40);
    },
    trunks: (d) => {
      const list = d.boards(250, times(d.n(2, 4), (i) => [i ? d.int(90, 140) : 0, d.int(112, 126), d.int(400, 460)]));
      list.forEach(([x, h, w]) => d.put(d.of(['walk', 'pop'] as const), x + w * 0.58, h));
      block(d, 'low', 420, endOf(list) - 150);
      d.main(...list.map((b) => d.over(b, 0.3)));
      return d.done('trunks', endOf(list) + 40);
    },
  },
  // 汽水海灘：像波浪一樣高低起伏的衝浪板；越來越寬的水窪
  beach: {
    surf: (d) => {
      const turn = d.int(0, 6);
      const list = d.boards(265, times(d.n(4, 6), (i) => [i ? d.int(105, 130) : 0, Math.round(80 + 48 * Math.sin((i + turn) * 1.05)), d.int(140, 175)]));
      abyss(d, list);
      return d.done('surf', endOf(list));
    },
    tide: (d) => {
      let x = 240;
      const wide = d.chance(0.6);
      times(d.n(3, 4), (i) => {
        const w = 118 + i * d.int(16, 22);
        d.pits.push([x, w]);
        x += w + d.int(205, 235);
      });
      if (wide) d.pits.push([x + 20, d.int(290, 325)]);
      return d.done('tide', wide ? x + 350 : x - 200);
    },
    pier: (d) => {
      const list = roof(d, d.n(2, 3), [172, 182], [340, 400], [95, 130]);
      list.forEach(([x, , w]) => d.pits.push([x + w * 0.3, d.int(125, 150)]));
      split(d, list);
      return d.done('pier', endOf(list) + 40);
    },
  },
  // 楓糖峽谷：爬上懸崖再一階階往下跳；峽谷長橋，木頭迎面滾來
  maple: {
    cliff: (d) => {
      const ledges = d.boards(245, [[0, 95, 140], [20, 190, 150], ...[250, 180, 110].map((h): [number, number, number] => [d.int(20, 45), h, d.int(330, 400)])]);
      ledges.slice(2).forEach(([x, h, w]) => d.put(d.of(['low', 'walk'] as const), x + w - 135, h));
      d.fill(420, endOf(ledges) - 60, CRAWL);
      split(d, ledges.slice(2, 4));
      return d.done('cliff', endOf(ledges) + 60);
    },
    logbridge: (d) => {
      const h = d.int(45, 75);
      const n = d.n(2, 4);
      const step = d.int(325, 365);
      const bridge: [number, number, number] = [250, h, 330 + n * step];
      d.platforms.push(bridge);
      times(n, (i) => d.put(i % 3 === 2 ? 'low' : 'roll', d.int(540, 555) + i * step, h));
      d.pits.push([275, bridge[2] - 50]);
      return d.done('logbridge', 250 + bridge[2]);
    },
    gorge: (d) => {
      let x = d.int(275, 310);
      times(d.n(2, 3), () => {
        d.put('tall', x);
        const w = d.int(135, 170);
        d.pits.push([x + 285, w]);
        x += 285 + w + d.int(265, 300);
      });
      return d.done('gorge', x - 220);
    },
  },
  // 霜糖雪原：很長的冰柱隧道；從高處一路滑下來的雪坡
  snow: {
    icetunnel: (d) => {
      const gap = d.int(68, 82);
      let x = d.row('hang', d.int(215, 240), d.n(5, 7), gap);
      const pit = d.chance(0.5);
      if (pit) d.pits.push([x + 175, 135]);
      else d.put('low', x + 235);
      x = d.row('hang', x + (pit ? 540 : 470), d.n(4, 6), gap);
      return d.done('icetunnel', x);
    },
    skislope: (d) => {
      const n = d.n(4, 5);
      const list = d.boards(240, [[0, 110, 150], [25, 230, 200], ...times(n, (i): [number, number, number] => [d.int(4, 18), 230 - Math.round(((i + 1) * 185) / n), d.int(170, 230)])]);
      d.fill(400, endOf(list) - 200, CRAWL);
      split(d, list.slice(1, 3));
      return d.done('skislope', endOf(list) + 30);
    },
    igloos: (d) => {
      const list = d.boards(250, times(d.n(3, 4), (i) => [i ? d.int(150, 185) : 0, d.int(106, 118), d.int(270, 340)]));
      list.forEach(([x, , w]) => d.row('arrow', x + 90, w > 300 ? 3 : 2, 74));
      split(d, list);
      return d.done('igloos', endOf(list) + 50);
    },
  },
  // 糖果夜市：一盞一盞浮動的燈籠；攤位的屋頂，底下不停冒煙火
  night: {
    lanterns: (d) => {
      const moves = times(d.n(4, 6), (i): Move => (i % 3 === 2 ? [['arrow', 'arrow'], 70] : [['bob']]));
      return d.done('lanterns', chain(d, 260, moves, ROOM + 12));
    },
    rooftops: (d) => {
      const h = d.int(172, 182);
      const roofs = d.boards(235, [[0, 80, 130], ...times(d.n(3, 5), (i): [number, number, number] => [i ? d.int(75, 110) : 30, h + (i % 2) * 40, d.int(185, 250)])]);
      const list = roofs.slice(1);
      d.fill(440, endOf(roofs) - 40, [() => ({ w: 0, room: 22, obstacles: [['pop', 0]] }), () => ({ w: 52, room: 36, obstacles: [['pop', 0], ['pop', 52]] })]);
      split(d, list);
      return d.done('rooftops', endOf(roofs) + 30);
    },
    fireworks: (d) => {
      const moves = times(d.n(4, 6), (i): Move => ([[['pop', 'pop'], 52], [['fly']], [['pop']], [['arrow', 'arrow', 'arrow'], 68]] as const)[i % 4]);
      return d.done('fireworks', chain(d, 270, moves, ROOM + 14));
    },
  },
  // 果凍海底：一道道上下夾住的珊瑚門；海底熱泉上的礁石，頭頂也有刺
  jelly: {
    reef: (d) => {
      let x = 270;
      times(d.n(4, 5), (i) => {
        d.put('ceil', x);
        if (i % 3 === 1) d.pits.push([x - 65, 130]);
        else d.put(d.of(['low', 'pop'] as const), x);
        x += d.int(290, 325);
      });
      return d.done('reef', x - 290);
    },
    vents: (d) => {
      const list = d.boards(260, times(d.n(3, 5), (i) => [i ? d.int(95, 125) : 0, d.int(62, 95), d.int(170, 220)]));
      list.slice(1).forEach(([x], i) => d.put('ceil', x - 50, list[i][1] + 14));
      block(d, 'low', 330, endOf(list) - 90);
      d.main(...list.map((b) => d.over(b)));
      return d.done('vents', endOf(list) + 40);
    },
    trench: (d) => {
      const list = roof(d, d.n(3, 4), [176, 200], [230, 290], [90, 130]);
      list.forEach(([x, , w], i) => (i % 2 ? d.put('pop', x + w / 2) : d.pits.push([x + w / 2 - 65, 130])));
      split(d, list);
      return d.done('trench', endOf(list) + 40);
    },
  },
  // 巧克力火山：跳過岩漿，落地又有石頭掉下來；岩漿上的石板，每塊都噴火
  volcano: {
    lavarocks: (d) => {
      let x = 235;
      times(d.n(2, 4), () => {
        const w = d.int(130, 175);
        d.pits.push([x, w]);
        d.row('drop', x + w + 235, d.chance(d.hard * 0.4) ? 2 : 1, 55);
        x += w + d.int(480, 520);
      });
      return d.done('lavarocks', x - 200);
    },
    eruption: (d) => {
      const list = d.boards(260, times(d.n(2, 3), (i) => [i ? d.int(95, 130) : 0, d.int(35, 85), d.int(440, 500)]));
      list.forEach(([x, h, w]) => d.put('pop', x + w / 2 + 20, h));
      abyss(d, list);
      return d.done('eruption', endOf(list));
    },
    ashfall: (d) => {
      const list = roof(d, d.n(2, 3), [176, 188], [380, 440], [80, 110]);
      list.forEach(([x, h, w]) => d.put('drop', x + w * 0.62, h));
      list.forEach(([x, , w]) => d.row('arrow', x + w * 0.2, 3, 70));
      split(d, list);
      return d.done('ashfall', endOf(list) + 40);
    },
  },
  // 棉花雲城：雲離得很遠，要二段跳；雲梯爬上去再下來
  cloudcity: {
    farclouds: (d) => {
      const list = d.boards(260, times(d.n(3, 4), (i) => [i ? d.int(225, 265) : 0, d.int(40, 110), d.int(200, 260)]));
      abyss(d, list);
      list.slice(1).forEach(([x], i) => i % 2 || d.mass(x - 220, x - 20, 262, ['line', 'band']));
      return d.done('farclouds', endOf(list));
    },
    cloudladder: (d) => {
      const rise = d.int(66, 80);
      const list = d.boards(260, peak(d.n(3, 3)).map((t, i) => [i ? d.int(60, 90) : 0, t * rise - 25, d.int(150, 185)]));
      abyss(d, list);
      return d.done('cloudladder', endOf(list));
    },
    skyway: (d) => {
      const low = d.boards(255, times(d.n(4, 5), (i) => [i ? d.int(110, 140) : 0, d.int(35, 55), d.int(230, 290)]));
      const high = d.boards(255 + 260, times(low.length - 2, (i) => [i ? d.int(130, 170) : 0, d.int(208, 222), d.int(210, 260)]));
      abyss(d, low);
      split(d, high);
      return d.done('skyway', endOf(low) + 20);
    },
  },
  // 彩虹銀河：流星雨，跳和蹲輪流；小行星上下兩路
  galaxy: {
    meteors: (d) => {
      const moves = times(d.n(4, 6), (i): Move => (i % 2 ? [times(d.n(2, 3), () => 'arrow' as const), 68] : [d.chance(0.4) ? ['dart', 'dart'] : ['dart']]));
      const x = chain(d, 280, moves, ROOM);
      return d.done('meteors', x);
    },
    asteroids: (d) => {
      const list = d.boards(250, times(d.n(4, 6), (i) => [i ? d.int(120, 160) : 0, i % 2 ? d.int(150, 175) : d.int(100, 120), d.int(130, 165)]));
      d.fill(390, endOf(list) - 40, CRAWL);
      split(d, list.slice(1));
      return d.done('asteroids', endOf(list) + 50);
    },
    wormhole: (d) => {
      let x = d.int(245, 280);
      times(d.n(2, 3), (i) => {
        const w = d.int(125, 145);
        d.pits.push([x, w]);
        d.put('ceil', x + w / 2);
        x = d.row('arrow', x + 360, d.n(2, 4), 70) + (i % 2 ? 260 : 285);
      });
      return d.done('wormhole', x - 230);
    },
  },
  // 風車花田：敵人排隊走過來；踩著風車葉片越過高牆
  meadow: {
    parade: (d) => {
      const moves = times(d.n(4, 6), (i): Move => (i % 2 ? [['fly']] : [times(1 + Math.round(d.g() * d.hard), () => 'walk' as const), 55]));
      return d.done('parade', chain(d, 300, moves, ROOM + 14));
    },
    windmills: (d) => {
      let x = 250;
      const via = times(d.n(2, 3), () => {
        const [blade] = d.boards(x, [[0, d.int(108, 122), d.int(180, 220)]]);
        d.put('stack', x + blade[2] + 75);
        d.mass(x + blade[2] - 20, x + blade[2] + 170, 300, ['line', 'band']);
        x += blade[2] + d.int(430, 480);
        return d.over(blade);
      });
      d.main(...via);
      return d.done('windmills', x - 190);
    },
    hedges: (d) => {
      const list = roof(d, d.n(2, 3), [172, 184], [420, 500], [85, 120]);
      list.forEach(([x, , w], i) => d.put(i % 2 ? 'walk' : 'fly', x + w * 0.45));
      list.forEach(([x, h, w], i) => i % 2 || d.above('walk', x + w * 0.66, h));
      split(d, list);
      return d.done('hedges', endOf(list) + 40);
    },
  },
  // 砂糖沙漠：流沙坑接仙人掌；踩著階梯翻過金字塔
  desert: {
    quicksand: (d) => {
      let x = 235;
      times(d.n(2, 4), () => {
        const w = d.int(135, 175);
        d.pits.push([x, w]);
        d.row('pop', x + w + 215, d.chance(0.35 + d.hard * 0.3) ? 2 : 1, 55);
        x += w + 215 + d.int(255, 290);
      });
      return d.done('quicksand', x - 200);
    },
    pyramid: (d) => {
      const rise = d.int(62, 78);
      const list = d.boards(240, peak(d.chance(0.5) ? 4 : 3).map((t, i) => [i ? 6 : 0, t * rise, d.int(125, 160)]));
      const top = list[(list.length - 1) / 2];
      block(d, 'low', 420, endOf(list) - 190);
      d.food.push({ shape: ['ooocooo', 'ooooooo'], from: top[0] - 40, to: top[0] + top[2] + 40, h: top[1] + 80 });
      d.main(d.over(list[1]), d.over(top));
      return d.done('pyramid', endOf(list) + 40);
    },
    mirage: (d) => {
      const list = roof(d, d.n(3, 4), [174, 210], [210, 270], [110, 150]);
      list.forEach(([x, , w], i) => (i % 2 ? d.put('low', x + w / 2) : d.pits.push([x + w / 2 - 75, 145])));
      split(d, list);
      return d.done('mirage', endOf(list) + 40, { rise: 'down' });
    },
  },
  // 竹林溫泉：像敲鼓一樣，跳、蹲、跳、蹲；竹橋上要蹲著過
  onsen: {
    drums: (d) => {
      const first = d.chance(0.5);
      const moves = times(d.n(5, 7), (i): Move => ((i % 2 === 0) === first ? [['low']] : [['hang']]));
      return d.done('drums', chain(d, 240, moves, ROOM - 8));
    },
    bamboo: (d) => {
      const list = d.boards(245, times(d.n(2, 3), (i) => [i ? d.int(120, 165) : 0, d.int(85, 115), d.int(540, 610)]));
      list.forEach(([x, h]) => d.row('hang', x + 235, d.int(1, 2), 84, h));
      block(d, 'walk', 420, endOf(list) - 160);
      d.main(...list.map((b) => d.over(b, 0.4)));
      return d.done('bamboo', endOf(list) + 40);
    },
    stones: (d) => {
      const list = d.boards(260, times(d.n(5, 7), (i) => [i ? d.int(88, 105) : 0, 28 + (i % 2) * 14, d.int(145, 165)]));
      const pole: [number, number, number] = [list[1][0] + 60, d.int(205, 218), endOf(list) - list[1][0] - 330];
      abyss(d, list);
      d.platforms.push(pole);
      split(d, [pole]);
      return d.done('stones', endOf(list) + 20);
    },
  },
  // 蘑菇秘境：高高低低的蘑菇傘；孢子飄在傘下
  mushroom: {
    caps: (d) => {
      const high = d.int(210, 235);
      const list = d.boards(250, times(d.n(5, 6), (i) => [i ? d.int(50, 85) : 0, [100, 160, high, 160][i % 4], d.int(150, 180)]));
      d.fill(400, endOf(list) - 40, CRAWL);
      split(d, list.filter((_, i) => i % 4 === 2 || i % 4 === 1));
      return d.done('caps', endOf(list) + 40);
    },
    spores: (d) => {
      let x = 250;
      const via = times(d.n(2, 4), () => {
        const [cap] = d.boards(x, [[0, d.int(125, 135), d.int(230, 280)]]);
        d.row('bob', x + 80, 3, 62);
        d.mass(x + 20, x + cap[2] - 10, 172, ['line', 'band', 'thick'], true);
        x += cap[2] + d.int(210, 250);
        return d.over(cap);
      });
      d.main(...via);
      return d.done('spores', x - 180);
    },
    fairyring: (d) => {
      const moves = times(d.n(4, 6), (i): Move => ([[['bob', 'bob'], 70], [['low']], [['bob']], [['hang', 'hang'], 84]] as const)[i % 4]);
      return d.done('fairyring', chain(d, 260, moves, ROOM + 6));
    },
  },
  // 玩具工廠：輸送帶上一直掉玩具；越來越高的積木
  toybox: {
    conveyor: (d) => {
      const list = d.boards(255, times(d.n(2, 2), (i) => [i ? d.int(100, 140) : 0, d.int(40, 80), d.int(640, 720)]));
      list.forEach(([x, h, w], i) => [260, 495].forEach((o) => o < w - 130 && d.put(i % 2 ? 'low' : 'drop', x + o, h)));
      abyss(d, list);
      return d.done('conveyor', endOf(list));
    },
    blocks: (d) => {
      const up: Move[] = [[['low']], [['tall']], [['stack']]];
      const moves = d.chance(0.5) ? up : [...up].reverse();
      const x = chain(d, 260, d.hard > 0.9 ? [...moves, [['roll']]] : moves, ROOM + 60);
      return d.done('blocks', x + 20);
    },
    toytrack: (d) => {
      const list = d.boards(245, [[0, 65, 130], [6, 130, 130], [6, 195, d.int(380, 460)], [d.int(120, 150), d.int(175, 190), d.int(300, 360)], [d.int(90, 120), 110, 200]]);
      for (let x = 560; x < endOf(list) - 60; x += d.int(370, 420)) d.put(d.of(['roll', 'low'] as const), x);
      split(d, list.slice(2, 4));
      return d.done('toytrack', endOf(list) + 40);
    },
  },
  // 薑餅古堡：城垛一格一格跳；城牆上下兩路，底下是機關
  castle: {
    battlement: (d) => {
      const h = d.int(105, 122);
      const list = d.boards(250, times(d.n(4, 7), (i) => [i ? d.int(82, 100) : 0, h + (i % 3 === 2 ? 45 : 0), d.int(132, 150)]));
      block(d, 'pop', 420, endOf(list) - 100);
      d.main(...list.map((b) => d.over(b)));
      return d.done('battlement', endOf(list) + 40);
    },
    rampart: (d) => {
      const h = d.int(172, 190);
      const [, wall] = d.boards(235, [[0, 85, 130], [25, h, d.int(950, 1200)]]);
      const [x, , w] = wall;
      for (let o = x + 280; o < x + w - 180; o += d.int(270, 310)) d.put(d.of(['arrow', 'fly'] as const), o, h);
      d.fill(440, x + w - 60, [...CRAWL, ...UNDER.slice(0, 2)]);
      split(d, [wall]);
      return d.done('rampart', x + w + 40);
    },
    drawbridge: (d) => {
      const list = d.boards(270, times(d.n(2, 3), (i) => [i ? d.int(130, 165) : 0, d.int(25, 50), d.int(430, 480)]));
      list.forEach(([x, h, w], i) => (i % 2 ? d.put('low', x + w * 0.55, h) : d.row('arrow', x + w * 0.45, 2, 70, h)));
      abyss(d, list);
      return d.done('drawbridge', endOf(list), { rise: 'down' });
    },
  },
  // 吐司工坊：吐司一組一組彈起來；上下兩層的烤盤架
  bakery: {
    toasters: (d) => {
      const moves = times(d.n(4, 5), (i): Move => [times(1 + ((i + 1) % 3 === 0 ? 2 : i % 2), () => 'pop' as const), 52]);
      return d.done('toasters', chain(d, 270, moves, ROOM + 6));
    },
    trays: (d) => {
      const all: Boards = [];
      let x = 250;
      times(d.n(2, 4), () => {
        const w = d.int(350, 420);
        const h = d.int(92, 106);
        const pair: Boards = [[x, h, w], [x + 75, h + d.int(112, 122), w - 200]];
        all.push(...pair);
        x += w + d.int(110, 140);
      });
      d.platforms.push(...all);
      block(d, 'low', 420, x - 280);
      const [low, high] = [all.filter((_, i) => !(i % 2)), all.filter((_, i) => i % 2)];
      d.lanes = [{ via: low.map((b) => ({ x: b[0] + b[2] * 0.4, min: b[1] - 6, max: b[1] + 104 })) }, { via: high.map((b) => d.over(b, 0.6)), treats: 'ooc', prize: 'bigCoin' }];
      return d.done('trays', x - 90);
    },
    oven: (d) => {
      const n = d.n(2, 3);
      const [shelf] = roof(d, 1, [174, 186], [360 + n * 315, 400 + n * 315], [0, 0]);
      d.fill(480, endOf([shelf]) - 60, [() => ({ w: 0, room: 35, obstacles: [['low', 0]] }), ...CRAWL]);
      times(n, (i) => d.above('pop', shelf[0] + 330 + i * 315, shelf[1]));
      split(d, [shelf]);
      return d.done('oven', endOf([shelf]) + 40);
    },
  },
  // 海盜港灣：一艘一艘的船，甲板上有砲彈；跳板接跳板
  harbor: {
    ships: (d) => {
      const h = d.int(55, 85);
      const ships = d.boards(250, times(d.n(2, 2), (i) => [i ? d.int(120, 160) : 0, h, d.int(640, 720)]));
      abyss(d, ships);
      for (const [x, , w] of ships) {
        d.put('dart', x + 250, h);
        d.row('arrow', x + 465, 2, 70, h);
        // 船帆的橫桿
        d.platforms.push([x + 290, h + d.int(118, 130), w - 420]);
      }
      return d.done('ships', endOf(ships));
    },
    planks: (d) => {
      const list = d.boards(255, times(d.n(3, 4), (i) => [i ? d.int(80, 120) : 0, 30 + (i % 2) * d.int(40, 70), i % 2 ? d.int(150, 180) : d.int(390, 430)]));
      list.forEach(([x, h, w]) => w > 300 && d.put('dart', x + w / 2 + 15, h));
      abyss(d, list);
      return d.done('planks', endOf(list));
    },
    rigging: (d) => {
      const list = d.boards(245, [90, 175, d.int(225, 240), 175, 90].map((h, i): [number, number, number] => [i ? d.int(25, 60) : 0, h, d.int(190, 250)]));
      d.fill(400, endOf(list) - 60, CRAWL);
      split(d, list.slice(1, 4));
      return d.done('rigging', endOf(list) + 40);
    },
  },
  // 香蕉叢林：大斷層中間有一根藤；樹屋很高，底下椰子滾個不停
  jungle: {
    vines: (d) => {
      let x = 250;
      const boards: Boards = [];
      times(d.n(2, 3), (i) => {
        const w = d.int(300, 330);
        d.pits.push([x, w]);
        boards.push([x + w / 2 - 75, d.int(105, 135), 150]);
        if (i % 2 === 0) d.put('roll', x + w + 300);
        x += w + (i % 2 ? 260 : 560);
      });
      d.platforms.push(...boards);
      return d.done('vines', x - 200);
    },
    treehouse: (d) => {
      const list = d.boards(235, [[0, 90, 150], ...times(d.n(3, 4), (i): [number, number, number] => [i ? d.int(80, 125) : 35, i % 2 ? d.int(225, 250) : d.int(178, 195), d.int(230, 330)])]);
      for (let x = 520; x < endOf(list) - 60; x += d.int(350, 400)) d.put('roll', x);
      split(d, list.slice(1));
      return d.done('treehouse', endOf(list) + 50);
    },
    swing: (d) => {
      const list = d.boards(260, times(d.n(4, 6), (i) => [i ? d.int(105, 135) : 0, i % 2 ? d.int(135, 155) : d.int(45, 65), d.int(175, 215)]));
      abyss(d, list);
      list.forEach(([x, h, w], i) => i % 2 && d.mass(x, x + w, h + 38, ['line', 'band'], true));
      return d.done('swing', endOf(list));
    },
  },
  // 水晶洞窟：洞頂一路都很低，只能小跳；低頂底下的水晶台
  crystal: {
    lowroof: (d) => {
      const moves = times(d.n(4, 5), (): Move => [[d.of(['low', 'pop', 'low'] as const)]]);
      const x = chain(d, 260, moves, ROOM + 64);
      for (let c = 230; c < x + 40; c += 118) d.put('ceil', c);
      return d.done('lowroof', x + 20);
    },
    geodes: (d) => {
      const list = d.boards(260, times(d.n(3, 5), (i) => [i ? d.int(100, 130) : 0, i % 2 ? d.int(80, 100) : d.int(35, 55), d.int(190, 260)]));
      abyss(d, list);
      list.slice(1).forEach(([x], i) => d.put('ceil', x - 55, list[i][1] + 16));
      return d.done('geodes', endOf(list));
    },
    shards: (d) => {
      const list = roof(d, d.n(4, 5), [174, 186], [180, 220], [100, 130]);
      d.fill(440, endOf(list) - 40, [() => ({ w: 0, room: 46, obstacles: [['pop', 0]] }), () => ({ w: 0, room: 46, obstacles: [['low', 0]] })]);
      split(d, list);
      return d.done('shards', endOf(list) + 40);
    },
  },
  // 星光馬戲團：空中飛人的吊台；拋接球
  circus: {
    trapeze: (d) => {
      const list = d.boards(240, [[0, 90, 160], ...times(d.n(3, 3), (i): [number, number, number] => [i ? d.int(215, 250) : 50, d.int(185, 215), d.int(170, 210)])]);
      d.fill(420, endOf(list) - 40, [() => ({ w: 0, room: 40, obstacles: [['roll', 0]] }), () => ({ w: 0, obstacles: [['walk', 0]] })]);
      split(d, list.slice(1));
      return d.done('trapeze', endOf(list) + 60);
    },
    juggling: (d) => {
      const moves = times(d.n(4, 5), (i): Move => [[i % 2 ? 'roll' : 'bob']]);
      return d.done('juggling', chain(d, 280, moves, ROOM + 34));
    },
    tightrope: (d) => {
      const [rope] = roof(d, 1, [205, 218], [850, 1100], [0, 0]);
      for (let x = 560; x < endOf([rope]) - 40; x += d.int(340, 380)) d.put(d.of(['roll', 'bob'] as const), x);
      for (let x = rope[0] + 330; x < endOf([rope]) - 170; x += d.int(480, 540)) d.above('low', x, rope[1]);
      split(d, [rope]);
      return d.done('tightrope', endOf([rope]) + 60);
    },
  },
  // 雨傘小鎮：雨滴照著節奏一直掉；一把把傘，走傘上或躲傘下
  rainy: {
    downpour: (d) => {
      const moves = times(d.n(5, 7), (i): Move => (i % 4 === 3 ? [['hang', 'hang'], 80] : [i % 3 === 2 ? ['drop', 'drop'] : ['drop'], 55]));
      return d.done('downpour', chain(d, 270, moves, ROOM));
    },
    umbrellas: (d) => {
      const h = d.int(172, 185);
      const list = d.boards(235, [[0, 85, 130], ...times(d.n(3, 4), (i): [number, number, number] => [i ? d.int(60, 90) : 30, h, d.int(300, 350)])]);
      const tops = list.slice(1);
      tops.slice(1).forEach(([x, , w], i) => i % 2 || d.above('drop', x + w * 0.6, h));
      d.fill(420, endOf(list) - 40, CRAWL);
      split(d, tops);
      return d.done('umbrellas', endOf(list) + 40);
    },
    canal: (d) => {
      const list = d.boards(260, times(d.n(2, 3), (i) => [i ? d.int(110, 145) : 0, d.int(28, 45), d.int(470, 530)]));
      list.forEach(([x, h, w]) => d.row('drop', x + w * 0.52, d.chance(d.hard * 0.4) ? 2 : 1, 52, h));
      abyss(d, list);
      return d.done('canal', endOf(list));
    },
  },
  // 蘋果果園：一箱、兩箱、三箱；疊起來的木箱爬上去再跳下
  orchard: {
    crates: (d) => {
      const moves = (d.chance(0.5) ? [1, 2, 3, 2, 1] : [3, 1, 2, 1, 3]).slice(0, d.n(4, 4)).map((n): Move => [times(n, () => 'low' as const), 52]);
      return d.done('crates', chain(d, 245, moves, ROOM));
    },
    ladders: (d) => {
      let x = 245;
      const via = times(d.n(1, 2), () => {
        const rise = d.int(68, 82);
        const list = d.boards(x, [1, 2, 3].map((t): [number, number, number] => [t > 1 ? 5 : 0, t * rise, t > 2 ? d.int(230, 290) : 135]));
        block(d, 'low', x + 170, endOf(list) - 90);
        x = endOf(list) + d.int(310, 350);
        return d.over(list[2], 0.4);
      });
      d.main(...via);
      return d.done('ladders', x - 200);
    },
    treetops: (d) => {
      const list = roof(d, d.n(3, 4), [172, 180], [210, 250], [70, 100], 48);
      d.fill(440, endOf(list) - 40, [() => ({ w: 0, room: 15, obstacles: [['drop', 0]] }), () => ({ w: 52, room: 20, obstacles: [['low', 0], ['low', 52]] })]);
      split(d, list);
      return d.done('treetops', endOf(list) + 40);
    },
  },
  // 齒輪鐘塔：齒輪上下擺，頭頂也有；鐘擺在平台上晃
  clock: {
    gears: (d) => {
      let x = 270;
      times(d.n(4, 5), (i) => {
        if (i % 3 === 2) x = d.row('hang', x - 20, 2, 82);
        else {
          d.put('bob', x);
          d.put('ceil', x, 40);
        }
        x += d.int(262, 290);
      });
      return d.done('gears', x - 260);
    },
    pendulum: (d) => {
      const list = d.boards(255, times(d.n(3, 4), (i) => [i ? d.int(95, 130) : 0, i % 2 ? d.int(75, 100) : d.int(40, 60), d.int(430, 480)]));
      list.forEach(([x, h, w]) => d.put('hang', x + w * 0.62, h));
      abyss(d, list);
      return d.done('pendulum', endOf(list));
    },
    escapement: (d) => {
      const list = roof(d, d.n(3, 4), [172, 180], [240, 280], [100, 135], 36);
      list.forEach(([x, , w], i) => (i % 2 ? d.put('bob', x + w / 2) : d.row('arrow', x + w / 2 - 60, 3, 68)));
      split(d, list);
      return d.done('escapement', endOf(list) + 40, { rise: 'up' });
    },
  },
  // 南瓜夜路：小鬼從高處和地上輪流撲來；墓園的高柵欄
  pumpkin: {
    ambush: (d) => {
      const kinds = d.chance(0.5) ? (['fly', 'walk', 'arrow'] as const) : (['walk', 'arrow', 'fly'] as const);
      const moves = times(d.n(4, 6), (i): Move => (kinds[i % 3] === 'arrow' ? [['arrow', 'arrow', 'arrow'], 66] : [[kinds[i % 3]]]));
      return d.done('ambush', chain(d, 300, moves, ROOM + 14));
    },
    graveyard: (d) => {
      const moves = times(d.n(3, 4), (i): Move => (i % 2 ? [['arrow', 'arrow'], 68] : [d.chance(d.hard * 0.4) ? ['tall', 'tall'] : ['tall'], 60]));
      return d.done('graveyard', chain(d, 270, moves, ROOM + 24));
    },
    witchway: (d) => {
      const list = d.boards(240, [[0, 95, 170], ...times(d.n(3, 4), (i): [number, number, number] => [i ? d.int(150, 185) : 40, d.int(196, 212), d.int(200, 250)])]);
      const tops = list.slice(1);
      tops.forEach(([x, , w], i) => (i % 2 ? d.put('walk', x + w / 2) : d.put('fly', x + w / 2)));
      split(d, tops);
      return d.done('witchway', endOf(list) + 60);
    },
  },
  // 泡泡實驗室：管線上面跑、底下鑽；燒杯裡升起的平台
  lab: {
    pipes: (d) => {
      const list = d.boards(245, times(d.n(2, 3), (i) => [i ? d.int(130, 170) : 0, d.int(104, 118), d.int(430, 500)]));
      list.forEach(([x, h, w]) => {
        d.row('arrow', x + 130, Math.floor((w - 180) / 90), 88);
        d.put(d.of(['low', 'walk'] as const), x + w * 0.6, h);
      });
      split(d, list);
      return d.done('pipes', endOf(list) + 50);
    },
    beakers: (d) => {
      const list = d.boards(280, times(d.n(3, 4), (i) => [i ? d.int(100, 140) : 0, i % 2 ? d.int(120, 145) : d.int(45, 70), d.int(180, 240)]));
      abyss(d, list);
      list.forEach(([x, h, w], i) => i % 2 && d.mass(x, x + w, h + 40, ['band', 'thick'], true));
      return d.done('beakers', endOf(list), { rise: 'up' });
    },
    elevator: (d) => {
      const list = d.boards(265, times(d.n(3, 5), (i) => [i ? d.int(70, 105) : 0, i % 2 ? d.int(205, 225) : d.int(50, 70), d.int(230, 280)]));
      abyss(d, list);
      return d.done('elevator', endOf(list) + 20, { rise: d.of(['up', 'down'] as const) });
    },
  },
  // 音符舞台：跳跳蹲、跳跳蹲的節拍；琴鍵一高一低
  music: {
    beat: (d) => {
      const bar: Move[] = d.of([[[['low']], [['low']], [['hang']]], [[['hang']], [['low']], [['hang', 'hang'], 80]], [[['pop']], [['hang']], [['low', 'low'], 52]]]);
      const moves = times(d.n(2, 2), () => bar).flat();
      return d.done('beat', chain(d, 240, moves, ROOM - 6));
    },
    piano: (d) => {
      const list = d.boards(245, times(d.n(6, 8), (i) => [i ? 8 : 0, 55 + [0, 45, 0, 45, 0, 90, 45, 0, 45, 0][i], d.int(150, 175)]));
      list.forEach(([x, h, w], i) => i && i % 3 === 2 && d.put('low', x + w / 2, h));
      block(d, 'low', 430, endOf(list) - 120);
      d.main(...list.map((b) => ({ x: b[0] + b[2] / 2, min: 40 })));
      return d.done('piano', endOf(list) + 40);
    },
    solo: (d) => {
      const n = d.n(2, 3);
      const [stage] = roof(d, 1, [170, 180], [380 + n * 320, 420 + n * 320], [0, 0]);
      d.fill(480, endOf([stage]) - 60, [() => ({ w: 0, room: 35, obstacles: [['low', 0]] }), () => ({ w: 70, obstacles: [['arrow', 0], ['arrow', 70]] })]);
      times(n, (i) => (i % 2 ? d.row('arrow', stage[0] + 330 + i * 320, 2, 70, stage[1]) : d.above('low', stage[0] + 330 + i * 320, stage[1])));
      split(d, [stage]);
      return d.done('solo', endOf([stage]) + 40);
    },
  },
  // 雲端鐵道：斷掉的鐵軌，列車迎面而來；上下兩條鐵軌，斷的地方不一樣
  rail: {
    tracks: (d) => {
      const h = d.int(40, 60);
      const list = d.boards(255, times(d.n(2, 3), (i) => [i ? d.int(130, 180) : 0, h, d.int(500, 560)]));
      list.forEach(([x, , w]) => d.put(d.chance(0.7) ? 'roll' : 'walk', x + w / 2 + 25, h));
      abyss(d, list);
      return d.done('tracks', endOf(list));
    },
    twintrack: (d) => {
      const [low, high] = [d.int(38, 50), d.int(212, 225)];
      const bottom = d.boards(255, times(d.n(3, 3), (i) => [i ? d.int(120, 150) : 0, low, d.int(360, 420)]));
      const top = d.boards(255 + 330, times(bottom.length - 1, (i) => [i ? d.int(140, 170) : 0, high, d.int(320, 380)]));
      abyss(d, bottom);
      split(d, top);
      return d.done('twintrack', endOf(bottom) + 20);
    },
    tunnel: (d) => {
      const h = d.int(40, 55);
      const list = d.boards(255, times(2, (i) => [i ? d.int(130, 170) : 0, h, d.int(640, 700)]));
      list.forEach(([x], i) => {
        const end = d.row('hang', x + 230, d.int(2, 3), 78, h);
        if (i) d.put('low', end + 215, h);
      });
      list[1][2] += 60;
      abyss(d, list);
      return d.done('tunnel', endOf(list));
    },
  },
  // 雷雲龍巢：落雷和飛龍輪流；一大群飛龍，從上面越過或趴低
  storm: {
    thunder: (d) => {
      const moves = times(d.n(4, 6), (i): Move => ([[['drop', 'drop'], 55], [['arrow', 'arrow', 'arrow'], 66], [['dart']]] as const)[i % 3]);
      return d.done('thunder', chain(d, 280, moves, ROOM + 6));
    },
    dragons: (d) => {
      let x = 430;
      const backs: Boards = [];
      d.platforms.push([235, 90, 150]);
      times(d.n(2, 3), () => {
        const n = d.n(4, 6);
        d.row('arrow', x + 40, n, 72);
        backs.push([x - 10, d.int(180, 215), n * 72 + 40]);
        x += n * 72 + d.int(110, 150);
      });
      d.platforms.push(...backs);
      split(d, backs);
      return d.done('dragons', x - 20);
    },
    nest: (d) => {
      const list = d.boards(240, [[0, 90, 145], [20, 178, 145], [20, d.int(236, 250), d.int(420, 520)], [d.int(90, 130), d.int(150, 175), d.int(260, 320)]]);
      const [x, h, w] = list[2];
      d.row('arrow', x + w * 0.55, 2, 70, h);
      d.fill(520, endOf(list) - 60, [() => ({ w: 0, room: 15, obstacles: [['drop', 0]] }), ...CRAWL]);
      split(d, list.slice(2));
      return d.done('nest', endOf(list) + 50);
    },
  },
  // 星願之塔：一路往上爬，再從塔頂跳下來；學過的障礙隨機輪一遍
  wish: {
    tower: (d) => {
      const rise = d.int(62, 74);
      const list = d.boards(255, times(4, (i) => [i ? d.int(40, 70) : 0, 40 + i * rise, i > 2 ? d.int(300, 380) : d.int(150, 180)]));
      const [x, h, w] = list[3];
      abyss(d, list);
      d.mass(x + 20, x + w - 20, h + 38, ROWS.slice(0, 3), true);
      return d.done('tower', x + w + 120);
    },
    finale: (d) => {
      const all: Move[] = [[['low', 'low'], 52], [['hang', 'hang'], 80], [['stack']], [['arrow', 'arrow'], 68], [['pop']], [['roll']], [['drop']], [['fly']], [['bob']]];
      const left = [...all];
      const moves = times(d.n(4, 6), () => left.splice(Math.floor(d.g() * left.length), 1)[0]);
      return d.done('finale', chain(d, 280, moves, ROOM + 14));
    },
    stairway: (d) => {
      const list = d.boards(245, [95, 180, 95, 180, d.int(238, 252), 180].map((h, i): [number, number, number] => [i ? d.int(30, 60) : 0, h, d.int(180, 230)]));
      d.fill(400, endOf(list) - 60, CRAWL);
      split(d, [list[1], list[3], list[4]]);
      return d.done('stairway', endOf(list) + 50);
    },
  },
};

export const signatureIds = (map: MapId): string[] => Object.keys(SIGNATURES[map]);

/** 做出 map 的一段專屬路段；avoid 是剛出過的，換另一種 */
export function makeSignature(map: MapId, avoid: readonly string[], rng: Rng, hard: number, weights: Weights): Pattern {
  const ids = signatureIds(map).filter((id) => !avoid.includes(id));
  return SIGNATURES[map][pick(rng, ids)](new Draft(rng, hard, weights));
}
