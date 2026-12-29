import * as Phaser from 'phaser';
import { bakeFaint, bakeSkin, FAINT, SKINS, SHEET, type Skin } from './skins';

/** 圖集內腳底與頭中心的位置 */
const ORIGIN = { x: 200 / SHEET.w, y: 388 / SHEET.h };
const BASE_SCALE = 0.38;

const FRAME = { idle: 8, jump: 9, slide: 10, dash: 11, hurt: 12 } as const;

export type PenguinPose = 'idle' | 'run' | 'jump' | 'spin' | 'slide' | 'dash' | 'hurt' | 'faint';

/** 企鵝外觀。圖來自使用者提供的設定圖，造型由 skins.ts 換色加配件；只做整隻的彈跳、傾斜與壓扁，不拆手腳。 */
export class PenguinView extends Phaser.GameObjects.Container {
  private readonly sprite: Phaser.GameObjects.Sprite;
  private pose: PenguinPose = 'idle';
  private clock = 0;
  private readonly runKey: string;
  private readonly sheet: string;

  static preload(scene: Phaser.Scene): void {
    scene.load.image(SHEET.key, SHEET.url);
    scene.load.image(FAINT.key, FAINT.url);
  }

  constructor(scene: Phaser.Scene, x: number, y: number, private readonly skin: Skin = SKINS.bobo) {
    super(scene, x, y);
    const sheet = bakeSkin(scene, skin);
    this.sheet = sheet;
    this.runKey = `${sheet}-run`;
    if (!scene.anims.exists(this.runKey)) {
      scene.anims.create({
        key: this.runKey,
        frames: scene.anims.generateFrameNumbers(sheet, { start: 0, end: 7 }),
        frameRate: 14,
        repeat: -1,
      });
    }
    this.sprite = scene.add.sprite(0, 0, sheet, FRAME.idle).setOrigin(ORIGIN.x, ORIGIN.y).setScale(BASE_SCALE);
    this.add(this.sprite);
    scene.add.existing(this);
    scene.events.on(Phaser.Scenes.Events.UPDATE, this.tick, this);
    this.once(Phaser.GameObjects.Events.DESTROY, () => scene.events.off(Phaser.Scenes.Events.UPDATE, this.tick, this));
  }

  setPose(pose: PenguinPose): this {
    if (pose === this.pose) return this;
    this.pose = pose;
    this.clock = 0;
    this.sprite.setOrigin(ORIGIN.x, ORIGIN.y).setPosition(0, 0).setRotation(0).setScale(BASE_SCALE);
    if (pose === 'run') {
      this.sprite.play(this.runKey);
      return this;
    }
    this.sprite.stop();
    if (pose === 'faint') {
      this.sprite.setTexture(bakeFaint(this.scene, this.skin)).setOrigin(0.5, FAINT.foot / FAINT.h);
      return this;
    }
    this.sprite.setTexture(this.sheet);
    this.sprite.setFrame(pose === 'spin' ? FRAME.jump : FRAME[pose]);
    if (pose === 'spin') this.sprite.setOrigin(ORIGIN.x, 262 / SHEET.h).setPosition(0, -48);
    return this;
  }

  private tick(_time: number, delta: number): void {
    this.clock += delta / 1000;
    const t = this.clock;
    const s = this.sprite;
    const squash = (k: number, size = BASE_SCALE): void => {
      s.setScale(size * (1 - k * 0.7), size * (1 + k));
    };
    switch (this.pose) {
      case 'idle':
        squash(Math.sin(t * 3.4) * 0.02);
        break;
      case 'jump':
        squash(0.14 * Math.exp(-t * 5));
        s.setRotation(-0.2 + Math.min(t, 0.7) * 0.45);
        break;
      case 'spin':
        s.setRotation(Math.min(t / 0.45, 1) * Math.PI * 2);
        break;
      case 'slide':
        // 壓低一點，才看得出是從障礙下面鑽過去
        squash(-0.12 - 0.08 * Math.exp(-t * 9) + Math.sin(t * 24) * 0.008, BASE_SCALE * 0.95);
        break;
      case 'dash':
        s.setRotation(0.08 + Math.sin(t * 20) * 0.015);
        break;
      case 'hurt':
        s.setRotation(-0.28 + Math.sin(t * 34) * 0.05);
        break;
      case 'faint':
        // 啪地趴下，之後慢慢喘氣
        squash(-0.3 * Math.exp(-t * 7) * Math.cos(t * 16) + Math.sin(t * 2.6) * 0.018);
        break;
      case 'run':
        break;
    }
  }
}
