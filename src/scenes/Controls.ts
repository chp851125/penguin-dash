import * as Phaser from 'phaser';
import { GAME_WIDTH } from '../config';
import { TouchPad } from './TouchPad';

/** 鍵盤、左右按鈕與觸控輸入。畫面左半邊點一下也能跳，右半邊按住也能蹲 */
export class Controls {
  private jumpQueued = false;
  private readonly slideKeys: Phaser.Input.Keyboard.Key[];
  private readonly jumpKeys: Phaser.Input.Keyboard.Key[];
  private readonly slidePointers = new Set<number>();
  private readonly jumpPointers = new Set<number>();
  private readonly pad: TouchPad;

  constructor(scene: Phaser.Scene) {
    const { Z, SPACE, UP, W, FORWARD_SLASH, DOWN, S } = Phaser.Input.Keyboard.KeyCodes;
    const add = (code: number): Phaser.Input.Keyboard.Key[] => {
      const key = scene.input.keyboard?.addKey(code);
      return key ? [key] : [];
    };
    this.jumpKeys = [Z, SPACE, UP, W].flatMap(add);
    this.slideKeys = [FORWARD_SLASH, DOWN, S].flatMap(add);
    this.jumpKeys.forEach((key) => key.on('down', (_k: unknown, e: KeyboardEvent) => {
      if (!e.repeat) this.jumpQueued = true;
    }));
    if (scene.input.manager.pointersTotal < 4) scene.input.addPointer(4 - scene.input.manager.pointersTotal);
    scene.input.on('pointerdown', (p: Phaser.Input.Pointer, over: unknown[]) => {
      if (over.length) return;
      if (p.worldX > GAME_WIDTH / 2) this.slidePointers.add(p.id);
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
    this.pad = new TouchPad(scene.game.canvas, (action) => {
      if (action === 'jump') this.jumpQueued = true;
    });
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.pad.destroy());
  }

  /** 取走這一幀的輸入；held 為跳躍鍵是否按住（獎勵時間飛行用） */
  take(): { jump: boolean; slide: boolean; held: boolean } {
    const jump = this.jumpQueued;
    this.jumpQueued = false;
    return {
      jump,
      slide: this.pad.isHeld('slide') || this.slidePointers.size > 0 || this.slideKeys.some((k) => k.isDown),
      held: this.pad.isHeld('jump') || this.jumpPointers.size > 0 || this.jumpKeys.some((k) => k.isDown),
    };
  }

  reset(): void {
    this.jumpQueued = false;
    this.slidePointers.clear();
    this.jumpPointers.clear();
    this.pad.release();
  }

  /** 暫停或結算時收起按鈕 */
  setVisible(on: boolean): void {
    this.pad.setVisible(on);
  }
}
