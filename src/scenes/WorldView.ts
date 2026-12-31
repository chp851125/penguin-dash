import * as Phaser from 'phaser';
import { ART_SCALE, bake, placeArt, type ArtDef } from '../art/bake';
import { MAP_ART } from '../art/maps';
import type { FullMapArt, MapArt } from '../art/maps/kit';
import { ellipse, path, rect, star } from '../art/Pen';
import { PROPS, type PropKey } from '../art/props';
import { SKILL_TREATS } from '../art/skillArt';
import { GAME_HEIGHT, GROUND_Y, PLAYER_X } from '../config';
import { stage } from '../screen';
import type { MapId } from '../core/maps';
import { obstacleLift, obstacleShift, OBSTACLE_BOX, platformLift, POP_DEPTH, swingAngle, type ObstacleKind } from '../core/obstacles';
import type { ItemKind } from '../core/items';
import type { PenguinId } from '../core/penguins';
import type { Sim } from '../core/sim';
import { mapKey } from './MapView';

const PLATFORM_CAP = 24;
const platformArt = ({ base, top, dot }: MapArt['platform']): ArtDef => ({
  w: 96, h: 50, ox: 0, oy: 6,
  draw: (p) => {
    const slab = rect(5, 0, 86, 36, 14);
    p.shape(slab, base);
    p.clip(slab, () => p.fill(rect(0, 0, 96, 11), top));
    [18, 78].forEach((x) => p.fill(ellipse(x, 23, 7, 7), dot));
  },
});
const PIT_EDGE = 20;
const pitArt = ([light, deep]: MapArt['pit']): ArtDef => ({
  w: 100, h: 122, ox: 0, oy: 8,
  draw: (p) => {
    // 上淺下深、沒有上框線，看起來才是空的斷層而不是一塊磚
    const g = p.ctx.createLinearGradient(0, -5, 0, 116);
    g.addColorStop(0, '#eaf6ff');
    g.addColorStop(0.3, light);
    g.addColorStop(1, deep);
    p.fill(rect(4, -5, 92, 130), g);
    // 兩側土壁的陰影
    p.fill(path('M4 0H19L14 40L18 78L12 125H4Z'), deep, 0.6);
    p.fill(path('M96 0H81L86 40L82 78L88 125H96Z'), deep, 0.6);
    p.line(path('M5 0V125M95 0V125'), 7);
  },
});

export const DEPTH = { pit: 5, platform: 6, obstacle: 7, item: 8, shadow: 9, player: 10, fx: 12, hud: 20, dialog: 30 } as const;

const ITEM_LOOK: Record<ItemKind, { keys: PropKey[]; scale: number; float?: boolean }> = {
  jelly: { keys: ['jellyPink', 'jellyMint', 'jellyPurple'], scale: 0.8 },
  bean: { keys: ['jellyPink', 'jellyMint', 'jellyPurple'], scale: 0.78 },
  bigJelly: { keys: ['bigJelly'], scale: 0.85 },
  coin: { keys: ['coin'], scale: 0.85 },
  bigCoin: { keys: ['bigCoin'], scale: 0.85 },
  soda: { keys: ['heartSoda'], scale: 0.95, float: true },
  miniSoda: { keys: ['heartSoda'], scale: 0.62, float: true },
  special: { keys: ['jellyPink'], scale: 0.9 },
  petTreat: { keys: ['jellyMint'], scale: 0.9 },
  petPotion: { keys: ['potion'], scale: 0.95 },
  heart: { keys: ['bigHeart'], scale: 0.95, float: true },
  rune: { keys: ['rune'], scale: 0.95, float: true },
  runaway: { keys: ['runaway'], scale: 1.1, float: true },
  star: { keys: ['bonusStar'], scale: 0.85, float: true },
  magnet: { keys: ['magnet'], scale: 0.9, float: true },
  dash: { keys: ['bolt'], scale: 0.9, float: true },
  giant: { keys: ['giantPuff'], scale: 0.9, float: true },
  shield: { keys: ['shield'], scale: 0.85, float: true },
};

