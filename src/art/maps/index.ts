import type { MapId } from '../../core/maps';
import { beachArt } from './beach';
import { cloudcityArt } from './cloudcity';
import { cupcakeArt } from './cupcake';
import { galaxyArt } from './galaxy';
import { jellyArt } from './jelly';
import { ENEMIES } from './enemies';
import { hazards } from './hazards';
import type { FullMapArt, MapArt } from './kit';
import { mapleArt } from './maple';
import { matchaArt } from './matcha';
import { nightArt } from './night';
import { snowArt } from './snow';
import { volcanoArt } from './volcano';
import { castleArt } from './castle';
import { desertArt } from './desert';
import { meadowArt } from './meadow';
import { mushroomArt } from './mushroom';
import { onsenArt } from './onsen';
import { toyboxArt } from './toybox';
import { bakeryArt } from './bakery';
import { harborArt } from './harbor';
import { jungleArt } from './jungle';
import { crystalArt } from './crystal';
import { circusArt } from './circus';
import { rainyArt } from './rainy';
import { orchardArt } from './orchard';
import { clockArt } from './clock';
import { pumpkinArt } from './pumpkin';
import { labArt } from './lab';
import { musicArt } from './music';
import { railArt } from './rail';
import { stormArt } from './storm';
import { wishArt } from './wish';

const full = (id: MapId, art: MapArt): FullMapArt => ({ ...art, looks: { walk: [], fly: [], ...art.looks, ...ENEMIES[id], ...hazards(id) } });

/** 每張地圖的繪圖資料；新增地圖時在這裡登記 */
export const MAP_ART: Record<MapId, FullMapArt> = {
  cupcake: full('cupcake', cupcakeArt),
  matcha: full('matcha', matchaArt),
  beach: full('beach', beachArt),
  maple: full('maple', mapleArt),
  snow: full('snow', snowArt),
  night: full('night', nightArt),
  jelly: full('jelly', jellyArt),
  volcano: full('volcano', volcanoArt),
  cloudcity: full('cloudcity', cloudcityArt),
  galaxy: full('galaxy', galaxyArt),
  meadow: full('meadow', meadowArt),
  desert: full('desert', desertArt),
  onsen: full('onsen', onsenArt),
  mushroom: full('mushroom', mushroomArt),
  toybox: full('toybox', toyboxArt),
  castle: full('castle', castleArt),
  bakery: full('bakery', bakeryArt),
  harbor: full('harbor', harborArt),
  jungle: full('jungle', jungleArt),
  crystal: full('crystal', crystalArt),
  circus: full('circus', circusArt),
  rainy: full('rainy', rainyArt),
  orchard: full('orchard', orchardArt),
  clock: full('clock', clockArt),
  pumpkin: full('pumpkin', pumpkinArt),
  lab: full('lab', labArt),
  music: full('music', musicArt),
  rail: full('rail', railArt),
  storm: full('storm', stormArt),
  wish: full('wish', wishArt),
};
