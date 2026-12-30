/** 畫布解析度的等級（相對螢幕實際像素） */
const LEVELS = [1, 0.75, 0.55];
const SAMPLES = 120;
/** 平均每幀超過這個毫秒數，代表常常趕不上 60Hz */
const SLOW = 19;
/** 比這更久的是載入或切換分頁，不列入 */
const HITCH = 100;

/** 依實際幀時間決定要不要降低畫布解析度。降到底仍沒改善，代表瓶頸不在畫素（例如省電模式鎖 30 幀），就恢復原畫質不再試 */
export class Quality {
  private level = 0;
  private sum = 0;
  private count = 0;
  private base = 0;
  private settled = false;

  get scale(): number {
    return LEVELS[this.level];
  }

  /** 餵入一幀的毫秒數；倍率有變動時回傳 true */
  feed(ms: number): boolean {
    if (this.settled || ms > HITCH) return false;
    this.sum += ms;
    if (++this.count < SAMPLES) return false;
    const mean = this.sum / this.count;
    this.sum = 0;
    this.count = 0;
    if (mean <= SLOW) return false;
    if (!this.level) this.base = mean;
    if (this.level < LEVELS.length - 1) {
      this.level += 1;
      return true;
    }
    this.settled = true;
    if (mean < this.base * 0.93) return false;
    this.level = 0;
    return true;
  }
}
