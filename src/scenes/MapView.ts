import * as Phaser from 'phaser';
import { ART_SCALE, bake, bakeStrips, placeArt, type ArtDef } from '../art/bake';
import { MAP_ART } from '../art/maps';
import { Pen } from '../art/Pen';
import { GAME_HEIGHT, GAME_WIDTH, GROUND_Y, PLAYER_X, STAGE } from '../config';
import { view } from '../screen';
import type { MapId } from '../core/maps';

/** 目前有貼圖的場景 */
const loaded = new Set<MapId>();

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

/** 背景在最後面，新的場景疊在舊的上面 */
const BACK_DEPTH = -20;
const GROUND_DEPTH = -10;

/** 看得到的範圍 */
type Frame = Readonly<{ left: number; top: number; width: number }>;

/** 一個場景的背景與地面 */
class Backdrop {
  readonly back: Phaser.GameObjects.Container;
  readonly front: Phaser.GameObjects.Container;
  private readonly motes: Phaser.GameObjects.Image[];
  private readonly sky: Phaser.GameObjects.Image;
  private readonly tiles: { sprite: Phaser.GameObjects.TileSprite; speed: number; /** 掛在天上的，跟著畫面上緣走一半 */ hung: number | null }[];
  private readonly ground: Phaser.GameObjects.TileSprite;

  constructor(scene: Phaser.Scene, readonly id: MapId, order: number, private readonly frame: Frame) {
    backdropBakes(scene, id).forEach((job) => job());
    const art = MAP_ART[id];
    this.sky = scene.add.image(0, 0, mapKey(id, 'sky')).setOrigin(0);
    const strip = (part: string, def: ArtDef, y: number, alpha = 1): Phaser.GameObjects.TileSprite =>
      scene.add.tileSprite(STAGE.x, y + EDGE, STAGE.w, def.h - EDGE * 2, mapKey(id, part)).setOrigin(0).setTileScale(1 / BACK_SCALE).setTilePosition(0, EDGE * BACK_SCALE).setAlpha(alpha);
    this.tiles = art.layers.map((l, i) => ({ speed: l.speed * CALM, hung: l.top ?? null, sprite: strip(`layer${i}`, l.art, l.top ?? GROUND_Y - l.art.oy, l.alpha) }));
    const { width: skyW, height: skyH } = scene.textures.get(mapKey(id, 'sky')).getSourceImage();
    const air = scene.textures.getPixel(skyW / 2, skyH * 0.6, mapKey(id, 'sky'));
    const haze = scene.add.rectangle(STAGE.x, STAGE.y, STAGE.w, STAGE.h, air?.color ?? 0xffffff, HAZE).setOrigin(0);
    const kinds = art.ambient ?? [];
    this.motes = kinds.length ? Array.from({ length: MOTES }, (_, i) => placeArt(scene, mapKey(id, `mote${i % kinds.length}`), kinds[i % kinds.length], 0, 0).setScale((0.5 + (i % 4) * 0.16) / ART_SCALE).setAlpha(0.5)) : [];
    this.back = scene.add.container(0, 0, [this.sky, ...this.tiles.map((t) => t.sprite), haze, ...this.motes]).setDepth(BACK_DEPTH + order);
    // 螢幕比 16:9 高時，地面磚下方用同色的地底補滿
    this.ground = strip('ground', art.ground, GROUND_Y - art.ground.oy).setX(0);
    const { width, height } = scene.textures.get(mapKey(id, 'ground')).getSourceImage();
    const deep = scene.textures.getPixel(width / 2, height - 4, mapKey(id, 'ground'));
    const bottom = GROUND_Y - art.ground.oy + art.ground.h - 2;
    const soil = scene.add.rectangle(0, bottom, STAGE.w, STAGE.y + STAGE.h + GAME_HEIGHT, deep?.color ?? 0x2c2f63).setOrigin(0);
    this.front = scene.add.container(STAGE.x, 0, [this.ground, soil]).setDepth(GROUND_DEPTH + order);
  }

