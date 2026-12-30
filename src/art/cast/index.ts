import type { CastId } from '../../core/roster';
import type { ArtDef } from '../bake';
import type { Pen } from '../Pen';
import { N_ART } from './n';
import { R_ART } from './r';
import { SR_ART } from './sr';
import { SSR_ART } from './ssr';

/** 一隻新企鵝需要的全部美術 */
export interface CastArt {
  body: string;
  scarf: string;
  /** 以頭部圓心為原點；頭是半徑約 94 的圓，臉從 y = -48 往下 */
  hat: (p: Pen) => void;
  /** 代表物小圖，約 44x44、以中心為原點：同時當作別針和技能點心 */
  emblem: (p: Pen) => void;
  /** 搭檔的跑步動畫 */
  pet: ArtDef[];
  /** 飛行或乘坐時踩的東西，原點在企鵝腳底，寬 190、往下 80 */
  ride?: (p: Pen) => void;
}

export const CAST_ART: Record<CastId, CastArt> = { ...N_ART, ...R_ART, ...SR_ART, ...SSR_ART };
