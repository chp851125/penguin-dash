import type { Tag } from './patterns';

export interface MapDef {
  id: MapId;
  name: string;
  /** 1～5 星，也是片段難度的上限基準 */
  stars: 1 | 2 | 3 | 4 | 5;
  /** 一句話介紹這張地圖的節奏 */
  note: string;
  /** 前一張地圖達到這個分數就解鎖；或付 price 金幣 */
  goal: number;
  price: number;
  /** 各類片段出現的權重；沒列出的不會出現 */
  weights: Partial<Record<Tag, number>>;
}

export type MapId = 'cupcake' | 'matcha' | 'beach' | 'maple' | 'snow' | 'night' | 'jelly' | 'volcano' | 'cloudcity' | 'galaxy';

export const MAPS: readonly MapDef[] = [
  { id: 'cupcake', name: '杯子蛋糕丘', stars: 1, note: '跳、滑和小斷層，適合熱身', goal: 0, price: 0, weights: { jump: 4, slide: 3, pit: 3, foe: 3, mix: 2, platform: 1, tall: 1 } },
  { id: 'matcha', name: '抹茶森林', stars: 1, note: '樹幹平台很多，跳上去吃軟糖', goal: 4000, price: 500, weights: { platform: 6, foe: 3, pit: 2, jump: 2, slide: 2, mix: 2 } },
  { id: 'beach', name: '汽水海灘', stars: 2, note: '小心腳下的水窪', goal: 4000, price: 800, weights: { pit: 7, foe: 3, jump: 2, slide: 2, platform: 2 } },
  { id: 'maple', name: '楓糖峽谷', stars: 2, note: '高高的障礙要用二段跳', goal: 5000, price: 1200, weights: { tall: 6, foe: 3, pit: 2, jump: 2, platform: 2, slide: 1 } },
  { id: 'snow', name: '霜糖雪原', stars: 3, note: '一路滑行，抓準起身時機', goal: 5500, price: 1600, weights: { slide: 6, mix: 4, foe: 3, pit: 2, jump: 1 } },
  { id: 'night', name: '糖果夜市', stars: 3, note: '飄上飄下的障礙最難猜', goal: 6000, price: 2000, weights: { bob: 6, foe: 5, pit: 2, slide: 2, tall: 2, mix: 1 } },
  { id: 'jelly', name: '果凍海底', stars: 3, note: '踩著平台越過深溝', goal: 6000, price: 2500, weights: { platform: 5, pit: 5, foe: 3, bob: 2 } },
  { id: 'volcano', name: '巧克力火山', stars: 4, note: '注意地上的紅影，石頭要掉下來了', goal: 5000, price: 3000, weights: { drop: 6, foe: 3, pit: 3, tall: 2, slide: 2, mix: 1 } },
  { id: 'cloudcity', name: '棉花雲城', stars: 4, note: '雲與雲之間的長距離跳躍', goal: 6500, price: 3500, weights: { pit: 6, platform: 5, bob: 3, foe: 3, tall: 1 } },
  { id: 'galaxy', name: '彩虹銀河', stars: 5, note: '所有障礙全部出動', goal: 6000, price: 4000, weights: { mix: 5, foe: 4, pit: 4, drop: 3, bob: 3, tall: 3, platform: 2, slide: 2, jump: 1 } },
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
