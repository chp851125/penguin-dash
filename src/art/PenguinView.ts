import * as Phaser from 'phaser';

export interface PenguinPalette {
  body: number;
  belly: number;
  beak: number;
  feet: number;
  blush: number;
  scarf: number;
  scarfShade: number;
  eye: number;
}

export const DEFAULT_PALETTE: PenguinPalette = {
  body: 0x34507a,
  belly: 0xfffaf0,
  beak: 0xffb03b,
  feet: 0xf79a2e,
  blush: 0xffa9b5,
  scarf: 0xf2647c,
  scarfShade: 0xd64a66,
  eye: 0x24304a,
};

/**
 * 企鵝的外觀。原點在兩腳之間的地面，身高約 160。
 * 遊戲邏輯只使用這裡的公開方法，換配色、配件或改用圖片時只需改這個檔案。
 */
export class PenguinView extends Phaser.GameObjects.Container {
  private readonly upper: Phaser.GameObjects.Container;
  private readonly feet: Phaser.GameObjects.Graphics;
  private readonly torso: Phaser.GameObjects.Graphics;
  private readonly leftWing: Phaser.GameObjects.Graphics;
  private readonly rightWing: Phaser.GameObjects.Graphics;
  private readonly eyes: Phaser.GameObjects.Graphics;
  private readonly scarf: Phaser.GameObjects.Graphics;
  private idleTweens: Phaser.Tweens.Tween[] = [];

  constructor(scene: Phaser.Scene, x: number, y: number, palette: PenguinPalette = DEFAULT_PALETTE) {
    super(scene, x, y);
    const g = () => new Phaser.GameObjects.Graphics(scene);
    this.feet = g();
    this.torso = g();
    this.leftWing = g().setPosition(-50, -88);
    this.rightWing = g().setPosition(50, -88);
    this.eyes = g().setPosition(0, -106);
    this.scarf = g();
    this.upper = new Phaser.GameObjects.Container(scene, 0, 0, [
      this.leftWing,
      this.rightWing,
      this.torso,
      this.eyes,
      this.scarf,
    ]);
    this.add([this.feet, this.upper]);
    this.setPalette(palette);
    scene.add.existing(this);
  }

  setPalette(p: PenguinPalette): this {
    const smooth = 64;

    this.feet.clear().fillStyle(p.feet);
    for (const side of [-1, 1]) {
      this.feet.fillEllipse(side * 25, -5, 38, 16, smooth);
    }

    this.torso.clear();
    this.torso.fillStyle(p.body);
    this.torso.fillEllipse(0, -58, 122, 108, smooth);
    this.torso.fillEllipse(0, -102, 112, 104, smooth);
    // 頭頂的小呆毛
    this.torso.fillEllipse(-5, -154, 9, 18, smooth);
    this.torso.fillEllipse(5, -153, 9, 14, smooth);
    this.torso.fillStyle(p.belly);
    this.torso.fillEllipse(0, -46, 90, 80, smooth);
    this.torso.fillEllipse(-22, -104, 50, 60, smooth);
    this.torso.fillEllipse(22, -104, 50, 60, smooth);
    this.torso.fillEllipse(0, -90, 82, 44, smooth);
    this.torso.fillStyle(p.blush);
    this.torso.fillEllipse(-36, -90, 17, 10, smooth);
    this.torso.fillEllipse(36, -90, 17, 10, smooth);
    this.torso.fillStyle(p.beak);
    this.torso.fillEllipse(0, -93, 23, 14, smooth);

    this.eyes.clear();
    for (const side of [-1, 1]) {
      this.eyes.fillStyle(p.eye).fillEllipse(side * 22, 0, 13, 17, smooth);
      this.eyes.fillStyle(0xffffff).fillCircle(side * 22 + 2, -4, 3);
    }

    this.scarf.clear();
    this.scarf.fillStyle(p.scarfShade).fillRoundedRect(20, -66, 19, 38, 7);
    this.scarf.fillStyle(p.scarf).fillRoundedRect(-54, -76, 108, 18, 9);

    this.leftWing.clear().fillStyle(p.body).fillEllipse(-9, 25, 25, 62, smooth);
    this.rightWing.clear().fillStyle(p.body).fillEllipse(9, 25, 25, 62, smooth);
    return this;
  }

  playIdle(): this {
    this.stopAnimation();
    const loop = (config: Omit<Phaser.Types.Tweens.TweenBuilderConfig, 'yoyo' | 'repeat'>) =>
      this.idleTweens.push(
        this.scene.tweens.add({ ease: 'Sine.easeInOut', ...config, yoyo: true, repeat: -1 }),
      );
    loop({ targets: this.upper, scaleY: 0.96, scaleX: 1.025, duration: 650 });
    loop({ targets: this.leftWing, angle: { from: 4, to: 22 }, duration: 650 });
    loop({ targets: this.rightWing, angle: { from: -4, to: -22 }, duration: 650 });
    loop({ targets: this.eyes, scaleY: 0.1, duration: 80, delay: 2200, repeatDelay: 2600 });
    return this;
  }

  stopAnimation(): this {
    this.idleTweens.forEach((t) => t.remove());
    this.idleTweens = [];
    this.upper.setScale(1);
    this.eyes.setScale(1);
    this.leftWing.setAngle(0);
    this.rightWing.setAngle(0);
    return this;
  }

  override destroy(fromScene?: boolean): void {
    this.idleTweens.forEach((t) => t.remove());
    this.idleTweens = [];
    super.destroy(fromScene);
  }
}
