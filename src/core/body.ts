/** 企鵝的物理：高度 h 以地面為 0、向上為正；時間單位秒、距離單位 px */
export const BASE_SPEED = 340;
/** 速度倍率只由距離決定：越跑越快，同一張地圖的同一處每次都一樣 */
export const MIN_PACE = 1.15;
export const MAX_PACE = 1.75;
/** 金幣倍率和速度都在這裡（px）到頂，之後固定 */
export const CAP_X = 30000;
/** 困難的地圖速度上限比較高，到這裡（px）才停 */
export const TOP_X = 60000;
/** start：這張地圖的起跑速度；top：最高速度。一般地圖在 CAP_X 到頂，困難的地圖（top 比 MAX_PACE 高）一路加到 TOP_X */
export const paceAt = (x: number, start = MIN_PACE, top = MAX_PACE): number =>
  start + (top - start) * Math.min(1, Math.max(0, x) / (top > MAX_PACE ? TOP_X : CAP_X));
/** 速度到頂之後的難度 0～1：再跑 3,000 公尺升到最高，只讓障礙變多、變密、變化更多 */
export const lateAt = (x: number): number => Math.min(1, Math.max(0, x - CAP_X) / 30000);
const SQUEEZE = 0.03;
/** 關卡拉長的幅度比速度小，所以越後面障礙越密；超過一般上限的部分照比例拉長，反應時間才不會短到跳不過去。late 再繼續縮短間距 */
export const stretchAt = (pace: number, late = 0): number => (1 + (Math.min(pace, MAX_PACE) - 1) * 0.62) * Math.max(1, pace / MAX_PACE) * (1 - SQUEEZE * late);
export const GRAVITY = 2600;
export const JUMP_V = [900, 820, 820] as const;
export const JUMP_BUFFER = 0.12;
export const COYOTE = 0.08;
export const PIT_DEPTH = 110;
/** 飛行時可到達的高度範圍 */
export const FLY_RANGE = { min: 20, max: 300 } as const;

export const STAND_BOX = { half: 20, height: 88 };
export const SLIDE_BOX = { half: 24, height: 52 };

export interface Input {
  /** 這一步剛按下跳 */
  jump: boolean;
  /** 目前按住滑行 */
  slide: boolean;
}

/** rise：走近才從下面升起或從上面落下，站上去之前一定會停好 */
export interface Platform { x: number; h: number; w: number; rise?: 'up' | 'down' }
export interface Pit { x: number; w: number }
export interface Terrain { platforms: readonly Platform[]; pits: readonly Pit[]; ignorePits?: boolean }

export interface Body {
  h: number;
  v: number;
  /** 已用掉的跳躍次數 */
  jumps: number;
  grounded: boolean;
  sliding: boolean;
  coyote: number;
  buffer: number;
}

export const newBody = (): Body => ({ h: 0, v: 0, jumps: 0, grounded: true, sliding: false, coyote: 0, buffer: 0 });

export const overPit = (x: number, pits: readonly Pit[]): boolean => pits.some((p) => x > p.x && x < p.x + p.w);

/** 推進一步；回傳這一步是否起跳（0 沒有，1～3 第幾段） */
export function stepBody(b: Body, x: number, input: Input, dt: number, terrain: Terrain, maxJumps = 2): number {
  b.buffer = input.jump ? JUMP_BUFFER : Math.max(0, b.buffer - dt);
  b.coyote = b.grounded ? COYOTE : Math.max(0, b.coyote - dt);
  let jumped = 0;
  if (b.buffer > 0) {
    // 走出邊緣太久才按，視為已用掉第一段
    if (!b.grounded && b.coyote <= 0 && b.jumps === 0) b.jumps = 1;
    if (b.jumps < maxJumps && b.h > -30) {
      b.v = JUMP_V[b.jumps];
      b.jumps += 1;
      jumped = b.jumps;
      b.grounded = false;
      b.coyote = 0;
      b.buffer = 0;
    }
  }

  const before = b.h;
  if (!b.grounded) {
    b.v -= GRAVITY * dt;
    b.h += b.v * dt;
  }
  const pit = !terrain.ignorePits && overPit(x, terrain.pits);
  let floor = pit ? -Infinity : before >= -12 ? 0 : -Infinity;
  for (const p of terrain.platforms) {
    if (x > p.x - 12 && x < p.x + p.w + 12 && before >= p.h - 0.01) floor = Math.max(floor, p.h);
  }
  if (b.h <= floor && b.v <= 0) {
    b.h = floor;
    b.v = 0;
    b.jumps = 0;
    b.grounded = true;
  } else if (b.grounded && b.h > floor) {
    b.grounded = false;
  }
  // 跳躍優先於滑行；空中按著滑行不影響飛行，落地後還按著才滑
  b.sliding = b.grounded && input.slide;
  return jumped;
}

export interface Box { left: number; right: number; bottom: number; top: number }

export const bodyBox = (b: Body, x: number, size = 1): Box => {
  const s = b.sliding ? SLIDE_BOX : STAND_BOX;
  return { left: x - s.half * size, right: x + s.half * size, bottom: b.h, top: b.h + s.height * size };
};

/** 吃得到食物的範圍比身體大一圈，差一點點也算吃到 */
export const PICKUP = { x: 24, h: 24 } as const;

export const overlaps = (a: Box, b: Box): boolean => a.left < b.right && a.right > b.left && a.bottom < b.top && a.top > b.bottom;
