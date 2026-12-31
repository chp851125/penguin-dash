import { isAchievement } from './achievements';
import { MAPS, type MapId } from './maps';
import { isPenguin, MAX_LEVEL, type PenguinId } from './penguins';
import { isPet, type PetId } from './pets';
import { RECORD_IDS, type RecordId } from './records';
import { isTreasure, MAX_EQUIPPED, type TreasureId } from './treasures';

/** 存檔：全部放在 penguin-dash: 開頭的 key，不碰同網域其他網站的資料 */
export const PREFIX = 'penguin-dash:';
const SAVE_KEY = `${PREFIX}save`;
const SWITCH_KEY = `${PREFIX}storage`;
export const SAVE_VERSION = 3;
const START_COINS = 300;
export const DEFAULT_VOL = 0.7;

export interface SaveData {
  version: typeof SAVE_VERSION;
  coins: number;
  /** 糖屑：重複角色換來的升級材料 */
  crumbs: number;
  /** 票券：每抽一次扭蛋得一張，可以換指定的企鵝或搭檔 */
  tickets: number;
  /** 各地圖最高分 */
  best: Record<string, number>;
  /** 已解鎖的地圖與上次選的地圖 */
  maps: MapId[];
  map: MapId;
  /** 擁有的企鵝、寵物與等級 */
  penguins: Partial<Record<PenguinId, number>>;
  pets: Partial<Record<PetId, number>>;
  /** 出場、接力與同行；接力和寵物可以不帶 */
  penguin: PenguinId;
  relay: PenguinId | null;
  pet: PetId | null;
  /** 寶物等級與目前攜帶的寶物 */
  treasures: Partial<Record<TreasureId, number>>;
  equipped: TreasureId[];
  /** 音樂、音效的開關與音量（0～1） */
  sound: { music: boolean; sfx: boolean; musicVol: number; sfxVol: number };
  /** 累計紀錄與已領獎的成就 */
  records: Partial<Record<RecordId, number>>;
  claimed: string[];
  /** 兩台扭蛋機距離上次 SR 以上的抽數 */
  pity: { penguin: number; pet: number };
  /** 兩台扭蛋機距離上次 SSR 的抽數 */
  ssrPity: { penguin: number; pet: number };
}

export const newSave = (): SaveData => ({
  version: SAVE_VERSION, coins: START_COINS, crumbs: 0, tickets: 0, best: {}, maps: ['cupcake'], map: 'cupcake',
  penguins: { bobo: 1 }, pets: { bobo: 1 }, penguin: 'bobo', relay: null, pet: 'bobo', treasures: {}, equipped: [], sound: { music: true, sfx: true, musicVol: DEFAULT_VOL, sfxVol: DEFAULT_VOL }, records: {}, claimed: [], pity: { penguin: 0, pet: 0 }, ssrPity: { penguin: 0, pet: 0 },
});

type Raw = Record<string, unknown>;
const isRecord = (v: unknown): v is Raw => typeof v === 'object' && v !== null && !Array.isArray(v);
const isCount = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= Number.MAX_SAFE_INTEGER;
const isMap = (v: unknown): v is MapId => MAPS.some((m) => m.id === v);
const need = (ok: boolean, message: string): void => {
  if (!ok) throw new Error(message);
};

/** 第 1 版只有金幣與最高分，角色當時是暫時全開；轉換後保留金幣與紀錄，並依最高分補開地圖 */
function fromV1(raw: Raw): Raw {
  const fresh = newSave();
  need(isCount(raw.coins), '金幣數量不正確');
  const best = isRecord(raw.best) ? raw.best : {};
  const maps = MAPS.filter((m, i) => i === 0 || best[m.id] !== undefined || Number(best[MAPS[i - 1].id]) >= m.goal).map((m) => m.id);
  return { ...fresh, coins: Number(raw.coins) + START_COINS, best, maps };
}

/** 第 2 版的寵物是動物，改成對應的專屬搭檔，等級不變 */
const OLD_PETS: Record<string, PetId> = {
  turtle: 'bobo', bunny: 'peach', sheep: 'mint', mouse: 'lemon', jellyfish: 'grape',
  bird: 'sea', dog: 'caramel', dragon: 'matcha', fox: 'sakura', cat: 'star',
};
function fromV2(raw: Raw): Raw {
  need(isRecord(raw.pets), '收藏資料不正確');
  const pets = Object.fromEntries(Object.entries(raw.pets as Raw).map(([id, level]) => [OLD_PETS[id] ?? id, level]));
  return { ...raw, version: SAVE_VERSION, pets, pet: OLD_PETS[raw.pet as string] ?? null };
}

