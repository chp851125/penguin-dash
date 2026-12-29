import { isPenguin, type PenguinId } from './penguins';
import { isPet, type PetId } from './pets';

/** 存檔：全部放在 penguin-dash: 開頭的 key，不碰同網域其他網站的資料 */
export const PREFIX = 'penguin-dash:';
const SAVE_KEY = `${PREFIX}save`;
const SWITCH_KEY = `${PREFIX}storage`;
export const SAVE_VERSION = 1;

export interface SaveData {
  version: typeof SAVE_VERSION;
  coins: number;
  /** 各地圖最高分 */
  best: Record<string, number>;
  /** 上次選的地圖 */
  map: string;
  /** 出場與接力的企鵝；接力可以不帶 */
  penguin: PenguinId;
  relay: PenguinId | null;
  pet: PetId | null;
}

export const newSave = (): SaveData => ({ version: SAVE_VERSION, coins: 0, best: {}, map: 'cupcake', penguin: 'bobo', relay: null, pet: null });

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isCount = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= Number.MAX_SAFE_INTEGER;

/** 驗證存檔內容；格式不符時丟出錯誤 */
export function parseSave(raw: unknown): SaveData {
  if (!isRecord(raw)) throw new Error('存檔格式不正確');
  if (raw.version !== SAVE_VERSION) throw new Error('不支援的存檔版本');
  if (!isCount(raw.coins)) throw new Error('金幣數量不正確');
  if (!isRecord(raw.best) || !Object.values(raw.best).every(isCount)) throw new Error('最高分資料不正確');
  if (raw.map !== undefined && typeof raw.map !== 'string') throw new Error('地圖資料不正確');
  const penguin = isPenguin(raw.penguin) ? raw.penguin : 'bobo';
  return {
    version: SAVE_VERSION,
    coins: raw.coins,
    best: { ...raw.best } as Record<string, number>,
    map: raw.map ?? 'cupcake',
    penguin,
    relay: isPenguin(raw.relay) && raw.relay !== penguin ? raw.relay : null,
    pet: isPet(raw.pet) ? raw.pet : null,
  };
}

type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem' | 'key' | 'length'>;

export class SaveStore {
  data: SaveData = newSave();
  private on = true;

  constructor(private readonly store: Store | null) {
    this.on = this.read(SWITCH_KEY) !== 'off';
    const raw = this.on ? this.read(SAVE_KEY) : null;
    if (!raw) return;
    try {
      this.data = parseSave(JSON.parse(raw));
    } catch {
      // 壞掉的存檔另存一份再重新開始，避免直接蓋掉
      this.write(`${PREFIX}save-broken`, raw);
    }
  }

  get enabled(): boolean {
    return this.on;
  }

  /** 修改進度；開關開啟時同步寫入 */
  update(change: (data: SaveData) => void): void {
    change(this.data);
    this.persist();
  }

  setEnabled(on: boolean): void {
    this.on = on;
    if (on) {
      this.remove(SWITCH_KEY);
      this.persist();
      return;
    }
    this.wipe();
    this.write(SWITCH_KEY, 'off');
  }

  /** 清除遊戲資料並重置進度，開關狀態不變 */
  reset(): void {
    this.data = newSave();
    this.wipe();
    if (!this.on) this.write(SWITCH_KEY, 'off');
  }

  private persist(): void {
    if (this.on) this.write(SAVE_KEY, JSON.stringify(this.data));
  }

  private wipe(): void {
    if (!this.store) return;
    try {
      const keys = Array.from({ length: this.store.length }, (_, i) => this.store?.key(i));
      keys.forEach((key) => key?.startsWith(PREFIX) && this.remove(key));
    } catch {
      // 瀏覽器禁止存取時，進度只留在記憶體
    }
  }

  private read(key: string): string | null {
    try {
      return this.store?.getItem(key) ?? null;
    } catch {
      return null;
    }
  }

  private write(key: string, value: string): void {
    try {
      this.store?.setItem(key, value);
    } catch {
      // 空間不足或被禁止時，進度只留在記憶體
    }
  }

  private remove(key: string): void {
    try {
      this.store?.removeItem(key);
    } catch {
      // 同上
    }
  }
}
