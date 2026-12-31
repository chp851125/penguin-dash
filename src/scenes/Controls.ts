import * as Phaser from 'phaser';
import { C } from '../art/Pen';
import { GAME_WIDTH } from '../config';
import { view } from '../screen';
import { TOUCH, TouchPad } from './TouchPad';
import { text } from './ui';
import { DEPTH } from './WorldView';

/** 觸控提示每次開網頁只出現一次 */
let hinted = false;

/** 鍵盤、左右按鈕與觸控輸入。畫面左半邊點一下也能跳，右半邊按住也能蹲 */
export class Controls {
  private jumpQueued = false;
  private readonly slideKeys: Phaser.Input.Keyboard.Key[];
  private readonly jumpKeys: Phaser.Input.Keyboard.Key[];
  private readonly slidePointers = new Set<number>();
  private readonly jumpPointers = new Set<number>();
  private readonly pad: TouchPad;

  constructor(private readonly scene: Phaser.Scene) {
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
      if (p.x > scene.scale.width / 2) this.slidePointers.add(p.id);
      else {
        this.jumpQueued = true;
        this.jumpPointers.add(p.id);
      }
      this.light();
    });
    const release = (p: Phaser.Input.Pointer): void => {
      this.slidePointers.delete(p.id);
      this.jumpPointers.delete(p.id);
      this.light();
    };
    scene.input.on('pointerup', release);
    scene.input.on('pointerupoutside', release);
    this.pad = new TouchPad(scene.game.canvas, (action) => {
      if (action === 'jump') this.jumpQueued = true;
    });
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.pad.destroy());
  }

  private light(): void {
    this.pad.setTouched('jump', this.jumpPointers.size > 0);
    this.pad.setTouched('slide', this.slidePointers.size > 0);
  }

  /** 手機第一次開跑時，提醒不必對準按鈕 */
  hint(): void {
    if (hinted || !TOUCH.matches) return;
    hinted = true;
    const tips = [[(view.left + GAME_WIDTH / 2) / 2, '左半邊都能按：跳'], [(view.right + GAME_WIDTH / 2) / 2, '右半邊都能按住：蹲下']] as const;
    const parts = tips.map(([x, tip]) => text(this.scene, x, 210, tip, { size: 26, color: C.white, stroke: 8 }).setDepth(DEPTH.hud));
    this.scene.tweens.add({ targets: parts, alpha: 0, delay: 3500, duration: 400, onComplete: () => parts.forEach((t) => t.destroy()) });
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
