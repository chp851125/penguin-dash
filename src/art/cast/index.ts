import type { CastId } from '../../core/roster';
import type { ArtDef } from '../bake';
import type { Pen } from '../Pen';
import { N_ART } from './n';
import { R_ART } from './r';
import { SR_ART } from './sr';
import { SSR_ART } from './ssr';
import { N2_ART } from './n2';
import { R2_ART } from './r2';
import { SR2_ART } from './sr2';
import { SSR2_ART } from './ssr2';
import { N3_ART } from './n3';
import { R3_ART } from './r3';
import { SR3_ART } from './sr3';
import { SSR3_ART } from './ssr3';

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
  /** 飛行或乘坐時踩的東西，原點在企鵝腳底，寬 240 以內、往下 80 */
  ride?: (p: Pen) => void;
}

export const CAST_ART: Record<CastId, CastArt> = { ...N_ART, ...R_ART, ...SR_ART, ...SSR_ART, ...N2_ART, ...R2_ART, ...SR2_ART, ...SSR2_ART, ...N3_ART, ...R3_ART, ...SR3_ART, ...SSR3_ART };
