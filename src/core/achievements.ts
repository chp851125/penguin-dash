import { levelOf } from './upgrade';
import { MAX_LEVEL, type SaveData } from './save';
import { PENGUIN_IDS, PENGUINS, type PenguinId } from './penguins';
import { PETS, type PetId } from './pets';
import { MAPS } from './maps';
import { MEDALS, medalCount } from './medals';
import { TREASURE_IDS } from './treasures';
import { isSnack } from './skills';
import type { Sim } from './sim';
import type { RecordId } from './records';

export interface Reward { coins?: number; crumbs?: number; tickets?: number }
export type Group = 'run' | 'map' | 'collect' | 'grow';
export const GROUP_NAME: Record<Group, string> = { run: '跑酷', map: '地圖', collect: '收集', grow: '養成' };
export interface Achievement {
  id: string;
  group: Group;
  name: string;
  note: string;
  goal: number;
  reward: Reward;
  /** 目前進度 */
  now: (save: SaveData) => number;
}

type Tier = readonly [goal: number, name: string, reward: Reward];
const n = (v: number): string => v.toLocaleString('en-US');

/** 同一類成就分成幾階，說明裡的數字由門檻帶入 */
const family = (group: Group, key: string, note: (goal: string) => string, now: Achievement['now'], tiers: readonly Tier[]): Achievement[] =>
  tiers.map(([goal, name, reward], i) => ({ id: `${key}-${i + 1}`, group, name, note: note(n(goal)), goal, reward, now }));
const record = (id: RecordId): Achievement['now'] => (save) => save.records[id] ?? 0;
const count = (list: object): number => Object.keys(list).length;
const ssr = (save: SaveData): number =>
  Object.keys(save.penguins).filter((id) => PENGUINS[id as PenguinId].rarity === 'SSR').length
  + Object.keys(save.pets).filter((id) => PETS[id as PetId].rarity === 'SSR').length;
const maxed = (save: SaveData): number =>
  (['penguin', 'pet', 'treasure'] as const).reduce((sum, kind) => {
    const ids = Object.keys({ penguin: save.penguins, pet: save.pets, treasure: save.treasures }[kind]);
    return sum + ids.filter((id) => levelOf(save, kind, id) >= MAX_LEVEL).length;
  }, 0);

/** 銅、銀、金牌的獎勵 */
const MEDAL_REWARD: readonly Reward[] = [{ coins: 200 }, { coins: 600, crumbs: 20 }, { coins: 1500, tickets: 3 }];

