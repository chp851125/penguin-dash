import * as Phaser from 'phaser';
import { C } from '../art/Pen';
import { FONT_FAMILY } from '../config';

export interface TextOptions { size?: number; color?: string; stroke?: number; strokeColor?: string; wrap?: number; align?: 'left' | 'center' | 'right' }

export function text(scene: Phaser.Scene, x: number, y: number, value: string, o: TextOptions = {}): Phaser.GameObjects.Text {
  const align = o.align ?? 'center';
  const pad = Math.ceil((o.stroke ?? 0) / 2) + 2;
  return scene.add
    .text(x, y, value, {
      fontFamily: FONT_FAMILY, fontSize: `${o.size ?? 20}px`, fontStyle: 'bold', color: o.color ?? C.ink,
      stroke: o.strokeColor ?? C.ink, strokeThickness: o.stroke ?? 0, align, padding: { x: pad, y: pad }, resolution: 2,
      wordWrap: o.wrap ? { width: o.wrap, useAdvancedWrap: true } : undefined,
    })
    .setOrigin({ left: 0, center: 0.5, right: 1 }[align], 0.5);
}

export interface ButtonOptions { w?: number; h?: number; size?: number; color?: number; textColor?: string }

/** 圓角按鈕：深色外框、按下會縮一下 */
export class Button extends Phaser.GameObjects.Container {
  private readonly face: Phaser.GameObjects.Graphics;
  private readonly caption: Phaser.GameObjects.Text;
  private readonly bw: number;
  private readonly bh: number;
  private enabled = true;

  constructor(scene: Phaser.Scene, x: number, y: number, label: string, onClick: () => void, private readonly o: ButtonOptions = {}) {
    super(scene, x, y);
    this.bw = o.w ?? 180;
    this.bh = o.h ?? 52;
    this.face = scene.add.graphics();
    this.caption = text(scene, 0, 0, label, { size: o.size ?? 22, color: o.textColor ?? C.white });
    this.add([this.face, this.caption]);
    this.paint();
    this.setSize(this.bw, this.bh).setInteractive({ useHandCursor: true });
    this.on('pointerdown', () => this.setScale(0.94));
    this.on('pointerout', () => this.setScale(1));
    this.on('pointerup', () => {
      this.setScale(1);
      if (this.enabled) onClick();
    });
    scene.add.existing(this);
  }

  setLabel(label: string): this {
    this.caption.setText(label);
    return this;
  }

  setColor(color: number): this {
    this.o.color = color;
    this.paint();
    return this;
  }

  setEnabled(on: boolean): this {
    this.enabled = on;
    this.setAlpha(on ? 1 : 0.45);
    return this;
  }

  private paint(): void {
    const { bw: w, bh: h } = this;
    const r = Math.min(18, h / 2);
    this.face.clear();
    this.face.fillStyle(0x2c2f63).fillRoundedRect(-w / 2 - 4, -h / 2 - 4, w + 8, h + 11, r + 4);
    this.face.fillStyle(this.o.color ?? 0xff5f8a).fillRoundedRect(-w / 2, -h / 2, w, h, r);
    this.face.fillStyle(0xffffff, 0.25).fillRoundedRect(-w / 2 + 8, -h / 2 + 5, w - 16, 7, 3.5);
  }
}
