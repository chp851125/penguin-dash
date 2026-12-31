/** 音效配方：純資料。頻率從 from 滑到 to，noise 為經過濾波的雜訊 */
export interface Tone { wave: OscillatorType | 'noise'; from: number; to?: number; at?: number; time: number; vol: number }

const tone = (wave: Tone['wave'], from: number, to: number, time: number, vol: number, at = 0): Tone => ({ wave, from, to, time, vol, at });
/** 依序彈出的一串音 */
const run = (wave: Tone['wave'], notes: number[], gap: number, time: number, vol: number): Tone[] =>
  notes.map((f, i) => tone(wave, f, f, time, vol, i * gap));

export const SFX = {
  click: [tone('sine', 620, 880, 0.07, 0.35)],
  jump: [tone('sine', 330, 700, 0.16, 0.42)],
  jump2: [tone('sine', 480, 1050, 0.18, 0.4), tone('triangle', 960, 1500, 0.12, 0.12, 0.03)],
  slide: [tone('noise', 2200, 700, 0.22, 0.3)],
  jelly: [tone('sine', 880, 1100, 0.07, 0.24)],
  coin: run('square', [988, 1319], 0.05, 0.09, 0.13),
  bigItem: run('triangle', [784, 988, 1319], 0.05, 0.13, 0.32),
  soda: run('sine', [523, 659, 784, 1047], 0.06, 0.16, 0.34),
  star: run('triangle', [1047, 1319, 1568], 0.06, 0.2, 0.28),
  power: run('square', [392, 523, 659, 784], 0.05, 0.14, 0.17),
  break: [tone('noise', 1400, 200, 0.24, 0.5), tone('square', 190, 60, 0.18, 0.2)],
  block: [tone('sine', 900, 300, 0.22, 0.4), tone('noise', 3000, 1500, 0.1, 0.18)],
  hit: [tone('sawtooth', 300, 90, 0.26, 0.3), tone('noise', 700, 200, 0.14, 0.35)],
  fall: [tone('sine', 700, 140, 0.42, 0.42)],
  bonus: run('square', [523, 659, 784, 1047, 1319], 0.07, 0.2, 0.17),
  relay: run('triangle', [440, 587, 740, 880], 0.08, 0.2, 0.36),
  over: run('triangle', [523, 440, 349, 262], 0.17, 0.3, 0.38),
  record: run('square', [523, 523, 659, 784, 1047], 0.11, 0.24, 0.17),
  crank: run('noise', [900, 1300, 900, 1300, 900, 1300], 0.12, 0.08, 0.32),
  capsule: [tone('sine', 420, 900, 0.12, 0.34)],
  rare: run('triangle', [784, 988, 1175, 1568, 1976], 0.07, 0.26, 0.28),
  /** SSR 專屬：先蓄力，爆開的瞬間接上號角。分成兩段，才能各自對準畫面 */
  ssrCharge: [tone('sine', 180, 1250, 0.9, 0.3), tone('triangle', 90, 620, 0.9, 0.3), tone('noise', 500, 6000, 0.9, 0.2), ...run('sine', [523, 587, 659, 784, 880, 1047, 1175, 1319], 0.11, 0.12, 0.16)],
  ssr: [
    tone('noise', 5000, 300, 0.6, 0.4), tone('sine', 160, 45, 0.5, 0.5),
    ...run('square', [523, 659, 784], 0.1, 0.16, 0.14), ...[1047, 1319, 1568].map((f) => tone('square', f, f, 0.95, 0.09, 0.32)), tone('triangle', 262, 262, 0.95, 0.34, 0.32),
    ...[2093, 2637, 3136, 2637, 3136, 4186].map((f, i) => tone('sine', f, f, 0.24, 0.13, 0.5 + i * 0.12)),
  ],
  upgrade: run('triangle', [523, 784, 1047, 1568], 0.07, 0.2, 0.32),
  error: run('square', [220, 185], 0.1, 0.12, 0.16),
} satisfies Record<string, Tone[]>;

export type SfxId = keyof typeof SFX;