/** 獎勵和內容對應：跑步、撿錢給金幣，扭蛋、收藏給票券，升級、打碎給糖屑 */
export const ACHIEVEMENTS: readonly Achievement[] = [
  ...family('run', 'runs', (g) => `完成 ${g} 場跑酷`, record('runs'), [
    [1, '踏出第一步', { coins: 100 }], [10, '暖身完畢', { coins: 300 }], [50, '天天來跑', { coins: 1000 }], [200, '跑道常客', { coins: 3000 }]]),
  ...family('run', 'meters', (g) => `累計跑 ${g} 公尺`, record('meters'), [
    [5000, '小小旅行', { coins: 300 }], [30000, '環島企鵝', { coins: 1000 }], [150000, '繞地球走走', { coins: 3000 }]]),
  ...family('run', 'far', (g) => `單場跑到 ${g} 公尺`, record('far'), [
    [800, '越跑越遠', { coins: 200 }], [1600, '停不下來', { coins: 600 }], [2800, '風一樣的企鵝', { coins: 2000 }]]),
  ...family('run', 'flawless', (g) => `從起點連續跑 ${g} 公尺沒受傷`, record('flawless'), [
    [400, '身手俐落', { coins: 200 }], [1000, '毫髮無傷', { coins: 800 }], [2000, '零失誤', { coins: 2500 }]]),
  ...family('run', 'score', (g) => `單場拿到 ${g} 分`, (save) => Math.max(0, ...Object.values(save.best)), [
    [3000, '小有成績', { coins: 200 }], [8000, '分數高手', { coins: 800 }], [15000, '分數大師', { coins: 2000 }], [30000, '傳說跑者', { coins: 5000 }]]),
  ...family('map', 'maps', (g) => `開放 ${g} 張地圖`, (save) => save.maps.length, [
    [3, '出門走走', { coins: 300 }], [8, '背包客', { coins: 1200 }], [16, '走遍天下', { coins: 4000, tickets: 20 }], [MAPS.length, '世界地圖完成', { coins: 8000, tickets: 40 }]]),
  ...family('map', 'trials', (g) => `沒受傷突破 ${g} 次難關`, record('trials'), [
    [1, '難不倒我', { coins: 200 }], [20, '破關好手', { coins: 1000, tickets: 5 }], [100, '難關剋星', { coins: 3000, tickets: 20 }]]),
  ...family('map', 'silvers', (g) => `${g} 張地圖拿到銀牌以上`, (save) => medalCount(save, 2), [
    [5, '銀光閃閃', { tickets: 10 }], [15, '銀色旅程', { tickets: 25 }], [MAPS.length, '滿天銀星', { tickets: 60 }]]),
  ...family('map', 'golds', (g) => `${g} 張地圖拿到金牌`, (save) => medalCount(save, 3), [
    [3, '金牌跑者', { tickets: 15 }], [12, '金色傳說', { tickets: 40 }], [MAPS.length, '衝衝衝之王', { coins: 20000, tickets: 100 }]]),
  ...family('run', 'coins', (g) => `累計在路上撿 ${g} 枚金幣`, record('coins'), [
    [300, '叮叮噹噹', { coins: 200 }], [3000, '荷包滿滿', { coins: 1000 }], [20000, '金幣收藏家', { coins: 4000 }]]),
  ...family('run', 'snacks', (g) => `累計吃 ${g} 顆點心`, record('snacks'), [
    [500, '開胃小點', { crumbs: 20 }], [5000, '甜點肚', { crumbs: 80 }], [30000, '永遠吃不飽', { crumbs: 250 }]]),
  ...family('run', 'jumps', (g) => `累計跳 ${g} 次`, record('jumps'), [
    [200, '蹦蹦跳跳', { crumbs: 20 }], [3000, '彈簧腿', { crumbs: 100 }]]),
  ...family('run', 'slides', (g) => `累計滑行 ${g} 次`, record('slides'), [
    [100, '肚皮滑冰', { crumbs: 20 }], [1500, '貼地飛行', { crumbs: 100 }]]),
  ...family('run', 'breaks', (g) => `累計打碎 ${g} 個障礙`, record('breaks'), [
    [20, '借過借過', { crumbs: 20 }], [200, '勢不可擋', { crumbs: 80 }], [1500, '拆除大隊', { crumbs: 250 }]]),
  ...family('run', 'bonus', (g) => `進入 ${g} 次獎勵時間`, record('bonus'), [
    [1, '飛上天了', { tickets: 2 }], [20, '天空常客', { tickets: 8 }], [100, '雲上人家', { tickets: 25 }]]),
  ...family('run', 'falls', (g) => `掉進斷層 ${g} 次`, record('falls'), [
    [10, '小心腳下', { coins: 300 }], [50, '地心探險家', { coins: 800 }]]),
  ...family('collect', 'draws', (g) => `累計扭蛋 ${g} 次`, record('draws'), [
    [11, '轉轉樂', { tickets: 5 }], [110, '扭蛋迷', { tickets: 20 }], [550, '扭蛋達人', { tickets: 60 }]]),
  ...family('collect', 'penguins', (g) => `收集 ${g} 隻企鵝`, (save) => count(save.penguins), [
    [5, '新朋友', { tickets: 5 }], [30, '企鵝大家庭', { tickets: 15 }], [80, '企鵝樂園', { tickets: 40 }], [PENGUIN_IDS.length, '全員到齊', { coins: 10000 }]]),
  ...family('collect', 'pets', (g) => `收集 ${g} 隻搭檔`, (save) => count(save.pets), [
    [5, '有伴真好', { tickets: 5 }], [30, '熱熱鬧鬧', { tickets: 15 }], [80, '搭檔總動員', { tickets: 40 }], [PENGUIN_IDS.length, '一個都不少', { coins: 10000 }]]),
  ...family('collect', 'ssr', (g) => `擁有 ${g} 個 SSR 夥伴`, ssr, [
    [1, '閃閃發光', { tickets: 10 }], [10, '星光大道', { tickets: 40 }]]),
  ...family('grow', 'upgrades', (g) => `升級 ${g} 次`, record('upgrades'), [
    [5, '越來越強', { crumbs: 30 }], [50, '認真培養', { crumbs: 120 }]]),
  ...family('grow', 'maxed', (g) => `把 ${g} 個夥伴或寶物升到滿級`, maxed, [
    [1, '登峰造極', { crumbs: 150 }], [10, '冠軍隊伍', { crumbs: 500 }]]),
  ...family('collect', 'treasures', (g) => `擁有 ${g} 件寶物`, (save) => count(save.treasures), [
    [3, '尋寶新手', { coins: 500 }], [TREASURE_IDS.length, '寶物館長', { coins: 5000 }]]),
  // 每張地圖各自的銅、銀、金牌
  ...MAPS.flatMap((map) => MEDALS.map((medal, i): Achievement => ({
    id: `medal-${map.id}-${i + 1}`, group: 'map', name: `${map.name}・${medal.name}`, note: `在「${map.name}」拿到 ${n(medal.score)} 分`,
    goal: medal.score, reward: MEDAL_REWARD[i], now: (save) => save.best[map.id] ?? 0,
  }))),
];