/** 擁有清單：id 要認得、等級要在範圍內 */
function levels<T extends string>(raw: unknown, known: (id: unknown) => id is T, starter?: T): Partial<Record<T, number>> {
  need(isRecord(raw), '收藏資料不正確');
  const out: Partial<Record<T, number>> = {};
  for (const [id, level] of Object.entries(raw as Raw)) {
    need(known(id) && isCount(level) && level >= 1 && level <= MAX_LEVEL, '收藏資料不正確');
    out[id as T] = level as number;
  }
  if (starter) out[starter] ??= 1;
  return out;
}

const volume = (v: unknown): number => (typeof v === 'number' && v >= 0 && v <= 1 ? v : DEFAULT_VOL);

/** 驗證並整理存檔內容，舊版會自動轉換；格式不符時丟出錯誤 */
export function parseSave(input: unknown): SaveData {
  need(isRecord(input), '存檔格式不正確');
  let raw = input as Raw;
  if (raw.version === 1) raw = fromV1(raw);
  if (raw.version === 2) raw = fromV2(raw);
  need(raw.version === SAVE_VERSION, '不支援的存檔版本');
  need(isCount(raw.coins) && isCount(raw.crumbs), '金幣或糖屑數量不正確');
  need(isRecord(raw.best) && Object.values(raw.best).every(isCount), '最高分資料不正確');
  need(Array.isArray(raw.maps) && raw.maps.every(isMap), '地圖資料不正確');
  need(isRecord(raw.pity) && isCount(raw.pity.penguin) && isCount(raw.pity.pet), '抽獎資料不正確');
  // SSR 保底是後來加的，舊存檔從零開始累計
  const ssrPity = (raw.ssrPity ?? newSave().ssrPity) as SaveData['ssrPity'];
  need(isRecord(ssrPity) && isCount(ssrPity.penguin) && isCount(ssrPity.pet), '抽獎資料不正確');
  // 票券是後來加的，舊存檔沒有這一欄
  need(isCount(raw.tickets ?? 0), '票券數量不正確');
  const penguins = levels(raw.penguins, isPenguin, 'bobo');
  const pets = levels(raw.pets, isPet, 'bobo');
  const maps = [...new Set<MapId>(['cupcake', ...(raw.maps as MapId[])])];
  // 寶物是後來加的，早期的第 2 版存檔沒有這兩欄
  const treasures = levels(raw.treasures ?? {}, isTreasure);
  need(Array.isArray(raw.equipped ?? []), '寶物資料不正確');
  const equipped = [...new Set((raw.equipped ?? []) as unknown[])].filter(isTreasure).filter((id) => treasures[id]).slice(0, MAX_EQUIPPED);
  // 成就是後來加的，舊存檔從零開始累計
  need(isRecord(raw.records ?? {}) && Array.isArray(raw.claimed ?? []), '成就資料不正確');
  const old = (raw.records ?? {}) as Raw;
  need(RECORD_IDS.every((id) => isCount(old[id] ?? 0)), '成就資料不正確');
  const records = Object.fromEntries(RECORD_IDS.filter((id) => old[id]).map((id) => [id, old[id]])) as SaveData['records'];
  const claimed = [...new Set((raw.claimed ?? []) as unknown[])].filter(isAchievement);
  const sound = isRecord(raw.sound) ? raw.sound : {};
  const pity = raw.pity as SaveData['pity'];
  const penguin = isPenguin(raw.penguin) && penguins[raw.penguin] ? raw.penguin : 'bobo';
  return {
    version: SAVE_VERSION,
    coins: raw.coins as number,
    crumbs: raw.crumbs as number,
    tickets: (raw.tickets ?? 0) as number,
    best: { ...(raw.best as Record<string, number>) },
    maps,
    map: isMap(raw.map) && maps.includes(raw.map) ? raw.map : 'cupcake',
    penguins,
    pets,
    penguin,
    relay: isPenguin(raw.relay) && penguins[raw.relay] && raw.relay !== penguin ? raw.relay : null,
    pet: isPet(raw.pet) && pets[raw.pet] ? raw.pet : null,
    treasures,
    equipped,
    sound: { music: sound.music !== false, sfx: sound.sfx !== false, musicVol: volume(sound.musicVol), sfxVol: volume(sound.sfxVol) },
    records,
    claimed,
    pity: { penguin: pity.penguin, pet: pity.pet },
    ssrPity: { penguin: ssrPity.penguin, pet: ssrPity.pet },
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

  /** 匯出成文字；內容就是存檔本身 */
  export(): string {
    return JSON.stringify(this.data);
  }

  /** 匯入文字。先完整驗證，失敗時丟出錯誤且不更動目前進度 */
  import(content: string): void {
    let raw: unknown;
    try {
      raw = JSON.parse(content);
    } catch {
      throw new Error('這不是企鵝衝衝衝的存檔');
    }
    // 音量是這台裝置的設定，不跟著存檔換
    this.data = { ...parseSave(raw), sound: this.data.sound };
    this.persist();
  }

  /** 清除遊戲資料並重置進度，開關與聲音設定不變 */
  reset(): void {
    this.data = { ...newSave(), sound: this.data.sound };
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
