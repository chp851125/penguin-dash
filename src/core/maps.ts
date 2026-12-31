import { MIN_PACE } from './body';
import type { Tag } from './patterns';
import type { Style } from './stages';

export interface MapDef {
  id: MapId;
  name: string;
  /** 一句話介紹這張地圖的節奏 */
  note: string;
  /** 前一張地圖達到這個分數就解鎖；或付 price 金幣 */
  goal: number;
  price: number;
  /** 這個場景拿手的地形；第二個給同一趟再回來時用 */
  styles: readonly [Style, Style];
  /** 一趟會經過的其他場景 */
  via: readonly [MapId, MapId, MapId, MapId];
  /** 0～1，越後面的地圖越難：起跑比較快，難的片段也比較早出現 */
  rank: number;
  /** 起跑速度（倍率） */
  pace: number;
  /** 各類片段出現的權重，決定這張地圖平常的特色 */
  weights: Partial<Record<Tag, number>>;
  trial?: Trial;
}

/** 這張地圖比較難的路段：每隔一段距離，連續出最拿手的片段。只是地圖的一部分，沒有提示也沒有獎勵 */
export interface Trial {
  tags: readonly Tag[];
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

/** 最後一張地圖起跑時比第一張快多少 */
const PACE_SPAN = 0.3;

const LIST: readonly Omit<MapDef, 'rank' | 'pace'>[] = [
  { id: 'cupcake', name: '杯子蛋糕丘', note: '跳、滑和小斷層輪流來', goal: 0, price: 0, styles: ['stairs', 'decks'], via: ['beach', 'matcha', 'bakery', 'night'], weights: { jump: 5, slide: 3, pit: 2, foe: 3, mix: 1 },
    trial: { tags: ['jump', 'foe'], first: 700, every: 900, seconds: 10 } },
  { id: 'matcha', name: '抹茶森林', note: '樹幹平台很多，跳上去吃軟糖', goal: 3000, price: 500, styles: ['decks', 'isles'], via: ['mushroom', 'onsen', 'jungle', 'cloudcity'], weights: { platform: 8, foe: 2, pit: 1, jump: 1, slide: 1 },
    trial: { tags: ['platform'], first: 800, every: 850, seconds: 10 } },
  { id: 'beach', name: '汽水海灘', note: '小心腳下的水窪', goal: 3000, price: 800, styles: ['isles', 'decks'], via: ['harbor', 'jelly', 'desert', 'cupcake'], weights: { pit: 8, foe: 2, jump: 1, slide: 2 },
    trial: { tags: ['pit'], first: 600, every: 800, seconds: 10 } },
  { id: 'maple', name: '楓糖峽谷', note: '高高的障礙，還有滾下來的木頭', goal: 3500, price: 1200, styles: ['spikes', 'stairs'], via: ['orchard', 'jungle', 'castle', 'snow'], weights: { tall: 7, roll: 3, foe: 2, pit: 1, slide: 2 },
    trial: { tags: ['roll', 'tall'], first: 900, every: 900, seconds: 10 } },
  { id: 'snow', name: '霜糖雪原', note: '一路滑行，抓準起身時機', goal: 3500, price: 1600, styles: ['tunnel', 'spikes'], via: ['crystal', 'maple', 'cloudcity', 'galaxy'], weights: { slide: 7, mix: 2, foe: 2, pit: 3 },
    trial: { tags: ['roll'], first: 750, every: 950, seconds: 10 } },
  { id: 'night', name: '糖果夜市', note: '飄上飄下的障礙最難猜', goal: 4000, price: 2000, styles: ['storm', 'decks'], via: ['circus', 'pumpkin', 'music', 'cupcake'], weights: { bob: 7, foe: 3, pit: 1, slide: 2, swarm: 1 },
    trial: { tags: ['swarm'], first: 850, every: 800, seconds: 12 } },
  { id: 'jelly', name: '果凍海底', note: '上下都有珊瑚，從窄縫鑽過去', goal: 4000, price: 2500, styles: ['tunnel', 'sky'], via: ['beach', 'crystal', 'lab', 'harbor'], weights: { gap: 6, platform: 3, pit: 2, foe: 2, slide: 1 },
    trial: { tags: ['gap'], first: 700, every: 850, seconds: 12 } },
  { id: 'volcano', name: '巧克力火山', note: '石頭從天上掉，地面也會冒岩漿', goal: 3500, price: 3000, styles: ['spikes', 'isles'], via: ['desert', 'castle', 'crystal', 'storm'], weights: { drop: 7, pop: 3, foe: 2, pit: 1 },
    trial: { tags: ['drop', 'pop'], first: 800, every: 800, seconds: 12 } },
  { id: 'cloudcity', name: '棉花雲城', note: '雲與雲之間的長距離跳躍', goal: 4500, price: 3500, styles: ['sky', 'isles'], via: ['rainy', 'meadow', 'rail', 'galaxy'], weights: { pit: 6, platform: 6, foe: 2, bob: 1 },
    trial: { tags: ['platform', 'pit'], first: 1000, every: 1000, seconds: 12 } },
  { id: 'galaxy', name: '彩虹銀河', note: '流星不斷從前方飛來', goal: 4500, price: 4000, styles: ['storm', 'sky'], via: ['night', 'lab', 'crystal', 'wish'], weights: { swarm: 6, bob: 3, foe: 2, pit: 2, tall: 2 },
    trial: { tags: ['swarm'], first: 600, every: 750, seconds: 12 } },
  { id: 'meadow', name: '風車花田', note: '敵人成群結隊，跳和蹲都要快', goal: 4500, price: 4500, styles: ['decks', 'storm'], via: ['orchard', 'onsen', 'cloudcity', 'maple'], weights: { foe: 9, jump: 2, pit: 1, slide: 1 },
    trial: { tags: ['foe'], first: 650, every: 750, seconds: 12 } },
  { id: 'desert', name: '砂糖沙漠', note: '流沙坑接著會冒出來的仙人掌', goal: 4500, price: 5000, styles: ['isles', 'spikes'], via: ['volcano', 'beach', 'toybox', 'castle'], weights: { pit: 5, pop: 5, tall: 2, foe: 2 },
    trial: { tags: ['pop'], first: 700, every: 900, seconds: 12 } },
  { id: 'onsen', name: '竹林溫泉', note: '蹲下、跳起，節奏換個不停', goal: 5000, price: 5500, styles: ['tunnel', 'stairs'], via: ['matcha', 'snow', 'rainy', 'night'], weights: { mix: 6, slide: 4, foe: 2, pit: 2 },
    trial: { tags: ['gap', 'slide'], first: 900, every: 850, seconds: 12 } },
  { id: 'mushroom', name: '蘑菇秘境', note: '踩著平台，躲開飄浮的小東西', goal: 5000, price: 6000, styles: ['decks', 'tunnel'], via: ['matcha', 'pumpkin', 'lab', 'jungle'], weights: { bob: 6, platform: 5, foe: 2, pit: 1 },
    trial: { tags: ['bob', 'slide'], first: 800, every: 900, seconds: 10, dark: true } },
  { id: 'toybox', name: '玩具工廠', note: '頭上掉玩具，前面滾來大球', goal: 5000, price: 6500, styles: ['storm', 'decks'], via: ['circus', 'bakery', 'clock', 'cupcake'], weights: { drop: 6, roll: 4, foe: 2, pit: 1, jump: 1 },
    trial: { tags: ['roll', 'drop'], first: 750, every: 800, seconds: 12 } },
  { id: 'castle', name: '薑餅古堡', note: '高牆、斷層和機關接連不斷', goal: 5500, price: 7000, styles: ['spikes', 'tunnel'], via: ['crystal', 'pumpkin', 'clock', 'volcano'], weights: { tall: 5, mix: 4, pit: 3, foe: 2, gap: 2 },
    trial: { tags: ['gap', 'pop'], first: 850, every: 800, seconds: 14 } },
  { id: 'bakery', name: '吐司工坊', note: '吐司會突然彈起來', goal: 5500, price: 7500, styles: ['stairs', 'storm'], via: ['cupcake', 'toybox', 'orchard', 'castle'], weights: { pop: 8, jump: 2, foe: 2, pit: 1, slide: 1 },
    trial: { tags: ['pop'], first: 600, every: 700, seconds: 12 } },
  { id: 'harbor', name: '海盜港灣', note: '踩著甲板，躲開對面的砲彈', goal: 5500, price: 8000, styles: ['decks', 'isles'], via: ['beach', 'storm', 'jelly', 'jungle'], weights: { swarm: 5, platform: 5, foe: 2, pit: 2 },
    trial: { tags: ['swarm'], first: 900, every: 900, seconds: 14 } },
  { id: 'jungle', name: '香蕉叢林', note: '樹屋平台和滾來的椰子', goal: 5500, price: 8500, styles: ['sky', 'decks'], via: ['matcha', 'harbor', 'mushroom', 'volcano'], weights: { platform: 5, roll: 5, foe: 3, pit: 1 },
    trial: { tags: ['roll'], first: 700, every: 850, seconds: 12 } },
  { id: 'crystal', name: '水晶洞窟', note: '洞頂很低，別跳太高', goal: 6000, price: 9000, styles: ['tunnel', 'isles'], via: ['jelly', 'castle', 'galaxy', 'snow'], weights: { gap: 8, foe: 2, pit: 2, tall: 1 },
    trial: { tags: ['gap'], first: 800, every: 900, seconds: 12, dark: true } },
  { id: 'circus', name: '星光馬戲團', note: '滾球、飛刀糖和空中飛人', goal: 6000, price: 9500, styles: ['storm', 'stairs'], via: ['night', 'toybox', 'music', 'meadow'], weights: { roll: 5, bob: 5, foe: 2, pit: 1, swarm: 1 },
    trial: { tags: ['roll', 'bob'], first: 650, every: 800, seconds: 12 } },
  { id: 'rainy', name: '雨傘小鎮', note: '雨滴一直掉下來，留意影子', goal: 6000, price: 10000, styles: ['storm', 'isles'], via: ['cloudcity', 'harbor', 'onsen', 'storm'], weights: { drop: 8, slide: 3, foe: 2, pit: 2 },
    trial: { tags: ['drop'], first: 700, every: 750, seconds: 14 } },
  { id: 'orchard', name: '蘋果果園', note: '又低又密的木箱，考驗連續跳', goal: 6000, price: 10500, styles: ['stairs', 'spikes'], via: ['meadow', 'maple', 'bakery', 'jungle'], weights: { jump: 7, drop: 3, foe: 3, pit: 3 },
    trial: { tags: ['jump'], first: 750, every: 700, seconds: 14 } },
  { id: 'clock', name: '齒輪鐘塔', note: '齒輪上上下下，縫隙很窄', goal: 6500, price: 11000, styles: ['tunnel', 'stairs'], via: ['castle', 'rail', 'lab', 'toybox'], weights: { bob: 5, gap: 5, foe: 2, pit: 2 },
    trial: { tags: ['bob', 'gap'], first: 900, every: 850, seconds: 14 } },
  { id: 'pumpkin', name: '南瓜夜路', note: '路燈會熄，小鬼從暗處飛來', goal: 6500, price: 11500, styles: ['spikes', 'storm'], via: ['night', 'mushroom', 'castle', 'rainy'], weights: { foe: 5, tall: 4, swarm: 3, pit: 2 },
    trial: { tags: ['swarm', 'foe'], first: 700, every: 850, seconds: 12, dark: true } },
  { id: 'lab', name: '泡泡實驗室', note: '地上冒泡泡，頭上有管線', goal: 6500, price: 12000, styles: ['tunnel', 'storm'], via: ['galaxy', 'jelly', 'clock', 'circus'], weights: { pop: 5, slide: 5, foe: 2, pit: 2 },
    trial: { tags: ['pop', 'slide'], first: 800, every: 800, seconds: 14 } },
  { id: 'music', name: '音符舞台', note: '跟著節拍跳和蹲', goal: 7000, price: 12500, styles: ['stairs', 'tunnel'], via: ['circus', 'night', 'rail', 'wish'], weights: { mix: 8, jump: 2, foe: 2, pit: 1 },
    trial: { tags: ['mix'], first: 700, every: 750, seconds: 14 } },
  { id: 'rail', name: '雲端鐵道', note: '鐵軌斷斷續續，列車迎面而來', goal: 7000, price: 13000, styles: ['isles', 'sky'], via: ['cloudcity', 'desert', 'storm', 'clock'], weights: { pit: 6, roll: 3, swarm: 3, foe: 4 },
    trial: { tags: ['pit', 'swarm'], first: 800, every: 800, seconds: 14 } },
  { id: 'storm', name: '雷雲龍巢', note: '落雷和飛龍一起來', goal: 7000, price: 13500, styles: ['storm', 'spikes'], via: ['rainy', 'galaxy', 'volcano', 'harbor'], weights: { drop: 5, swarm: 5, foe: 2, pit: 2 },
    trial: { tags: ['drop', 'swarm'], first: 600, every: 700, seconds: 14 } },
  { id: 'wish', name: '星願之塔', note: '學過的障礙全部一起來', goal: 7500, price: 14000, styles: ['sky', 'decks'], via: ['galaxy', 'cloudcity', 'castle', 'music'], weights: { gap: 3, swarm: 3, roll: 3, pop: 3, mix: 2, pit: 2, foe: 4, tall: 1, platform: 1 },
    trial: { tags: ['gap', 'swarm', 'roll', 'pop'], first: 900, every: 700, seconds: 16 } },
];

export const MAPS: readonly MapDef[] = LIST.map((m, i) => ({ ...m, rank: i / (LIST.length - 1), pace: MIN_PACE + (PACE_SPAN * i) / (LIST.length - 1), weights: { ...m.weights, stack: STACK_WEIGHT } }));

export const mapById = (id: string): MapDef => MAPS.find((m) => m.id === id) ?? MAPS[0];

/** 一趟裡的一關：場景、障礙和地形一起換 */
export interface Zone { scene: MapId; style: Style }

/** 第 n 關（從 0 起）。從自己的場景出發，每跑兩個別的場景回來一次；和上一關的地形一定不同 */
export function zoneAt(map: MapDef, n: number): Zone {
  const route = [map.id, map.via[0], map.via[1], map.id, map.via[2], map.via[3]];
  let zone: Zone = { scene: map.id, style: map.styles[0] };
  for (let i = 1; i <= n; i++) {
    const scene = route[i % route.length];
    const { styles } = mapById(scene);
    // 自己的場景第二次出現、或跑完一輪再來，都換另一種地形
    const [first, other] = (Math.floor(i / route.length) + Number(i % route.length === 3)) % 2 ? [styles[1], styles[0]] : styles;
    zone = { scene, style: zone.style === first ? other : first };
  }
  return zone;
}

/** 每張地圖固定的關卡種子：同一張地圖每次跑的配置都一樣 */
export const mapSeed = (id: MapId): number => [...id].reduce((n, c) => Math.imul(n, 31) + c.charCodeAt(0), 7) >>> 0;

/** 跑完一張地圖後，依最高分解鎖下一張；回傳新解鎖的地圖 */
export function unlockByScore(save: { maps: MapId[]; best: Record<string, number> }, played: MapId): MapDef | null {
  const next = MAPS[MAPS.findIndex((m) => m.id === played) + 1];
  if (!next || save.maps.includes(next.id) || (save.best[played] ?? 0) < next.goal) return null;
  save.maps.push(next.id);
  return next;
}