/** 特殊道具背後的光芒，和一般食物區分 */
const HALO: ArtDef = {
  w: 128, h: 128, ox: 64, oy: 64,
  draw: (p) => {
    p.fill(star(0, 0, 10, 60, 34), '#fff6c2', 0.75);
    p.fill(ellipse(0, 0, 80, 80), '#ffffff', 0.7);
  },
};

/** 懸掛物的圖離地高度。碰撞底部是 66；滑行時帽子最高約 78，站著時頭會明顯卡到 */
const HANG_CLEARANCE = 80;

/** 原點離地多高：滾球的原點在球心，尖刺的原點在最下端 */
const BASE: Partial<Record<ObstacleKind, number>> = { fly: HANG_CLEARANCE, arrow: 70, dart: 4, roll: OBSTACLE_BOX.roll.top / 2, ceil: OBSTACLE_BOX.ceil.bottom - 4 };

/** 圖的最低點在原點下方多少 */
function lowest(scene: Phaser.Scene, key: string, def: ArtDef): number {
  const { width, height } = scene.textures.get(key).getSourceImage();
  const { data } = (scene.textures.get(key) as Phaser.Textures.CanvasTexture).getContext().getImageData(0, 0, width, height);
  for (let i = data.length - 1; i > 0; i -= 4) if (data[i] > 120) return Math.floor(i / 4 / width) / ART_SCALE - def.oy;
  return 0;
}

/** 一個場景的造型；hangBase 是每種懸掛物原點離地多高，讓圖的最低點剛好在 HANG_CLEARANCE */
interface Kit { art: FullMapArt; pit: ArtDef; platform: ArtDef; hangBase: number[] }
const newKit = (id: MapId): Kit => ({ art: MAP_ART[id], pit: pitArt(MAP_ART[id].pit), platform: platformArt(MAP_ART[id].platform), hangBase: [] });

/** 把模擬裡的障礙、平台、坑洞畫到畫面上 */
export class WorldView {
  private readonly sprites = new Map<number, Phaser.GameObjects.Image | Phaser.GameObjects.NineSlice>();
  private readonly warnings = new Map<number, Phaser.GameObjects.Ellipse>();
  private readonly halos = new Map<number, Phaser.GameObjects.Image>();

  private readonly kits = new Map<MapId, Kit>();

  constructor(private readonly scene: Phaser.Scene, mapId: MapId) {
    (Object.keys(PROPS) as PropKey[]).forEach((key) => bake(scene, key, PROPS[key]));
    bake(scene, 'halo', HALO);
    this.kit(mapId);
  }

  private kit(id: MapId): Kit {
    let kit = this.kits.get(id);
    if (!kit) {
      kit = newKit(id);
      this.kits.set(id, kit);
      this.bakes(id).forEach((job) => job());
    }
    return kit;
  }

  /** 一個場景的障礙與食物貼圖，拆成一張一張，才能分散到好幾個畫面畫 */
  bakes(id: MapId): (() => void)[] {
    const { scene } = this;
    let kit = this.kits.get(id);
    if (!kit) this.kits.set(id, (kit = newKit(id)));
    const { art, pit, platform, hangBase } = kit;
    return [
      () => bake(scene, mapKey(id, 'platform'), platform),
      () => bake(scene, mapKey(id, 'pit'), pit),
      ...(art.treats ?? []).map((def, i) => () => bake(scene, mapKey(id, `treat${i}`), def)),
      () => art.bigTreat && bake(scene, mapKey(id, 'bigTreat'), art.bigTreat),
      ...Object.entries(art.looks).flatMap(([kind, looks]) => looks.map((look, i) => () => {
        const key = mapKey(id, `${kind}${i}`);
        bake(scene, key, look.art);
        if (kind === 'hang') hangBase[i] = HANG_CLEARANCE + lowest(scene, key, look.art) * (look.scale ?? 1);
      })),
    ];
  }

