export type PadAction = 'slide' | 'jump';

const ICON: Record<PadAction, string> = {
  jump: '<path d="M12 5 5 13h4v6h6v-6h4z"/>',
  slide: '<path d="M12 19l7-8h-4V5H9v6H5z"/>',
};
const LABEL: Record<PadAction, string> = { slide: '蹲下', jump: '跳' };
/** 電腦上顯示在按鈕裡的按鍵，左右各一，沒有方向鍵的小鍵盤也能用 */
const KEY: Record<PadAction, string> = { jump: 'Z', slide: '/' };

export const TOUCH = window.matchMedia('(pointer: coarse)');

/**
 * 畫面左右下角的操作按鈕。用網頁元素而不是畫在畫布裡，
 * 多指觸控比較可靠，也能避開手機的瀏海。
 */
export class TouchPad {
  private readonly root = document.createElement('div');
  private readonly held = new Map<PadAction, Set<number>>([['slide', new Set()], ['jump', new Set()]]);
  private readonly touched = new Set<PadAction>();
  private readonly buttons = new Map<PadAction, HTMLButtonElement>();

  constructor(private readonly canvas: HTMLCanvasElement, onPress: (action: PadAction) => void) {
    this.root.className = 'pad';
    for (const action of ['slide', 'jump'] as const) {
      const button = document.createElement('button');
      button.type = 'button';
      button.tabIndex = -1;
      button.className = `pad-${action}`;
      button.setAttribute('aria-label', LABEL[action]);
      button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[action]}</svg><span>${LABEL[action]}</span><kbd aria-hidden="true">${KEY[action]}</kbd>`;
      const ids = this.held.get(action)!;
      button.addEventListener('pointerdown', (e) => {
        // 不讓按鈕取得焦點，否則空白鍵會變成按按鈕
        e.preventDefault();
        if (e.button) return;
        button.setPointerCapture(e.pointerId);
        ids.add(e.pointerId);
        this.light();
        onPress(action);
      });
      for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
        button.addEventListener(type, (e) => {
          ids.delete(e.pointerId);
          this.light();
        });
      }
      button.addEventListener('contextmenu', (e) => e.preventDefault());
      this.buttons.set(action, button);
      this.root.append(button);
    }
    document.body.append(this.root);
    window.addEventListener('resize', this.layout);
    this.layout();
  }

  /** 按在按鈕外的半邊畫面時，對應的按鈕也要亮起來 */
  setTouched(action: PadAction, on: boolean): void {
    if (on) this.touched.add(action);
    else this.touched.delete(action);
    this.light();
  }

  private light(): void {
    this.buttons.forEach((button, action) => button.classList.toggle('down', this.isHeld(action) || this.touched.has(action)));
  }

  isHeld(action: PadAction): boolean {
    return this.held.get(action)!.size > 0;
  }

  release(): void {
    this.held.forEach((ids) => ids.clear());
    this.touched.clear();
    this.light();
  }

  setVisible(on: boolean): void {
    this.root.hidden = !on;
  }

  destroy(): void {
    window.removeEventListener('resize', this.layout);
    this.root.remove();
  }

  /** 對齊畫布左右下角 */
  private readonly layout = (): void => {
    // 等畫布先完成縮放
    requestAnimationFrame(() => {
      const box = this.canvas.getBoundingClientRect();
      // 手機用拇指按，要大很多；電腦只是提示按鍵
      const size = TOUCH.matches ? Math.max(70, Math.min(120, box.height * 0.22)) : Math.max(54, Math.min(96, box.height * 0.14));
      // 橢圓形：高度壓低、左右加寬，拇指不用對準
      const wide = TOUCH.matches ? Math.min(size * 2.7, window.innerWidth * 0.3) : size * 1.9;
      const side = Math.max(10, box.left - wide * 0.75);
      this.root.style.setProperty('--size', `${size}px`);
      this.root.style.setProperty('--wide', `${wide}px`);
      this.root.style.setProperty('--side', `${side}px`);
      this.root.style.setProperty('--bottom', `${window.innerHeight - box.bottom + 8}px`);
    });
  };
}
