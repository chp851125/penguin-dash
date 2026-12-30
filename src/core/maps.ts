import type { Tag } from './patterns';

export interface MapDef {
  id: MapId;
  name: string;
  /** 一句話介紹這張地圖的節奏 */
  note: string;
  /** 前一張地圖達到這個分數就解鎖；或付 price 金幣 */
  goal: number;
  price: number;
  /** 各類片段出現的權重，決定這張地圖平常的特色；難度每張地圖都一樣，由距離決定 */
  weights: Partial<Record<Tag, number>>;
  trial?: Trial;
}

/** 這張地圖自己的難關：在固定距離連續出幾段最拿手的片段，每張地圖難的地方都不一樣 */
export interface Trial {
  name: string;
  note: string;
  tags: readonly Tag[];
  /** 第一次出現的距離、之後每隔多遠（公尺），以及一次幾個片段 */
  first: number;
  every: number;
  size: number;
  /** 期間視線變暗，只看得到附近 */
  dark?: boolean;
}

export type MapId = 'cupcake' | 'matcha' | 'beach' | 'maple' | 'snow' | 'night' | 'jelly' | 'volcano' | 'cloudcity' | 'galaxy'
  | 'meadow' | 'desert' | 'onsen' | 'mushroom' | 'toybox' | 'castle' | 'bakery' | 'harbor' | 'jungle' | 'crystal'
  | 'circus' | 'rainy' | 'orchard' | 'clock' | 'pumpkin' | 'lab' | 'music' | 'rail' | 'storm' | 'wish';

