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

export type MapId = 'cupcake' | 'matcha';

export const MAPS: readonly MapDef[] = [
  { id: 'cupcake', name: '杯子蛋糕丘', stars: 1, note: '單純的跳與滑，適合熱身', weights: { jump: 5, slide: 4, mix: 2, platform: 1, tall: 1 } },
  { id: 'matcha', name: '抹茶森林', stars: 1, note: '樹幹平台很多，跳上去吃軟糖', weights: { platform: 6, jump: 3, slide: 2, mix: 2 } },
];

export const mapById = (id: string): MapDef => MAPS.find((m) => m.id === id) ?? MAPS[0];
