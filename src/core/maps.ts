import type { Tag } from './patterns';

export interface MapDef {
  id: MapId;
  name: string;
  /** 1～5 星，也是片段難度的上限基準 */
  stars: 1 | 2 | 3 | 4 | 5;
  /** 一句話介紹這張地圖的節奏 */
  note: string;
  /** 各類片段出現的權重；沒列出的不會出現 */
  weights: Partial<Record<Tag, number>>;
}

export type MapId = 'cupcake' | 'matcha' | 'beach' | 'maple' | 'snow' | 'night' | 'jelly' | 'volcano' | 'cloudcity' | 'galaxy';

export const MAPS: readonly MapDef[] = [
  { id: 'cupcake', name: '杯子蛋糕丘', stars: 1, note: '單純的跳與滑，適合熱身', weights: { jump: 5, slide: 4, mix: 2, platform: 1, tall: 1 } },
  { id: 'matcha', name: '抹茶森林', stars: 1, note: '樹幹平台很多，跳上去吃軟糖', weights: { platform: 6, jump: 3, slide: 2, mix: 2 } },
  { id: 'beach', name: '汽水海灘', stars: 2, note: '小心腳下的水窪', weights: { pit: 6, jump: 3, slide: 2, platform: 2 } },
  { id: 'maple', name: '楓糖峽谷', stars: 2, note: '高高的障礙要用二段跳', weights: { tall: 6, jump: 3, platform: 2, slide: 1 } },
  { id: 'snow', name: '霜糖雪原', stars: 3, note: '一路滑行，抓準起身時機', weights: { slide: 6, mix: 4, jump: 2 } },
  { id: 'night', name: '糖果夜市', stars: 3, note: '飄上飄下的障礙最難猜', weights: { bob: 6, jump: 2, slide: 2, tall: 2, mix: 1 } },
  { id: 'jelly', name: '果凍海底', stars: 3, note: '踩著平台越過深溝', weights: { platform: 5, pit: 5, bob: 2, jump: 1 } },
  { id: 'volcano', name: '巧克力火山', stars: 4, note: '注意地上的紅影，石頭要掉下來了', weights: { drop: 6, tall: 2, jump: 2, slide: 2, mix: 1 } },
  { id: 'cloudcity', name: '棉花雲城', stars: 4, note: '雲與雲之間的長距離跳躍', weights: { pit: 5, platform: 5, bob: 3, tall: 1 } },
  { id: 'galaxy', name: '彩虹銀河', stars: 5, note: '所有障礙全部出動', weights: { mix: 5, drop: 3, bob: 3, tall: 3, pit: 3, platform: 2, slide: 2, jump: 1 } },
];

export const mapById = (id: string): MapDef => MAPS.find((m) => m.id === id) ?? MAPS[0];
