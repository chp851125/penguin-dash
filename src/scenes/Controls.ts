import * as Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config';
import { DEPTH } from './WorldView';
import { text } from './ui';

/** 鍵盤與觸控輸入。右半邊點一下跳，左半邊按住滑行 */
export class Controls {
  private jumpQueued = false;
  private readonly slideKeys: Phaser.Input.Keyboard.Key[];
  private readonly jumpKeys: Phaser.Input.Keyboard.Key[];
  private readonly slidePointers = new Set<number>();
  private readonly jumpPointers = new Set<number>();

  constructor(scene: Phaser.Scene) {
    const { SPACE, UP, W, DOWN, S } = Phaser.Input.Keyboard.KeyCodes;
    const add = (code: number): Phaser.Input.Keyboard.Key[] => {
      const key = scene.input.keyboard?.addKey(code);
      return key ? [key] : [];
    };
    this.jumpKeys = [SPACE, UP, W].flatMap(add);
    this.slideKeys = [DOWN, S].flatMap(add);
    this.jumpKeys.forEach((key) => key.on('down', (_k: unknown, e: KeyboardEvent) => {
      if (!e.repeat) this.jumpQueued = true;
    }));
    if (scene.input.manager.pointersTotal < 4) scene.input.addPointer(4 - scene.input.manager.pointersTotal);
    scene.input.on('pointerdown', (p: Phaser.Input.Pointer, over: unknown[]) => {
      if (over.length) return;
      if (p.x < GAME_WIDTH / 2) this.slidePointers.add(p.id);
      else {
        this.jumpQueued = true;
        this.jumpPointers.add(p.id);
      }
    });
    const release = (p: Phaser.Input.Pointer): void => {
      this.slidePointers.delete(p.id);
      this.jumpPointers.delete(p.id);
    };
    scene.input.on('pointerup', release);
    scene.input.on('pointerupoutside', release);
    if (scene.sys.game.device.input.touch) this.hint(scene);
  }

  /** 取走這一幀的輸入；held 為跳躍鍵是否按住（獎勵時間飛行用） */
  take(): { jump: boolean; slide: boolean; held: boolean } {
    const jump = this.jumpQueued;
    this.jumpQueued = false;
    return {
      jump,
      slide: this.slidePointers.size > 0 || this.slideKeys.some((k) => k.isDown),
      held: this.jumpPointers.size > 0 || this.jumpKeys.some((k) => k.isDown),
    };
  }

  reset(): void {
    this.jumpQueued = false;
    this.slidePointers.clear();
    this.jumpPointers.clear();
  }

  private hint(scene: Phaser.Scene): void {
    ([[86, '滑行'], [GAME_WIDTH - 86, '跳躍']] as const).forEach(([x, label]) => {
      scene.add.circle(x, GAME_HEIGHT - 66, 48, 0xffffff, 0.35).setStrokeStyle(4, 0x2c2f63, 0.35).setDepth(DEPTH.hud);
      text(scene, x, GAME_HEIGHT - 66, label, { size: 22 }).setAlpha(0.6).setDepth(DEPTH.hud);
    });
  }
}
