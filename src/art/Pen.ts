/** 向量繪圖小工具：把 Canvas 2D 包成統一的描邊、上色與表情畫法。只管外觀。 */
export const C = {
  ink: '#2c2f63',
  pink: '#ff5f8a',
  mint: '#35cdb0',
  yellow: '#ffcf3a',
  purple: '#a98bff',
  orange: '#ffa032',
  blush: '#ff9fb4',
  white: '#ffffff',
  cake: '#f7a266',
  cakeDark: '#e2874e',
} as const;

export type Face = 'smile' | 'sleep' | 'mad' | 'dizzy';

export const ellipse = (x: number, y: number, w: number, h: number, r = 0): Path2D => {
  const p = new Path2D();
  p.ellipse(x, y, w / 2, h / 2, r, 0, Math.PI * 2);
  return p;
};

export const rect = (x: number, y: number, w: number, h: number, r = 0): Path2D => {
  const p = new Path2D();
  p.roundRect(x, y, w, h, r);
  return p;
};

export const path = (d: string): Path2D => new Path2D(d);

/** 星形或刺球：n 個角，外徑 a、內徑 b */
export const star = (x: number, y: number, n: number, a: number, b: number): Path2D => {
  const p = new Path2D();
  for (let i = 0; i < n * 2; i++) {
    const t = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 ? b : a;
    p.lineTo(x + Math.cos(t) * r, y + Math.sin(t) * r);
  }
  p.closePath();
  return p;
};

export class Pen {
  constructor(readonly ctx: CanvasRenderingContext2D) {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }

  fill(p: Path2D, color: string | CanvasGradient, alpha = 1): void {
    this.ctx.globalAlpha = alpha;
    this.ctx.fillStyle = color;
    this.ctx.fill(p);
    this.ctx.globalAlpha = 1;
  }

  line(p: Path2D, width = 5, color: string = C.ink, alpha = 1): void {
    this.ctx.globalAlpha = alpha;
    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = width;
    this.ctx.stroke(p);
    this.ctx.globalAlpha = 1;
  }

  at(x: number, y: number, rotate: number, scale: number, draw: () => void): void {
    this.ctx.save();
    this.ctx.translate(x, y);
    this.ctx.rotate(rotate);
    this.ctx.scale(scale, scale);
    draw();
    this.ctx.restore();
  }

  clip(p: Path2D, draw: () => void): void {
    this.ctx.save();
    this.ctx.clip(p);
    draw();
    this.ctx.restore();
  }

  /** 深色外框、主色，加上右下內側陰影 */
  shape(p: Path2D, color: string, width = 8): void {
    this.line(p, width);
    this.fill(p, color);
    this.clip(p, () => {
      const inner = new Path2D();
      inner.rect(-2000, -2000, 4000, 4000);
      inner.addPath(p, new DOMMatrix().translate(-5, -7));
      this.ctx.globalAlpha = 0.13;
      this.ctx.fillStyle = C.ink;
      this.ctx.fill(inner, 'evenodd');
      this.ctx.globalAlpha = 1;
    });
  }

  shine(x: number, y: number, w: number, h: number, r = -0.5): void {
    this.fill(ellipse(x, y, w, h, r), C.white, 0.6);
  }

  face(x: number, y: number, scale: number, mood: Face = 'smile'): void {
    this.at(x, y, 0, scale, () => {
      this.fill(ellipse(-24, 8, 13, 8), C.blush);
      this.fill(ellipse(24, 8, 13, 8), C.blush);
      if (mood === 'sleep') {
        this.line(path('M-20 0Q-14 6-8 0M8 0Q14 6 20 0M-4 7Q0 12 4 7'), 4);
        return;
      }
      if (mood === 'dizzy') {
        this.line(path('M-19-5L-9 5M-9-5L-19 5M9-5L19 5M19-5L9 5'), 4);
        this.fill(ellipse(0, 11, 10, 10), C.ink);
        return;
      }
      this.fill(ellipse(-13, 0, 9, 12), C.ink);
      this.fill(ellipse(13, 0, 9, 12), C.ink);
      if (mood === 'mad') {
        this.line(path('M-22-12L-8-7M22-12L8-7M-6 13Q0 7 6 13'), 4);
        return;
      }
      this.fill(ellipse(-11, -3, 4, 4), C.white);
      this.fill(ellipse(15, -3, 4, 4), C.white);
      this.line(path('M-6 5Q0 13 6 5'), 4);
    });
  }
}
