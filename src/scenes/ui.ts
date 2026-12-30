import * as Phaser from 'phaser';
import { ART_SCALE, bake, placeArt } from '../art/bake';
import { C } from '../art/Pen';
import { ITEMS } from '../art/props';
import { sound } from '../audio/sound';
import { COVER, FONT_FAMILY, GAME_HEIGHT, GAME_WIDTH } from '../config';
import { progress } from '../progress';
import { view } from '../screen';

export interface TextOptions { size?: number; color?: string; stroke?: number; strokeColor?: string; wrap?: number; align?: 'left' | 'center' | 'right' }

/** 中文換行：標點不會落在行首，數字和單位不會拆開 */
const wrapLines = (width: number) => (value: string, { context }: Phaser.GameObjects.Text): string[] => value.split('\n').flatMap((line) => {
  const lines = [''];
  for (const part of line.match(/(?:[\d.,+%A-Za-z]+ ?.?|.)[，。、；：！？）」]*/gu) ?? []) {
    const joined = lines[lines.length - 1] + part;
    if (joined === part || context.measureText(joined.trimEnd()).width <= width) lines[lines.length - 1] = joined;
    else lines.push(part.trimStart());
  }
  return lines.map((l) => l.trim());
});

export function text(scene: Phaser.Scene, x: number, y: number, value: string, o: TextOptions = {}): Phaser.GameObjects.Text {
  const align = o.align ?? 'center';
  const pad = Math.ceil((o.stroke ?? 0) / 2) + 2;
  return scene.add
    .text(x, y, value, {
      fontFamily: FONT_FAMILY, fontSize: `${o.size ?? 20}px`, fontStyle: 'bold', color: o.color ?? C.ink,
      stroke: o.strokeColor ?? C.ink, strokeThickness: o.stroke ?? 0, align, padding: { x: pad, y: pad }, resolution: ART_SCALE,
      wordWrap: o.wrap ? { callback: wrapLines(o.wrap) } : undefined,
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
      if (!this.enabled) return;
      sound.play('click');
      onClick();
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

/** 圓角面板 */
export function panel(scene: Phaser.Scene, x: number, y: number, w: number, h: number, color = 0xffffff, alpha = 1): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics({ x, y });
  g.fillStyle(0x2c2f63, alpha).fillRoundedRect(-w / 2 - 4, -h / 2 - 4, w + 8, h + 8, 26);
  g.fillStyle(color, alpha).fillRoundedRect(-w / 2, -h / 2, w, h, 22);
  return g;
}

/** 銅、銀、金的主色與亮面 */
const MEDAL_COLOR = [[0xd98a4e, 0xf2b27c], [0x9fb0c8, 0xeef4fb], [0xffc21f, 0xffe88a]] as const;

/** 在 g 上畫一面獎牌；level 1 銅、2 銀、3 金。還沒拿到的只剩空框 */
export function drawMedal(g: Phaser.GameObjects.Graphics, x: number, y: number, level: number, r = 11, owned = true): void {
  if (!owned) {
    g.lineStyle(2.5, 0xc3c7e0).strokeCircle(x, y, r - 1.5);
    return;
  }
  const [base, light] = MEDAL_COLOR[level - 1];
  g.fillStyle(0x2c2f63).fillCircle(x, y, r + 1.5);
  g.fillStyle(base).fillCircle(x, y, r - 1);
  const points = Array.from({ length: 10 }, (_, i) => {
    const [t, d] = [(i * Math.PI) / 5 - Math.PI / 2, (r - 2) * (i % 2 ? 0.42 : 0.9)];
    return new Phaser.Math.Vector2(x + Math.cos(t) * d, y + Math.sin(t) * d);
  });
  g.fillStyle(light).fillPoints(points, true);
}

/** 蓋住整個畫面的彈出視窗，底下的按鈕會被擋住。永遠在看得到的範圍正中央 */
export function dialog(scene: Phaser.Scene, w: number, h: number, parts: (cx: number, cy: number) => Phaser.GameObjects.GameObject[]): Phaser.GameObjects.Container {
  const [cx, cy] = [GAME_WIDTH / 2, GAME_HEIGHT / 2];
  const shade = scene.add.rectangle(GAME_WIDTH / 2, cy, COVER.w * 1.1, COVER.h * 2, 0x2c2f63, 0.55).setInteractive();
  const box = scene.add.container(0, 0, [shade, panel(scene, cx, cy, w, h), ...parts(cx, cy)]).setDepth(DIALOG_DEPTH);
  // 遊戲畫面貼齊上緣，視窗比較高時正中央會往下移
  const place = (): void => { box.setY(scene.cameras.main.scrollY + view.height / 2 - GAME_HEIGHT / 2); };
  place();
  scene.events.on(Phaser.Scenes.Events.UPDATE, place);
  box.once('destroy', () => scene.events.off(Phaser.Scenes.Events.UPDATE, place));
  return box;
}
export const DIALOG_DEPTH = 30;

/** 遊戲內確認視窗 */
export function confirm(scene: Phaser.Scene, title: string, body: string, yes: string, onYes: () => void): void {
  const box = dialog(scene, 560, 290, (cx, cy) => [
    text(scene, cx, cy - 98, title, { size: 28 }),
    text(scene, cx, cy - 18, body, { size: 19, wrap: 480 }),
    new Button(scene, cx - 125, cy + 92, '取消', () => box.destroy(), { w: 200, color: 0x8f95c4 }),
    new Button(scene, cx + 125, cy + 92, yes, () => {
      box.destroy();
      onYes();
    }, { w: 200 }),
  ]);
  box.setData('back', () => box.destroy());
}

/** 畫面下方短暫出現的訊息 */
export function toast(scene: Phaser.Scene, message: string): void {
  const t = text(scene, GAME_WIDTH / 2, GAME_HEIGHT - 60, message, { size: 22, color: C.white, stroke: 8 }).setDepth(DIALOG_DEPTH + 1);
  scene.tweens.add({ targets: t, alpha: 0, y: t.y - 24, delay: 1500, duration: 400, onComplete: () => t.destroy() });
}

/** 按上一頁時先關掉可以取消的視窗；有關到就回傳 true */
export function closeDialog(scene: Phaser.Scene): boolean {
  const box = scene.children.list.filter((o) => 'depth' in o && o.depth === DIALOG_DEPTH && o.getData('back')).pop();
  box?.getData('back')();
  return Boolean(box);
}

/** 是否有彈出視窗開著 */
export const dialogOpen = (scene: Phaser.Scene): boolean => scene.children.list.some((o) => 'depth' in o && o.depth === DIALOG_DEPTH);

/** 切換「儲存紀錄」；關閉前先確認，完成後呼叫 onChange */
export function toggleStorage(scene: Phaser.Scene, onChange: () => void): void {
  if (!progress.enabled) {
    progress.setEnabled(true);
    onChange();
    toast(scene, '已把目前進度存起來');
    return;
  }
  confirm(scene, '關閉儲存紀錄？', '這台裝置上的遊戲存檔會被刪除。\n目前進度可以繼續玩，但關掉網頁後就會消失。', '關閉並刪除', () => {
    progress.setEnabled(false);
    onChange();
  });
}

/** 「儲存紀錄」的快捷開關：膠囊外框、有眼睛的滑鈕，右邊標示開或關 */
export function recordSwitch(scene: Phaser.Scene, x: number, y: number): Phaser.GameObjects.Container {
  const [w, h] = [172, 44];
  const face = scene.add.graphics();
  const state = text(scene, 60, 0, '', { size: 17 });
  const paint = (): void => {
    const on = progress.enabled;
    const tint = on ? 0x8fe3cf : 0xd3d6ea;
    const knob = on ? -39 : -63;
    face.clear();
    face.fillStyle(0x2c2f63).fillRoundedRect(-w / 2 - 4, -h / 2 - 4, w + 8, h + 11, h / 2 + 4);
    face.fillStyle(0xffffff).fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
    face.fillStyle(0x2c2f63).fillRoundedRect(-78, -15, 54, 30, 15);
    face.fillStyle(tint).fillRoundedRect(-75, -12, 48, 24, 12);
    face.fillStyle(0x2c2f63).fillCircle(knob, 0, 15);
    face.fillStyle(0xffffff).fillCircle(knob, 0, 12);
    face.fillStyle(0x2c2f63).fillCircle(knob - 4, 0, 2.4).fillCircle(knob + 4, 0, 2.4);
    face.fillStyle(tint).fillRoundedRect(44, -13, 32, 26, 9);
    state.setText(on ? '開' : '關');
  };
  const box = scene.add.container(x, y, [face, text(scene, 10, 0, '紀錄', { size: 20 }), state]).setSize(w, h).setInteractive({ useHandCursor: true });
  box.on('pointerdown', () => box.setScale(0.94));
  box.on('pointerout', () => box.setScale(1));
  box.on('pointerup', () => {
    box.setScale(1);
    sound.play('click');
    toggleStorage(scene, paint);
  });
  paint();
  return box;
}

/** 音樂或音效的一列控制：左邊開關、中間拉桿、右邊百分比。x 是左緣，w 是總寬 */
export function volumeRow(scene: Phaser.Scene, x: number, y: number, kind: 'music' | 'sfx', w: number): Phaser.GameObjects.GameObject[] {
  const [from, length] = [x + 112, w - 112 - 74];
  const g = scene.add.graphics();
  const percent = text(scene, x + w, y, '', { size: 18, align: 'right' });
  const level = (): number => (progress.data.sound[kind] ? progress.data.sound[kind === 'music' ? 'musicVol' : 'sfxVol'] : 0);
  const paint = (): void => {
    const v = level();
    button.setColor(v ? 0x35cdb0 : 0x8f95c4);
    percent.setText(v ? `${Math.round(v * 100)}%` : '關');
    g.clear();
    g.fillStyle(0x2c2f63).fillRoundedRect(from - 10, y - 10, length + 20, 20, 10);
    g.fillStyle(0xd3d6ea).fillRoundedRect(from - 6, y - 6, length + 12, 12, 6);
    if (v) g.fillStyle(0x35cdb0).fillRoundedRect(from - 6, y - 6, length * v + 12, 12, 6);
    g.fillStyle(0x2c2f63).fillCircle(from + length * v, y, 17).fillStyle(0xffffff).fillCircle(from + length * v, y, 13);
  };
  const button = new Button(scene, x + 40, y, kind === 'music' ? '音樂' : '音效', () => {
    sound.toggle(kind);
    paint();
  }, { w: 80, h: 42, size: 19 });
  let held: number | null = null;
  const drag = (p: Phaser.Input.Pointer): void => {
    // 以 5% 為一格
    const v = Math.round(Phaser.Math.Clamp((p.worldX - from) / length, 0, 1) * 20) / 20;
    if (v === level()) return;
    sound.setVolume(kind, v);
    paint();
  };
  const zone = scene.add.zone(from + length / 2, y, length + 48, 46).setInteractive({ useHandCursor: true });
  zone.on('pointerdown', (p: Phaser.Input.Pointer) => {
    held = p.id;
    drag(p);
  });
  const move = (p: Phaser.Input.Pointer): void => {
    if (p.id === held) drag(p);
  };
  const up = (p: Phaser.Input.Pointer): void => {
    if (p.id !== held) return;
    held = null;
    if (kind === 'sfx') sound.play('coin');
  };
  scene.input.on('pointermove', move);
  for (const type of ['pointerup', 'pointerupoutside']) scene.input.on(type, up);
  zone.once('destroy', () => {
    scene.input?.off('pointermove', move);
    for (const type of ['pointerup', 'pointerupoutside']) scene.input?.off(type, up);
  });
  paint();
  return [g, zone, button, percent];
}

/** 右上角的持有金幣；回傳更新函式 */
export function coinBadge(scene: Phaser.Scene, y = 42): () => void {
  bake(scene, 'coin', ITEMS.coin);
  const amount = text(scene, GAME_WIDTH - 26, y, '', { size: 24, color: C.white, stroke: 7, align: 'right' });
  const icon = placeArt(scene, 'coin', ITEMS.coin, 0, y).setScale(0.8 / ART_SCALE);
  const refresh = (): void => {
    amount.setText(progress.data.coins.toLocaleString('en-US'));
    icon.setX(amount.x - amount.width - 14);
  };
  refresh();
  return refresh;
}
