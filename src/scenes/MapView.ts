import * as Phaser from 'phaser';
import { ART_SCALE, bake, placeArt, type ArtDef } from '../art/bake';
import { MAP_ART } from '../art/maps';
import { Pen } from '../art/Pen';
import { COVER, GAME_HEIGHT, GAME_WIDTH, GROUND_Y } from '../config';
import { view } from '../screen';
import type { MapId } from '../core/maps';

let loaded: MapId | null = null;

/** 背景層數多又大張，最多用 2 倍解析度，省手機記憶體 */
const BACK_SCALE = Math.min(ART_SCALE, 2);

/** 後面的景物捲得比地面慢很多，跑快時眼睛才有穩定的東西可以看 */
const CALM = 0.3;
/** 遠景蓋一層天空的顏色，讓障礙和食物比背景清楚 */
const HAZE = 0.3;
const MOTES = 7;

/** 圖磚上下各切掉一點，避免取樣到另一側而出現細線 */
const EDGE = 1;

/** 地圖貼圖的 key 前綴 */
export const mapKey = (id: MapId, part: string): string => `map-${id}-${part}`;

/** 背景、遠景與地面。同時只保留一張地圖的貼圖，避免占用太多記憶體 */
export class MapView {
  private readonly motes: Phaser.GameObjects.Image[];
  private readonly sky: Phaser.GameObjects.Image;
  private readonly tiles: { sprite: Phaser.GameObjects.TileSprite; speed: number }[];

  constructor(scene: Phaser.Scene, id: MapId) {
    if (loaded && loaded !== id) {
      const old = mapKey(loaded, '');
      scene.textures.getTextureKeys().filter((key) => key.startsWith(old)).forEach((key) => scene.textures.remove(key));
    }
    loaded = id;
    const art = MAP_ART[id];
    bake(scene, mapKey(id, 'sky'), art.sky, BACK_SCALE);
    this.sky = scene.add.image(0, 0, mapKey(id, 'sky')).setOrigin(0);
    const strip = (part: string, def: ArtDef, y: number, speed: number, alpha = 1): { sprite: Phaser.GameObjects.TileSprite; speed: number } => {
      const key = mapKey(id, part);
      bake(scene, key, def, BACK_SCALE);
      return { speed, sprite: scene.add.tileSprite(COVER.x, y + EDGE, COVER.w, def.h - EDGE * 2, key).setOrigin(0).setTileScale(1 / BACK_SCALE).setTilePosition(0, EDGE * BACK_SCALE).setAlpha(alpha) };
    };
    const back = art.layers.map((l, i) => strip(`layer${i}`, l.art, l.top ?? GROUND_Y - l.art.oy, l.speed * CALM, l.alpha));
    const { width: skyW, height: skyH } = scene.textures.get(mapKey(id, 'sky')).getSourceImage();
    const air = scene.textures.getPixel(skyW / 2, skyH * 0.6, mapKey(id, 'sky'));
    scene.add.rectangle(COVER.x, COVER.y, COVER.w, COVER.h, air?.color ?? 0xffffff, HAZE).setOrigin(0);
    this.tiles = [
      ...back,
      strip('ground', art.ground, GROUND_Y - art.ground.oy, 1),
    ];
    // 螢幕比 16:9 高時，地面磚下方用同色的地底補滿
    const { width, height } = scene.textures.get(mapKey(id, 'ground')).getSourceImage();
    const deep = scene.textures.getPixel(width / 2, height - 4, mapKey(id, 'ground'));
    const bottom = GROUND_Y - art.ground.oy + art.ground.h - 2;
    scene.add.rectangle(COVER.x, bottom, COVER.w, COVER.y + COVER.h + GAME_HEIGHT, deep?.color ?? 0x2c2f63).setOrigin(0);
    const kinds = art.ambient ?? [];
    kinds.forEach((def, i) => bake(scene, mapKey(id, `mote${i}`), def));
    this.motes = kinds.length ? Array.from({ length: MOTES }, (_, i) => placeArt(scene, mapKey(id, `mote${i % kinds.length}`), kinds[i % kinds.length], 0, 0).setScale((0.5 + (i % 4) * 0.16) / ART_SCALE).setAlpha(0.5)) : [];
  }

  /** distance：鏡頭已前進的距離（遊戲座標） */
  scrollTo(distance: number): void {
    // 天空等比放大到蓋滿寬度，太陽、彩虹不會變形
    this.sky.setX(view.left).setScale(view.width / GAME_WIDTH / BACK_SCALE);
    this.tiles.forEach(({ sprite, speed }) => {
      sprite.tilePositionX = (distance * speed + COVER.x) * BACK_SCALE;
    });
    // 飄落位置只由距離決定，暫停時會跟著停
    this.motes.forEach((mote, i) => {
      const span = view.width + 60;
      const x = i * 173 - distance * (0.1 + (i % 5) * 0.02);
      mote.setPosition((((x % span) + span) % span) - 30 + view.left, ((i * 97 + distance * (0.03 + (i % 3) * 0.01)) % (GROUND_Y + 20)) - 20 + Math.sin(distance * 0.002 + i) * 14);
      mote.setRotation(distance * 0.0012 * (i % 2 ? 1 : -1) + i);
    });
  }
}

const THUMB = { w: 480, h: 270 };

/** 選圖用的小縮圖：直接用地圖的繪圖資料畫在小畫布上 */
export function mapThumb(scene: Phaser.Scene, id: MapId): string {
  const key = `thumb-${id}`;
  if (scene.textures.exists(key)) return key;
  const tex = scene.textures.createCanvas(key, THUMB.w, THUMB.h);
  if (!tex) throw new Error(`無法建立縮圖 ${id}`);
  const ctx = tex.getContext();
  const k = THUMB.w / GAME_WIDTH;
  const art = MAP_ART[id];
  const draw = (def: ArtDef, x: number, y: number, alpha = 1): void => {
    // 先畫到暫存畫布，才能整層套用透明度
    const layer = document.createElement('canvas');
    layer.width = THUMB.w;
    layer.height = THUMB.h;
    const c = layer.getContext('2d');
    if (!c) return;
    c.setTransform(k, 0, 0, k, x * k, y * k);
    def.draw(new Pen(c));
    ctx.globalAlpha = alpha;
    ctx.drawImage(layer, 0, 0);
    ctx.globalAlpha = 1;
  };
  draw(art.sky, 0, 0);
  art.layers.forEach((l) => draw(l.art, 0, l.top ?? GROUND_Y, l.alpha));
  for (let x = 0; x < GAME_WIDTH; x += art.ground.w) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x * k, 0, art.ground.w * k, THUMB.h);
    ctx.clip();
    draw(art.ground, x, GROUND_Y);
    ctx.restore();
  }
  tex.refresh();
  return key;
}