  sync(sim: Sim): void {
    const seen = new Set<number>();
    const now = sim.viewX;
    const screenX = (x: number): number => PLAYER_X + x - now;
    const near = (x: number, margin = 160): boolean => screenX(x) < stage.right + margin;
    for (const p of sim.pits) {
      if (!near(p.x)) continue;
      seen.add(p.id);
      const id = sim.sceneAt(p.x);
      const { pit } = this.kit(id);
      this.slice(p.id, mapKey(id, 'pit'), pit, p.w + 12, PIT_EDGE, DEPTH.pit, pit.h + Math.max(0, stage.top + stage.height - GAME_HEIGHT)).setPosition(screenX(p.x) - 6, GROUND_Y - 8);
    }
    for (const p of sim.platforms) {
      if (!near(p.x)) continue;
      seen.add(p.id);
      const id = sim.sceneAt(p.x);
      this.slice(p.id, mapKey(id, 'platform'), this.kit(id).platform, p.w + 24, PLATFORM_CAP, DEPTH.platform).setPosition(screenX(p.x) - 12, GROUND_Y - p.h - 6 - (p.rise ? platformLift(p.rise, p.x - now, now - p.x - p.w - 20, p.stretch ?? 1) : 0));
    }
    for (const o of sim.obstacles) {
      if (!near(o.x) || o.broken) continue;
      seen.add(o.id);
      const id = sim.sceneAt(o.x);
      const { art, hangBase } = this.kit(id);
      const looks = art.looks[o.kind];
      // 用位置決定外觀，固定關卡每次看起來才會一樣
      const n = Math.floor(o.x) % looks.length;
      const look = looks[n];
      let image = this.sprites.get(o.id);
      if (!image) {
        image = placeArt(this.scene, mapKey(id, `${o.kind}${n}`), look.art, 0, 0).setDepth(DEPTH.obstacle);
        image.setScale((1 / ART_SCALE) * (look.scale ?? 1));
        this.sprites.set(o.id, image);
      }
      const lift = obstacleLift(o.kind, o.x - now, o.stretch);
      const up = o.up ?? 0;
      const base = up + (o.kind === 'hang' ? hangBase[n] : BASE[o.kind] ?? 0);
      const x = screenX(o.x) + obstacleShift(o.kind, o.x - now, o.stretch);
      image.setPosition(x, GROUND_Y - base - lift + (o.kind === 'hang' ? 0 : look.dy ?? 0));
      if (o.kind === 'hang') image.setRotation(swingAngle(x - screenX(o.x)));
      if (o.kind === 'drop') this.warn(o.id, x, up, lift > 4, 1.2 - lift / 900);
      if (o.kind === 'pop') {
        // 地上先出現紅影子，再從地面長出來
        const risen = 1 + lift / POP_DEPTH;
        image.setY(GROUND_Y - up).setVisible(risen > 0).setScale(image.scaleX, image.scaleX * Math.max(0.02, risen));
        this.warn(o.id, x, up, risen < 1, 0.9 + 0.12 * Math.sin(sim.time * 16));
      }
      if (o.kind === 'roll') image.setRotation((x - screenX(0)) / BASE.roll!);
      if (o.kind === 'dart' || o.kind === 'arrow') image.setAngle(Math.sin(sim.time * 18 + o.x) * 4);
      if (o.kind === 'walk') {
        // 左右搖擺加小跳步，看得出在走路
        const beat = sim.time * 11 + o.x;
        image.setAngle(Math.sin(beat) * 9).y -= Math.abs(Math.sin(beat)) * 7;
      }
      if (o.kind === 'fly') image.setAngle(-6 + Math.sin(sim.time * 14 + o.x) * 7);
    }
    for (const it of sim.items) {
      if (!near(it.x, 60)) continue;
      seen.add(it.id);
      const { float } = ITEM_LOOK[it.kind];
      let image = this.sprites.get(it.id);
      if (!image) {
        const { key, def, scale } = this.itemLook(sim.sceneAt(it.x), it.kind, it.id, it.x, it.row ?? 0, it.kind === 'special' ? sim.skills.id : it.kind === 'petTreat' ? sim.skills.petId : null);
        image = placeArt(this.scene, key, def, 0, 0).setDepth(DEPTH.item);
        image.setScale((1 / ART_SCALE) * scale);
        this.sprites.set(it.id, image);
        if (float) this.halos.set(it.id, placeArt(this.scene, 'halo', HALO, 0, 0).setDepth(DEPTH.item - 0.5));
      }
      const at = sim.viewItem(it);
      image.setPosition(screenX(at.x), GROUND_Y - at.h + (float ? Math.sin(sim.time * 5 + it.id) * 6 : 0));
      this.halos.get(it.id)?.setPosition(image.x, image.y).setRotation(sim.time * 0.9);
    }
    for (const [id, sprite] of this.sprites) {
      if (seen.has(id)) continue;
      sprite.destroy();
      this.sprites.delete(id);
      this.warnings.get(id)?.destroy();
      this.warnings.delete(id);
      this.halos.get(id)?.destroy();
      this.halos.delete(id);
    }
  }

