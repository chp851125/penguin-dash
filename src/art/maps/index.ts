import type { MapId } from '../../core/maps';
import { cupcakeArt } from './cupcake';
import type { MapArt } from './kit';
import { matchaArt } from './matcha';

/** 每張地圖的繪圖資料；新增地圖時在這裡登記 */
export const MAP_ART: Record<MapId, MapArt> = {
  cupcake: cupcakeArt,
  matcha: matchaArt,
};