export const MAPS: readonly MapDef[] = [
  { id: 'cupcake', name: '杯子蛋糕丘', note: '跳、滑和小斷層輪流來', goal: 0, price: 0, weights: { jump: 5, slide: 3, pit: 2, foe: 3, mix: 1 },
    trial: { name: '布丁大遊行', note: '看準節奏連續跳', tags: ['jump', 'foe'], first: 700, every: 900, size: 3 } },
  { id: 'matcha', name: '抹茶森林', note: '樹幹平台很多，跳上去吃軟糖', goal: 3000, price: 500, weights: { platform: 8, foe: 2, pit: 1, jump: 1, slide: 1 },
    trial: { name: '空中樹道', note: '別掉下去，平台上也有障礙', tags: ['platform'], first: 800, every: 850, size: 3 } },
  { id: 'beach', name: '汽水海灘', note: '小心腳下的水窪', goal: 3000, price: 800, weights: { pit: 8, foe: 2, jump: 1, slide: 2 },
    trial: { name: '連環水窪', note: '一個接一個，落地就要再跳', tags: ['pit'], first: 600, every: 800, size: 3 } },
  { id: 'maple', name: '楓糖峽谷', note: '高高的障礙，還有滾下來的木頭', goal: 3500, price: 1200, weights: { tall: 7, roll: 3, foe: 2, pit: 1, slide: 2 },
    trial: { name: '滾木下山', note: '木頭又高又寬，最高點再過去', tags: ['roll', 'tall'], first: 900, every: 900, size: 3 } },
  { id: 'snow', name: '霜糖雪原', note: '一路滑行，抓準起身時機', goal: 3500, price: 1600, weights: { slide: 8, mix: 2, foe: 2, pit: 1 },
    trial: { name: '雪球滾滾', note: '雪球從前面滾過來了', tags: ['roll'], first: 750, every: 950, size: 3 } },
  { id: 'night', name: '糖果夜市', note: '飄上飄下的障礙最難猜', goal: 4000, price: 2000, weights: { bob: 7, foe: 3, pit: 1, slide: 2, swarm: 1 },
    trial: { name: '煙火亂飛', note: '低的跳過、頭上的蹲下', tags: ['swarm'], first: 850, every: 800, size: 4 } },
  { id: 'jelly', name: '果凍海底', note: '上下都有珊瑚，從窄縫鑽過去', goal: 4000, price: 2500, weights: { gap: 6, platform: 3, pit: 2, foe: 2, slide: 1 },
    trial: { name: '珊瑚窄縫', note: '只能輕輕跳一下', tags: ['gap'], first: 700, every: 850, size: 4 } },
  { id: 'volcano', name: '巧克力火山', note: '石頭從天上掉，地面也會冒岩漿', goal: 3500, price: 3000, weights: { drop: 7, pop: 3, foe: 2, pit: 1 },
    trial: { name: '火山爆發', note: '看地上的紅影子', tags: ['drop', 'pop'], first: 800, every: 800, size: 4 } },
  { id: 'cloudcity', name: '棉花雲城', note: '雲與雲之間的長距離跳躍', goal: 4500, price: 3500, weights: { pit: 6, platform: 6, foe: 2, bob: 1 },
    trial: { name: '斷橋雲海', note: '腳下幾乎都是空的', tags: ['platform', 'pit'], first: 1000, every: 1000, size: 4 } },
  { id: 'galaxy', name: '彩虹銀河', note: '流星不斷從前方飛來', goal: 4500, price: 4000, weights: { swarm: 6, bob: 3, foe: 2, pit: 2, tall: 2 },
    trial: { name: '流星雨', note: '一整群流星飛過來了', tags: ['swarm'], first: 600, every: 750, size: 4 } },
  { id: 'meadow', name: '風車花田', note: '敵人成群結隊，跳和蹲都要快', goal: 4500, price: 4500, weights: { foe: 9, jump: 2, pit: 1, slide: 1 },
    trial: { name: '蜂群來襲', note: '牠們衝得比看起來快', tags: ['foe'], first: 650, every: 750, size: 4 } },
  { id: 'desert', name: '砂糖沙漠', note: '流沙坑接著會冒出來的仙人掌', goal: 4500, price: 5000, weights: { pit: 5, pop: 5, tall: 2, foe: 2 },
    trial: { name: '仙人掌地帶', note: '地上的裂縫就是要冒出來的地方', tags: ['pop'], first: 700, every: 900, size: 4 } },
  { id: 'onsen', name: '竹林溫泉', note: '蹲下、跳起，節奏換個不停', goal: 5000, price: 5500, weights: { mix: 6, slide: 4, foe: 2, pit: 2 },
    trial: { name: '竹筒窄道', note: '上下都是竹子，動作要小', tags: ['gap', 'slide'], first: 900, every: 850, size: 4 } },
  { id: 'mushroom', name: '蘑菇秘境', note: '踩著平台，躲開飄浮的小東西', goal: 5000, price: 6000, weights: { bob: 6, platform: 5, foe: 2, pit: 1 },
    trial: { name: '夜霧降臨', note: '看不遠，靠近才看得清楚', tags: ['bob', 'slide'], first: 800, every: 900, size: 3, dark: true } },
  { id: 'toybox', name: '玩具工廠', note: '頭上掉玩具，前面滾來大球', goal: 5000, price: 6500, weights: { drop: 6, roll: 4, foe: 2, pit: 1, jump: 1 },
    trial: { name: '輸送帶暴走', note: '大球和玩具一起來', tags: ['roll', 'drop'], first: 750, every: 800, size: 4 } },
  { id: 'castle', name: '薑餅古堡', note: '高牆、斷層和機關接連不斷', goal: 5500, price: 7000, weights: { tall: 5, mix: 4, pit: 3, foe: 2, gap: 2 },
    trial: { name: '機關長廊', note: '天花板和地板都有陷阱', tags: ['gap', 'pop'], first: 850, every: 800, size: 5 } },
  { id: 'bakery', name: '吐司工坊', note: '吐司會突然彈起來', goal: 5500, price: 7500, weights: { pop: 8, jump: 2, foe: 2, pit: 1, slide: 1 },
    trial: { name: '吐司大爆彈', note: '熱騰騰的吐司連續彈出', tags: ['pop'], first: 600, every: 700, size: 4 } },
  { id: 'harbor', name: '海盜港灣', note: '踩著甲板，躲開對面的砲彈', goal: 5500, price: 8000, weights: { swarm: 5, platform: 5, foe: 2, pit: 2 },
    trial: { name: '砲火齊發', note: '對面的船開砲了', tags: ['swarm'], first: 900, every: 900, size: 5 } },
  { id: 'jungle', name: '香蕉叢林', note: '樹屋平台和滾來的椰子', goal: 5500, price: 8500, weights: { platform: 5, roll: 5, foe: 3, pit: 1 },
    trial: { name: '椰子坍方', note: '椰子一顆接一顆', tags: ['roll'], first: 700, every: 850, size: 4 } },
  { id: 'crystal', name: '水晶洞窟', note: '洞頂很低，別跳太高', goal: 6000, price: 9000, weights: { gap: 8, foe: 2, pit: 2, tall: 1 },
    trial: { name: '燈火熄滅', note: '洞裡暗下來了，慢慢看清楚再跳', tags: ['gap'], first: 800, every: 900, size: 4, dark: true } },
  { id: 'circus', name: '星光馬戲團', note: '滾球、飛刀糖和空中飛人', goal: 6000, price: 9500, weights: { roll: 5, bob: 5, foe: 2, pit: 1, swarm: 1 },
    trial: { name: '大球馬戲', note: '踩不得，只能跳過去', tags: ['roll', 'bob'], first: 650, every: 800, size: 4 } },
  { id: 'rainy', name: '雨傘小鎮', note: '雨滴一直掉下來，留意影子', goal: 6000, price: 10000, weights: { drop: 8, slide: 3, foe: 2, pit: 2 },
    trial: { name: '傾盆大雨', note: '雨越下越大', tags: ['drop'], first: 700, every: 750, size: 5 } },
  { id: 'orchard', name: '蘋果果園', note: '又低又密的木箱，考驗連續跳', goal: 6000, price: 10500, weights: { jump: 7, drop: 3, foe: 3, pit: 3 },
    trial: { name: '木箱大陣', note: '一口氣跳過整排木箱', tags: ['jump'], first: 750, every: 700, size: 5 } },
  { id: 'clock', name: '齒輪鐘塔', note: '齒輪上上下下，縫隙很窄', goal: 6500, price: 11000, weights: { bob: 5, gap: 5, foe: 2, pit: 2 },
    trial: { name: '整點報時', note: '齒輪同時轉起來了', tags: ['bob', 'gap'], first: 900, every: 850, size: 5 } },
  { id: 'pumpkin', name: '南瓜夜路', note: '路燈會熄，小鬼從暗處飛來', goal: 6500, price: 11500, weights: { foe: 5, tall: 4, swarm: 3, pit: 2 },
    trial: { name: '百鬼夜行', note: '路燈熄了，注意前面的動靜', tags: ['swarm', 'foe'], first: 700, every: 850, size: 4, dark: true } },
  { id: 'lab', name: '泡泡實驗室', note: '地上冒泡泡，頭上有管線', goal: 6500, price: 12000, weights: { pop: 5, slide: 5, foe: 2, pit: 2 },
    trial: { name: '實驗失敗', note: '蹲下和跳起要馬上切換', tags: ['pop', 'slide'], first: 800, every: 800, size: 5 } },
  { id: 'music', name: '音符舞台', note: '跟著節拍跳和蹲', goal: 7000, price: 12500, weights: { mix: 8, jump: 2, foe: 2, pit: 1 },
    trial: { name: '安可曲', note: '節拍加快，跳蹲跳蹲', tags: ['mix'], first: 700, every: 750, size: 5 } },
  { id: 'rail', name: '雲端鐵道', note: '鐵軌斷斷續續，列車迎面而來', goal: 7000, price: 13000, weights: { pit: 6, roll: 3, swarm: 3, foe: 2 },
    trial: { name: '斷軌加速', note: '跳過斷軌，還要躲飛來的零件', tags: ['pit', 'swarm'], first: 800, every: 800, size: 5 } },
  { id: 'storm', name: '雷雲龍巢', note: '落雷和飛龍一起來', goal: 7000, price: 13500, weights: { drop: 5, swarm: 5, foe: 2, pit: 2 },
    trial: { name: '雷雨龍捲', note: '上面、前面都有東西', tags: ['drop', 'swarm'], first: 600, every: 700, size: 5 } },
  { id: 'wish', name: '星願之塔', note: '所有難關全部出動', goal: 7500, price: 14000, weights: { gap: 3, swarm: 3, roll: 3, pop: 3, mix: 2, pit: 2, foe: 2, tall: 1, platform: 1 },
    trial: { name: '最後的願望', note: '把學會的全部用上', tags: ['gap', 'swarm', 'roll', 'pop'], first: 900, every: 700, size: 6 } },
];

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