  /** 地圖有專屬食物就用專屬的；同一排盡量同一種，看起來才整齊 */
  private itemLook(scene: MapId, kind: ItemKind, id: number, x: number, line: number, owner: PenguinId | null): { key: string; def: ArtDef; scale: number } {
    const own = owner && SKILL_TREATS[owner];
    if (own) {
      const key = `skill-treat-${owner}`;
      bake(this.scene, key, own);
      return { key, def: own, scale: 0.9 };
    }
    const { treats, bigTreat } = this.kit(scene).art;
    if (kind === 'bean') {
      // 整片食物一列一種，像彩色條紋
      if (treats) return { key: mapKey(scene, `treat${line % treats.length}`), def: treats[line % treats.length], scale: 0.88 };
      const key = ITEM_LOOK.bean.keys[line % ITEM_LOOK.bean.keys.length];
      return { key, def: PROPS[key], scale: ITEM_LOOK.bean.scale };
    }
    if (kind === 'jelly' && treats) {
      const n = Math.floor(x / 480) % treats.length;
      return { key: mapKey(scene, `treat${n}`), def: treats[n], scale: 0.9 };
    }
    if (kind === 'bigJelly' && bigTreat) return { key: mapKey(scene, 'bigTreat'), def: bigTreat, scale: 0.85 };
    const { keys, scale } = ITEM_LOOK[kind];
    const key = keys[id % keys.length];
    return { key, def: PROPS[key], scale };
  }

  /** 從天而降或從地上冒出來的障礙：位置先出現紅色影子 */
  private warn(id: number, x: number, up: number, on: boolean, scale: number): void {
    let mark = this.warnings.get(id);
    if (!mark) {
      mark = this.scene.add.ellipse(0, GROUND_Y + 4, 76, 14, 0xff3d5f, 0.5).setDepth(DEPTH.pit);
      this.warnings.set(id, mark);
    }
    mark.setPosition(x, GROUND_Y + 4 - up).setDepth(up ? DEPTH.obstacle - 0.5 : DEPTH.pit).setVisible(on).setScale(scale);
  }

  private slice(id: number, key: string, def: ArtDef, width: number, cap: number, depth: number, height = def.h): Phaser.GameObjects.Image | Phaser.GameObjects.NineSlice {
    let sprite = this.sprites.get(id);
    if (!sprite) {
      const c = cap * ART_SCALE;
      sprite = this.scene.add.nineslice(0, 0, key, undefined, width * ART_SCALE, def.h * ART_SCALE, c, c).setOrigin(0).setScale(1 / ART_SCALE, height / def.h / ART_SCALE).setDepth(depth);
      this.sprites.set(id, sprite);
    }
    return sprite;
  }
}

