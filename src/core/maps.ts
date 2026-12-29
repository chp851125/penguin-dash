import type { Tag } from './patterns';

export interface MapDef {
  id: string;
  name: string;
  /** 1～5 星，也是片段難度的上限基準 */
  stars: 1 | 2 | 3 | 4 | 5;
  /** 各類片段出現的權重；沒列出的不會出現 */
  weights: Partial<Record<Tag, number>>;
}

export const MAPS: readonly MapDef[] = [
  { id: 'cupcake', name: '杯子蛋糕丘', stars: 1, weights: { jump: 5, slide: 4, mix: 2, platform: 1, tall: 1 } },
];
