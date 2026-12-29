import type { MapId } from '../../core/maps';
import { beachArt } from './beach';
import { cloudcityArt } from './cloudcity';
import { cupcakeArt } from './cupcake';
import { galaxyArt } from './galaxy';
import { jellyArt } from './jelly';
import type { MapArt } from './kit';
import { mapleArt } from './maple';
import { matchaArt } from './matcha';
import { nightArt } from './night';
import { snowArt } from './snow';
import { volcanoArt } from './volcano';

/** 每張地圖的繪圖資料；新增地圖時在這裡登記 */
export const MAP_ART: Record<MapId, MapArt> = {
  cupcake: cupcakeArt,
  matcha: matchaArt,
  beach: beachArt,
  maple: mapleArt,
  snow: snowArt,
  night: nightArt,
  jelly: jellyArt,
  volcano: volcanoArt,
  cloudcity: cloudcityArt,
  galaxy: galaxyArt,
};
