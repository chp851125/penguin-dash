import * as Phaser from 'phaser';
import { ART_SCALE, bake, placeArt, type ArtDef } from '../art/bake';
import { ellipse, path, rect } from '../art/Pen';
import { PROPS, type PropKey } from '../art/props';
import { GAME_WIDTH, GROUND_Y, PLAYER_X } from '../config';
import { obstacleLift, type ObstacleKind } from '../core/obstacles';
import type { ItemKind } from '../core/items';
import type { Sim } from '../core/sim';

const PLATFORM_CAP = 24;
const platform: ArtDef = {
  w: 96, h: 50, ox: 0, oy: 6,
  draw: (p) => {
    const slab = rect(5, 0, 86, 36, 14);
    p.shape(slab, '#e8ad66');
    p.clip(slab, () => p.fill(rect(0, 0, 96, 11), '#f7cb8e'));
    [18, 78].forEach((x) => p.fill(ellipse(x, 23, 7, 7), '#bd7a3c'));
  },
};
const PIT_EDGE = 20;
const pit: ArtDef = {
  w: 100, h: 122, ox: 0, oy: 8,
  draw: (p) => {
    p.fill(rect(6, -8, 88, 130), '#8fdcf7');
    p.fill(rect(6, 60, 88, 62), '#6cc6ee');
    p.line(path('M6-4V120M94-4V120'), 7);
  },
};

export const DEPTH = { pit: 5, platform: 6, obstacle: 7, item: 8, shadow: 9, player: 10, fx: 12, hud: 20, dialog: 30 } as const;

/** 各類障礙可用的外觀與擺放方式；y 為相對「障礙底部」的偏移 */
interface Look { key: PropKey; dy: number; scale: number; swing?: boolean }
const LOOKS: Record<ObstacleKind, Look[]> = {
  low: [{ key: 'pudding', dy: 2, scale: 0.92 }, { key: 'thornCandy', dy: 4, scale: 0.8 }],
  tall: [{ key: 'gummyStack', dy: 2, scale: 0.95 }, { key: 'chocoTower', dy: 2, scale: 0.92 }],
  hang: [{ key: 'lollipop', dy: -50, scale: 1, swing: true }, { key: 'donut', dy: -54, scale: 1, swing: true }],
  bob: [{ key: 'thornCandy', dy: 0, scale: 0.66 }],
  drop: [{ key: 'pudding', dy: 2, scale: 0.92 }],
};

const ITEM_LOOK: Record<ItemKind, { keys: PropKey[]; scale: number; float?: boolean }> = {
  jelly: { keys: ['jellyPink', 'jellyMint', 'jellyPurple'], scale: 0.8 },
  bigJelly: { keys: ['bigJelly'], scale: 0.85 },
  coin: { keys: ['coin'], scale: 0.85 },
  bigCoin: { keys: ['bigCoin'], scale: 0.85 },
  soda: { keys: ['heartSoda'], scale: 0.95, float: true },
  miniSoda: { keys: ['heartSoda'], scale: 0.62, float: true },
  star: { keys: ['bonusStar'], scale: 0.85, float: true },
  magnet: { keys: ['magnet'], scale: 0.9, float: true },
  dash: { keys: ['bolt'], scale: 0.9, float: true },
  giant: { keys: ['giantPuff'], scale: 0.9, float: true },
  shield: { keys: ['shield'], scale: 0.85, float: true },
};

/** 把模擬裡的障礙、平台、坑洞畫到畫面上 */
export class WorldView {
  private readonly sprites = new Map<number, Phaser.GameObjects.Image | Phaser.GameObjects.NineSlice>();
  private readonly warnings = new Map<number, Phaser.GameObjects.Ellipse>();

  constructor(private readonly scene: Phaser.Scene) {
    (Object.keys(PROPS) as PropKey[]).forEach((key) => bake(scene, key, PROPS[key]));
    bake(scene, 'platform', platform);
    bake(scene, 'pit', pit);
  }

  sync(sim: Sim): void {
    const seen = new Set<number>();
    const screenX = (x: number): number => PLAYER_X + x - sim.x;
    const near = (x: number, margin = 160): boolean => screenX(x) < GAME_WIDTH + margin;
    for (const p of sim.pits) {
      if (!near(p.x)) continue;
      seen.add(p.id);
      this.slice(p.id, 'pit', pit, p.w + 12, PIT_EDGE, DEPTH.pit).setPosition(screenX(p.x) - 6, GROUND_Y - 8);
    }
    for (const p of sim.platforms) {
      if (!near(p.x)) continue;
      seen.add(p.id);
      this.slice(p.id, 'platform', platform, p.w + 24, PLATFORM_CAP, DEPTH.platform).setPosition(screenX(p.x) - 12, GROUND_Y - p.h - 6);
    }
    for (const o of sim.obstacles) {
      if (!near(o.x) || o.broken) continue;
      seen.add(o.id);
      const looks = LOOKS[o.kind];
      const look = looks[o.id % looks.length];
      let image = this.sprites.get(o.id);
      if (!image) {
        const def = PROPS[look.key];
        image = placeArt(this.scene, look.key, def, 0, 0).setDepth(DEPTH.obstacle);
        image.setScale((1 / ART_SCALE) * look.scale);
        this.sprites.set(o.id, image);
      }
      const lift = obstacleLift(o.kind, o.x - sim.x, o.stretch);
      const base = o.kind === 'hang' ? 78 : 0;
      image.setPosition(screenX(o.x), GROUND_Y - base - lift + look.dy);
      if (look.swing) image.setAngle(Math.sin(sim.time * 3 + o.id) * 2);
      if (o.kind === 'drop') this.warn(o.id, screenX(o.x), lift);
    }
    for (const it of sim.items) {
      if (!near(it.x, 60)) continue;
      seen.add(it.id);
      const { keys, scale, float } = ITEM_LOOK[it.kind];
      let image = this.sprites.get(it.id);
      if (!image) {
        const key = keys[it.id % keys.length];
        image = placeArt(this.scene, key, PROPS[key], 0, 0).setDepth(DEPTH.item);
        image.setScale((1 / ART_SCALE) * scale);
        this.sprites.set(it.id, image);
      }
      image.setPosition(screenX(it.x), GROUND_Y - it.h + (float ? Math.sin(sim.time * 5 + it.id) * 6 : 0));
    }
    for (const [id, sprite] of this.sprites) {
      if (seen.has(id)) continue;
      sprite.destroy();
      this.sprites.delete(id);
      this.warnings.get(id)?.destroy();
      this.warnings.delete(id);
    }
  }

  /** 從天而降的障礙：落點先出現紅色影子 */
  private warn(id: number, x: number, lift: number): void {
    let mark = this.warnings.get(id);
    if (!mark) {
      mark = this.scene.add.ellipse(0, GROUND_Y + 4, 76, 14, 0xff3d5f, 0.5).setDepth(DEPTH.pit);
      this.warnings.set(id, mark);
    }
    mark.setX(x).setVisible(lift > 4).setScale(1.2 - lift / 900);
  }

  private slice(id: number, key: string, def: ArtDef, width: number, cap: number, depth: number): Phaser.GameObjects.Image | Phaser.GameObjects.NineSlice {
    let sprite = this.sprites.get(id);
    if (!sprite) {
      const c = cap * ART_SCALE;
      sprite = this.scene.add.nineslice(0, 0, key, undefined, width * ART_SCALE, def.h * ART_SCALE, c, c).setOrigin(0).setScale(1 / ART_SCALE).setDepth(depth);
      this.sprites.set(id, sprite);
    }
    return sprite;
  }
}

