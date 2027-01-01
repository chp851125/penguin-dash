import { MAX_PACE } from './body';
import type { Tag } from './patterns';

export type Stars = 1 | 2 | 3 | 4 | 5;

export interface MapDef {
  id: MapId;
  name: string;
  /** 一句話介紹這張地圖的節奏 */
  note: string;
  /** 前一張地圖達到這個分數就解鎖；或付 price 金幣 */
  goal: number;
  price: number;
  /** 1～5 顆星的難度，顯示在選圖畫面；起跑速度、最高速度、障礙難度都跟著它 */
  stars: Stars;
  /** 0～1，星星越多越難：難的片段比較早出現 */
  rank: number;
  /** 起跑速度、最高速度（倍率） */
  pace: number;
  top: number;
  /** 金牌要幾分 */
  gold: number;
  /** 撞到障礙扣的體力倍率 */
  sting: number;
  /** 開場暖身用的手排片段各類的權重；整張地圖怎麼跑在 courses.ts */
  weights: Partial<Record<Tag, number>>;
  trial?: Trial;
}

/** 這張地圖比較難的路段：每隔一段距離，連續出主要跑法，而且更密。只是地圖的一部分，沒有提示也沒有獎勵 */
export interface Trial {
  /** 第一次出現的距離、結束後隔多遠再來（公尺），以及一次至少跑幾秒 */
  first: number;
  every: number;
  seconds: number;
  /** 期間視線變暗，只看得到附近 */
  dark?: boolean;
}

export type MapId = 'cupcake' | 'matcha' | 'beach' | 'maple' | 'snow' | 'night' | 'jelly' | 'volcano' | 'cloudcity' | 'galaxy'
  | 'meadow' | 'desert' | 'onsen' | 'mushroom' | 'toybox' | 'castle' | 'bakery' | 'harbor' | 'jungle' | 'crystal'
  | 'circus' | 'rainy' | 'orchard' | 'clock' | 'pumpkin' | 'lab' | 'music' | 'rail' | 'storm' | 'wish';

/** 雙層障礙每張地圖都有，出現的權重相同 */
const STACK_WEIGHT = 3;

/** 依星級的起跑速度與最高速度；3 顆星以上過了 3,000 公尺還會繼續加速，到 6,000 公尺才停 */
const PACE: Record<Stars, readonly [start: number, top: number]> = { 1: [1.25, MAX_PACE], 2: [1.35, MAX_PACE], 3: [1.5, 1.95], 4: [1.7, 2.2], 5: [1.85, 2.45] };
/** 撞到障礙扣的體力倍率：越難的地圖越痛 */
const STING: Record<Stars, number> = { 1: 1.15, 2: 1.25, 3: 1.35, 4: 1.5, 5: 1.6 };

/** 每張地圖的金牌分數。用測試機器人（SSR、SR 各 5 級，沒帶寶物）一次都沒撞的分數往上加兩成，所以要跑得熟，再配好寶物和夥伴 */
const GOLD: Record<MapId, number> = {
  cupcake: 34000, matcha: 36000, beach: 34000, maple: 39000, snow: 49000, night: 35000,
  jelly: 46000, volcano: 36000, cloudcity: 39000, galaxy: 34000, meadow: 34000, desert: 43000,
  onsen: 43000, mushroom: 34000, toybox: 41000, castle: 48000, bakery: 47000, harbor: 38000,
  jungle: 35000, crystal: 48000, circus: 56000, rainy: 58000, orchard: 60000, clock: 34000,
  pumpkin: 42000, lab: 53000, music: 40000, rail: 44000, storm: 38000, wish: 49000,
};