  /** distance：鏡頭已前進的距離；edge：地面從畫面的哪裡開始 */
  scrollTo(distance: number, edge: number): void {
    // 天空等比放大到蓋滿寬度，太陽、彩虹不會變形
    const { left, top, width } = this.frame;
    // 往上多蓋一點，鏡頭移動時邊緣才不會露出空白
    this.sky.setPosition(left, top - 16).setScale(Math.max(width / GAME_WIDTH, (GROUND_Y + 26 - top) / GAME_HEIGHT) / BACK_SCALE);
    this.tiles.forEach(({ sprite, speed, hung }) => {
      if (hung !== null) sprite.y = hung + EDGE + top / 2;
      sprite.tilePositionX = (distance * speed + STAGE.x) * BACK_SCALE;
    });
    this.front.setX(Math.max(STAGE.x, edge));
    this.ground.tilePositionX = (distance + this.front.x) * BACK_SCALE;
    // 飄落位置只由距離決定，暫停時會跟著停
    this.motes.forEach((mote, i) => {
      const span = width + 60;
      const x = i * 173 - distance * (0.1 + (i % 5) * 0.02);
      mote.setPosition((((x % span) + span) % span) - 30 + left, ((i * 97 + distance * (0.03 + (i % 3) * 0.01)) % (GROUND_Y + 20)) - 20 + top + Math.sin(distance * 0.002 + i) * 14);
      mote.setRotation(distance * 0.0012 * (i % 2 ? 1 : -1) + i);
    });
  }

  destroy(): void {
    this.back.destroy();
    this.front.destroy();
  }
}

/** 途中換場景時，一大張背景切成幾條畫 */
export const STRIPS = 6;

/** 一個場景的背景貼圖，拆成一小份一小份，才能分散到好幾個畫面畫 */
export const backdropBakes = (scene: Phaser.Scene, id: MapId, strips = 1): (() => void)[] => {
  const { sky, layers, ground, ambient = [] } = MAP_ART[id];
  const big = [['sky', sky] as const, ...layers.map((l, i) => [`layer${i}`, l.art] as const), ['ground', ground] as const];
  return [
    ...big.flatMap(([part, def]) => (strips > 1 ? bakeStrips(scene, mapKey(id, part), def, BACK_SCALE, strips) : [() => bake(scene, mapKey(id, part), def, BACK_SCALE)])),
    ...ambient.map((def, i) => () => bake(scene, mapKey(id, `mote${i}`), def)),
  ];
};

/** 刪掉用不到的場景貼圖，避免占用太多記憶體 */
export function releaseScenes(scene: Phaser.Scene, keep: readonly MapId[]): void {
  for (const id of loaded) {
    if (keep.includes(id)) continue;
    const old = mapKey(id, '');
    scene.textures.getTextureKeys().filter((key) => key.startsWith(old)).forEach((key) => scene.textures.remove(key));
    loaded.delete(id);
  }
}
export const holdScene = (id: MapId): void => void loaded.add(id);

/** 換場景時背景淡入要幾秒 */
const FADE = 0.9;

/** 背景、遠景與地面。途中可以換場景：地面從交界處接上，背景慢慢淡入 */
export class MapView {
  private drops: Backdrop[];
  private edges: number[] = [-Infinity];
  private order = 0;

  /** frame：這個場景看得到的範圍，會隨時更新 */
  constructor(private readonly scene: Phaser.Scene, id: MapId, private readonly frame: Frame = view) {
    releaseScenes(scene, [id]);
    holdScene(id);
    this.drops = [new Backdrop(scene, id, 0, frame)];
  }

  /** 從 x 開始換成另一個場景 */
  enter(id: MapId, x: number): void {
    holdScene(id);
    this.order = (this.order + 0.01) % 5;
    const next = new Backdrop(this.scene, id, this.order, this.frame);
    next.back.setAlpha(0);
    this.drops.push(next);
    this.edges.push(x);
  }

  /** 還在畫面上的場景 */
  get scenes(): MapId[] {
    return this.drops.map((d) => d.id);
  }

  /** distance：鏡頭已前進的距離（遊戲座標） */
  scrollTo(distance: number, dt = 0): void {
    this.drops.forEach((drop, i) => {
      drop.scrollTo(distance, PLAYER_X + this.edges[i] - distance);
      if (this.edges[i] < distance) drop.back.alpha = Math.min(1, drop.back.alpha + dt / FADE);
    });
    // 新的背景全蓋住、舊的地面也離開畫面後，就收掉舊的
    if (this.drops.length > 1 && this.drops[1].back.alpha >= 1 && PLAYER_X + this.edges[1] - distance < STAGE.x) {
      this.drops.shift()!.destroy();
      this.edges.shift();
    }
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

