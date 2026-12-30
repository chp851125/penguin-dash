import * as Phaser from 'phaser';
import { GAME_HEIGHT } from '../config';
import { view } from '../screen';
import { dialogOpen } from './ui';

interface Area { left: number; right: number; top: number; /** 內容總高度 */ content: number }
interface Row {
  node: Phaser.GameObjects.Container;
  y: number;
  h: number;
  /** 第一次快要看到時呼叫 */
  reveal: (() => void) | null;
  /** 點擊位置：x 是場景座標、y 相對於卡片中心；有處理就回傳 true */
  tap: (x: number, y: number) => boolean;
}

/** 手指移動超過這個距離就算拖曳，不算點擊 */
const TAP_SLOP = 8;
const FRICTION = 3.2;

/** 像手機一樣用手指或滑鼠拖著捲動的清單：放開會滑行，拉過頭會彈回，沒有捲軸 */
export class ScrollList {
  private offset = 0;
  private speed = 0;
  private drag: { id: number; from: number; last: number; at: number; moved: boolean } | null = null;
  private readonly rows: Row[] = [];

  constructor(scene: Phaser.Scene, private readonly area: Area) {
    const { input, events } = scene;
    const inside = (p: Phaser.Input.Pointer): boolean => p.worldX > area.left && p.worldX < area.right && p.worldY > area.top;
    input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      // 有彈出視窗時不要點到後面的清單
      if (this.drag || !inside(p) || dialogOpen(scene)) return;
      // 滑行中按下只是停住，不要誤選卡片
      this.drag = { id: p.id, from: p.worldY, last: p.worldY, at: p.time, moved: Math.abs(this.speed) > 60 };
      this.speed = 0;
    });
    input.on('pointermove', (p: Phaser.Input.Pointer) => this.move(p));
    const up = (p: Phaser.Input.Pointer): void => this.release(p);
    input.on('pointerup', up);
    input.on('pointerupoutside', up);
    input.on('wheel', (p: Phaser.Input.Pointer, _over: unknown, _dx: number, dy: number) => {
      if (!inside(p)) return;
      this.speed = 0;
      this.offset = Phaser.Math.Clamp(this.offset + dy * 0.8, 0, this.max);
    });
    const tick = (_time: number, delta: number): void => this.tick(Math.min(delta, 50) / 1000);
    events.on(Phaser.Scenes.Events.UPDATE, tick);
    events.once(Phaser.Scenes.Events.SHUTDOWN, () => events.off(Phaser.Scenes.Events.UPDATE, tick));
  }

  add(node: Phaser.GameObjects.Container, h: number, { reveal, tap }: Pick<Row, 'reveal' | 'tap'>): void {
    this.rows.push({ node, y: node.y, h, reveal, tap });
  }

  /** 直接捲到讓某個位置出現在上方 */
  show(y: number): void {
    // 露出一點上一列，看得出上面還有
    this.offset = Phaser.Math.Clamp(y - 60, 0, this.max);
    this.layout();
  }

  /** 選單在比較高的視窗會上下置中，所以底緣也要跟著算 */
  private get bottom(): number {
    return (GAME_HEIGHT + view.height) / 2;
  }

  private get max(): number {
    return Math.max(0, this.area.content - (this.bottom - this.area.top));
  }

  private move(p: Phaser.Input.Pointer): void {
    const d = this.drag;
    if (!d || p.id !== d.id) return;
    if (!d.moved && Math.abs(p.worldY - d.from) < TAP_SLOP) return;
    d.moved = true;
    const dy = d.last - p.worldY;
    const outside = this.offset < 0 || this.offset > this.max;
    this.offset += dy * (outside ? 0.4 : 1);
    const dt = Math.max(1, p.time - d.at) / 1000;
    this.speed = Phaser.Math.Linear(this.speed, Phaser.Math.Clamp(dy / dt, -2600, 2600), 0.6);
    d.last = p.worldY;
    d.at = p.time;
  }

  private release(p: Phaser.Input.Pointer): void {
    const d = this.drag;
    if (!d || p.id !== d.id) return;
    this.drag = null;
    if (d.moved) {
      // 停住一會才放開，就不要再滑
      if (p.time - d.at > 90) this.speed = 0;
      return;
    }
    this.rows.some((r) => r.tap(p.worldX, p.worldY - r.node.y));
  }

  private tick(dt: number): void {
    if (!this.drag) {
      this.offset += this.speed * dt;
      this.speed *= Math.exp(-FRICTION * dt);
      if (Math.abs(this.speed) < 8) this.speed = 0;
      const edge = Phaser.Math.Clamp(this.offset, 0, this.max);
      if (edge !== this.offset) {
        this.speed *= Math.exp(-14 * dt);
        this.offset += (edge - this.offset) * (1 - Math.exp(-12 * dt));
        if (Math.abs(edge - this.offset) < 0.3) this.offset = edge;
      }
    }
    this.layout();
  }

  private layout(): void {
    const bottom = this.bottom;
    let budget = 3;
    for (const row of this.rows) {
      const y = row.y - this.offset;
      const near = (margin: number): boolean => y + row.h / 2 > this.area.top - margin && y - row.h / 2 < bottom + margin;
      row.node.setY(y).setVisible(near(20));
      // 每格最多畫幾張，捲動才不會頓
      if (row.reveal && budget > 0 && near(260)) {
        row.reveal();
        row.reveal = null;
        budget -= 1;
      }
    }
  }
}
