import * as Phaser from 'phaser';
import { bakeSkin, CLASSIC, SHEET, type Skin } from './skins';

/** 圖集內腳底與頭中心的位置 */
const ORIGIN = { x: 200 / SHEET.w, y: 388 / SHEET.h };
const BASE_SCALE = 0.42;

const FRAME = { idle: 8, jump: 9, slide: 10, dash: 11 } as const;

export type PenguinPose = 'idle' | 'run' | 'jump' | 'spin' | 'slide' | 'dash' | 'hurt';

/** 企鵝外觀。圖來自使用者提供的設定圖，造型由 skins.ts 換色加配件；只做整隻的彈跳、傾斜與壓扁，不拆手腳。 */
export class PenguinView extends Phaser.GameObjects.Container {
  private readonly sprite: Phaser.GameObjects.Sprite;
  private pose: PenguinPose = 'idle';
  private clock = 0;
  private readonly runKey: string;

  static preload(scene: Phaser.Scene): void {
    scene.load.image(SHEET.key, SHEET.url);
  }

  constructor(scene: Phaser.Scene, x: number, y: number, skin: Skin = CLASSIC) {
    super(scene, x, y);
    const sheet = bakeSkin(scene, skin);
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
    this.sprite.setOrigin(ORIGIN.x, ORIGIN.y).setPosition(0, 0).setRotation(0).setScale(BASE_SCALE).clearTint();
    if (pose === 'run') {
      this.sprite.play(this.runKey);
      return this;
    }
    this.sprite.stop();
    this.sprite.setFrame(pose === 'spin' || pose === 'hurt' ? FRAME.jump : FRAME[pose]);
    if (pose === 'spin') this.sprite.setOrigin(ORIGIN.x, 262 / SHEET.h).setPosition(0, -53);
    if (pose === 'hurt') this.sprite.setTint(0xffb3c0);
    return this;
  }

  private tick(_time: number, delta: number): void {
    this.clock += delta / 1000;
    const t = this.clock;
    const s = this.sprite;
    const squash = (k: number): void => {
      s.setScale(BASE_SCALE * (1 - k * 0.7), BASE_SCALE * (1 + k));
    };
    switch (this.pose) {
      case 'idle':
        squash(Math.sin(t * 3.4) * 0.02);
        break;
      case 'jump':
        squash(0.1 * Math.exp(-t * 6));
        s.setRotation(-0.1 + Math.min(t, 0.6) * 0.25);
        break;
      case 'spin':
        s.setRotation(Math.min(t / 0.45, 1) * Math.PI * 2);
        break;
      case 'slide':
        squash(-0.12 * Math.exp(-t * 9) + Math.sin(t * 24) * 0.008);
        break;
      case 'dash':
        s.setRotation(0.08 + Math.sin(t * 20) * 0.015);
        break;
      case 'hurt':
        s.setRotation(-0.22 + Math.sin(t * 34) * 0.05);
        break;
      case 'run':
        break;
    }
  }
}