export const isAchievement = (id: unknown): id is string => ACHIEVEMENTS.some((a) => a.id === id);
export const isDone = (save: SaveData, a: Achievement): boolean => save.claimed.includes(a.id) || a.now(save) >= a.goal;
/** 已達成、還沒領獎的 */
export const claimable = (save: SaveData): Achievement[] => ACHIEVEMENTS.filter((a) => !save.claimed.includes(a.id) && a.now(save) >= a.goal);

/** 領獎；還沒達成或領過就回傳 false 且不更動 */
export function claim(save: SaveData, a: Achievement): boolean {
  if (save.claimed.includes(a.id) || a.now(save) < a.goal) return false;
  save.claimed.push(a.id);
  save.coins += a.reward.coins ?? 0;
  save.crumbs += a.reward.crumbs ?? 0;
  save.tickets += a.reward.tickets ?? 0;
  return true;
}

export const rewardText = ({ coins, crumbs, tickets }: Reward): string =>
  [coins && `${n(coins)} 金幣`, crumbs && `${n(crumbs)} 糖屑`, tickets && `${n(tickets)} 票券`].filter(Boolean).join('＋');

/** 記下一場裡做過的事。每次 advance 後呼叫 watch，結束時 save 進存檔 */
export class RunLog {
  private readonly sum: Partial<Record<RecordId, number>> = {};
  private firstHit: number | null = null;

  watch(sim: Sim): void {
    for (const e of sim.events) {
      if (e.type === 'jump') this.add('jumps');
      else if (e.type === 'slide') this.add('slides');
      else if (e.type === 'break') this.add('breaks');
      else if (e.type === 'bonus') this.add('bonus');
      else if (e.type === 'fall') this.add('falls');
      else if (e.type === 'trialClear') this.add('trials');
      else if (e.type === 'pickup' && isSnack(e.kind)) this.add('snacks');
      if (e.type === 'hit' || e.type === 'fall') this.firstHit ??= sim.meters;
    }
  }

  private add(id: RecordId): void {
    this.sum[id] = (this.sum[id] ?? 0) + 1;
  }

  save(save: SaveData, sim: Sim): void {
    const r = save.records;
    const total = { ...this.sum, runs: 1, meters: sim.meters, coins: sim.earned };
    for (const [id, v] of Object.entries(total) as [RecordId, number][]) r[id] = (r[id] ?? 0) + v;
    r.far = Math.max(r.far ?? 0, sim.meters);
    r.flawless = Math.max(r.flawless ?? 0, this.firstHit ?? sim.meters);
  }
}

export type AchievementState = 'ready' | 'doing' | 'done';
export const STATE_NAME: Record<AchievementState, string> = { ready: '可領取', doing: '進行中', done: '已領取' };
export const stateOf = (save: SaveData, a: Achievement): AchievementState => (save.claimed.includes(a.id) ? 'done' : isDone(save, a) ? 'ready' : 'doing');

/** 成就清單：依狀態和分類篩選，可領的在最前面、領過的在最後 */
export function listAchievements(save: SaveData, filter: { state?: AchievementState | null; group?: Group | null } = {}): Achievement[] {
  const order: AchievementState[] = ['ready', 'doing', 'done'];
  return ACHIEVEMENTS.filter((a) => (!filter.group || a.group === filter.group) && (!filter.state || stateOf(save, a) === filter.state))
    .map((a) => ({ a, rank: order.indexOf(stateOf(save, a)) }))
    .sort((x, y) => x.rank - y.rank)
    .map(({ a }) => a);
}