const LIST: readonly Omit<MapDef, 'rank' | 'pace' | 'top' | 'sting' | 'gold'>[] = [
  { id: 'cupcake', name: '杯子蛋糕丘', stars: 1, note: '大片點心，偶爾跳一下', goal: 0, price: 0, weights: { jump: 5, slide: 3, pit: 2, foe: 3, mix: 1 },
    trial: { first: 700, every: 900, seconds: 10 } },
  { id: 'matcha', name: '抹茶森林', stars: 2, note: '三層樹屋，想走哪層都可以', goal: 3000, price: 500, weights: { platform: 8, foe: 2, pit: 1, jump: 1, slide: 1 },
    trial: { first: 800, every: 850, seconds: 10 } },
  { id: 'beach', name: '汽水海灘', stars: 2, note: '一座一座小島連著跳', goal: 3000, price: 800, weights: { pit: 8, foe: 2, jump: 1, slide: 2 },
    trial: { first: 600, every: 800, seconds: 10 } },
  { id: 'maple', name: '楓糖峽谷', stars: 3, note: '一道道高牆，記得二段跳', goal: 3500, price: 1200, weights: { tall: 7, roll: 3, foe: 2, pit: 1, slide: 2 },
    trial: { first: 900, every: 900, seconds: 10 } },
  { id: 'snow', name: '霜糖雪原', stars: 2, note: '一路滑行，抓準起身時機', goal: 3500, price: 1600, weights: { slide: 7, mix: 2, foe: 2, pit: 3 },
    trial: { first: 750, every: 950, seconds: 10 } },
  { id: 'night', name: '糖果夜市', stars: 3, note: '飄上飄下的障礙最難猜', goal: 4000, price: 2000, weights: { bob: 7, foe: 3, pit: 1, slide: 2, swarm: 1 },
    trial: { first: 850, every: 800, seconds: 12 } },
  { id: 'jelly', name: '果凍海底', stars: 3, note: '上下都有珊瑚，從窄縫鑽過去', goal: 4000, price: 2500, weights: { gap: 6, platform: 3, pit: 2, foe: 2, slide: 1 },
    trial: { first: 700, every: 850, seconds: 12 } },
  { id: 'volcano', name: '巧克力火山', stars: 5, note: '岩漿坑、噴火和吊鍋一個接一個', goal: 3500, price: 3000, weights: { drop: 7, pop: 3, foe: 2, pit: 1 },
    trial: { first: 800, every: 800, seconds: 12 } },
  { id: 'cloudcity', name: '棉花雲城', stars: 3, note: '雲與雲之間的長距離跳躍', goal: 3000, price: 3500, weights: { pit: 6, platform: 6, foe: 2, bob: 1 },
    trial: { first: 1000, every: 1000, seconds: 12 } },
  { id: 'galaxy', name: '彩虹銀河', stars: 4, note: '流星不斷從前方飛來', goal: 4500, price: 4000, weights: { swarm: 6, bob: 3, foe: 2, pit: 2, tall: 2 },
    trial: { first: 600, every: 750, seconds: 12 } },
  { id: 'meadow', name: '風車花田', stars: 2, note: '敵人成群結隊，跳和蹲都要快', goal: 4500, price: 4500, weights: { foe: 9, jump: 2, pit: 1, slide: 1 },
    trial: { first: 650, every: 750, seconds: 12 } },
  { id: 'desert', name: '砂糖沙漠', stars: 2, note: '滿地流沙坑，每塊地只夠落腳', goal: 4500, price: 5000, weights: { pit: 5, pop: 5, tall: 2, foe: 2 },
    trial: { first: 700, every: 900, seconds: 12 } },
  { id: 'onsen', name: '竹林溫泉', stars: 3, note: '蹲下、跳起，節奏換個不停', goal: 5000, price: 5500, weights: { mix: 6, slide: 4, foe: 2, pit: 2 },
    trial: { first: 900, every: 850, seconds: 12 } },
  { id: 'mushroom', name: '蘑菇秘境', stars: 3, note: '在高高低低的傘頂上散步', goal: 5000, price: 6000, weights: { bob: 6, platform: 5, foe: 2, pit: 1 },
    trial: { first: 800, every: 900, seconds: 10, dark: true } },
  { id: 'toybox', name: '玩具工廠', stars: 3, note: '又長又斷的輸送帶，頭上還會掉玩具', goal: 5000, price: 6500, weights: { drop: 6, roll: 4, foe: 2, pit: 1, jump: 1 },
    trial: { first: 750, every: 800, seconds: 12 } },
  { id: 'castle', name: '薑餅古堡', stars: 5, note: '斷橋上全是機關，頭頂還有尖刺', goal: 5500, price: 7000, weights: { tall: 5, mix: 4, pit: 3, foe: 2, gap: 2 },
    trial: { first: 850, every: 800, seconds: 14 } },
  { id: 'bakery', name: '吐司工坊', stars: 3, note: '吐司會突然彈起來', goal: 3500, price: 7500, weights: { pop: 8, jump: 2, foe: 2, pit: 1, slide: 1 },
    trial: { first: 600, every: 700, seconds: 12 } },
  { id: 'harbor', name: '海盜港灣', stars: 4, note: '上下兩層甲板，躲開對面的砲彈', goal: 5500, price: 8000, weights: { swarm: 5, platform: 5, foe: 2, pit: 2 },
    trial: { first: 900, every: 900, seconds: 14 } },
  { id: 'jungle', name: '香蕉叢林', stars: 3, note: '樹屋在上、滾來的椰子在下', goal: 5500, price: 8500, weights: { platform: 5, roll: 5, foe: 3, pit: 1 },
    trial: { first: 700, every: 850, seconds: 12 } },
  { id: 'crystal', name: '水晶洞窟', stars: 4, note: '洞頂很低，別跳太高', goal: 6000, price: 9000, weights: { gap: 8, foe: 2, pit: 2, tall: 1 },
    trial: { first: 800, every: 900, seconds: 12, dark: true } },
  { id: 'circus', name: '星光馬戲團', stars: 4, note: '高空一格一格飛過去，掉下來就躲滾球', goal: 6000, price: 9500, weights: { roll: 5, bob: 5, foe: 2, pit: 1, swarm: 1 },
    trial: { first: 650, every: 800, seconds: 12 } },
  { id: 'rainy', name: '雨傘小鎮', stars: 3, note: '雨滴一直掉下來，留意影子', goal: 6000, price: 10000, weights: { drop: 8, slide: 3, foe: 2, pit: 2 },
    trial: { first: 700, every: 750, seconds: 14 } },
  { id: 'orchard', name: '蘋果果園', stars: 4, note: '又低又密的木箱，考驗連續跳', goal: 6000, price: 10500, weights: { jump: 7, drop: 3, foe: 3, pit: 3 },
    trial: { first: 750, every: 700, seconds: 14 } },
  { id: 'clock', name: '齒輪鐘塔', stars: 4, note: '齒輪平台上上下下，走近才升起', goal: 6500, price: 11000, weights: { bob: 5, gap: 5, foe: 2, pit: 2 },
    trial: { first: 900, every: 850, seconds: 14 } },
  { id: 'pumpkin', name: '南瓜夜路', stars: 5, note: '小鬼一群一群衝過來，天上地下都有', goal: 6500, price: 11500, weights: { foe: 5, tall: 4, swarm: 3, pit: 2 },
    trial: { first: 700, every: 850, seconds: 12, dark: true } },
  { id: 'lab', name: '泡泡實驗室', stars: 4, note: '長長的管線要爬過去，出來馬上冒泡泡', goal: 4000, price: 12000, weights: { pop: 5, slide: 5, foe: 2, pit: 2 },
    trial: { first: 800, every: 800, seconds: 14 } },
  { id: 'music', name: '音符舞台', stars: 4, note: '跟著節拍跳和蹲', goal: 7000, price: 12500, weights: { mix: 8, jump: 2, foe: 2, pit: 1 },
    trial: { first: 700, every: 750, seconds: 14 } },
  { id: 'rail', name: '雲端鐵道', stars: 4, note: '鐵軌斷得很開，列車迎面而來', goal: 7000, price: 13000, weights: { pit: 6, roll: 3, swarm: 3, foe: 4 },
    trial: { first: 800, every: 800, seconds: 14 } },
  { id: 'storm', name: '雷雲龍巢', stars: 5, note: '雲朵跳台接著落雷和彈幕', goal: 7000, price: 13500, weights: { drop: 5, swarm: 5, foe: 2, pit: 2 },
    trial: { first: 600, every: 700, seconds: 14 } },
  { id: 'wish', name: '星願之塔', stars: 5, note: '學過的障礙全部一起來', goal: 4500, price: 14000, weights: { gap: 3, swarm: 3, roll: 3, pop: 3, mix: 2, pit: 2, foe: 4, tall: 1, platform: 1 },
    trial: { first: 900, every: 700, seconds: 16 } },
];

export const MAPS: readonly MapDef[] = LIST.map((m) => ({ ...m, rank: (m.stars - 1) / 4, pace: PACE[m.stars][0], top: PACE[m.stars][1], sting: STING[m.stars], gold: GOLD[m.id], weights: { ...m.weights, stack: STACK_WEIGHT } }));

export const mapById = (id: string): MapDef => MAPS.find((m) => m.id === id) ?? MAPS[0];

/** 每張地圖固定的關卡種子：同一張地圖每次跑的配置都一樣 */
export const mapSeed = (id: MapId): number => [...id].reduce((n, c) => Math.imul(n, 31) + c.charCodeAt(0), 7) >>> 0;

/** 跑完一張地圖後，依最高分解鎖下一張；回傳新解鎖的地圖 */
export function unlockByScore(save: { maps: MapId[]; best: Record<string, number> }, played: MapId): MapDef | null {
  const next = MAPS[MAPS.findIndex((m) => m.id === played) + 1];
  if (!next || save.maps.includes(next.id) || (save.best[played] ?? 0) < next.goal) return null;
  save.maps.push(next.id);
  return next;
}
