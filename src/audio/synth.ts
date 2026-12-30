import type { Tone } from './sfx';
import { freq, score, SONGS, STEPS, stepTime, type Note, type Song, type SongId } from './songs';

/** 用 Web Audio 把曲譜和音效配方變成聲音；也能用 OfflineAudioContext 算出波形 */
const noises = new WeakMap<BaseAudioContext, AudioBuffer>();

function noise(ctx: BaseAudioContext): AudioBuffer {
  let buffer = noises.get(ctx);
  if (!buffer) {
    buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    noises.set(ctx, buffer);
  }
  return buffer;
}

/** 播一個音：快速起音、指數衰減，結尾歸零避免爆音 */
export function playTone(ctx: BaseAudioContext, out: AudioNode, t: Tone, start: number, rate = 1): void {
  const at = start + (t.at ?? 0);
  const end = at + t.time;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(t.vol, at + Math.min(0.012, t.time / 4));
  gain.gain.exponentialRampToValueAtTime(0.001, end);
  gain.gain.linearRampToValueAtTime(0, end + 0.01);
  gain.connect(out);
  const from = t.from * rate;
  const to = (t.to ?? t.from) * rate;
  let source: AudioScheduledSourceNode;
  if (t.wave === 'noise') {
    const buffer = ctx.createBufferSource();
    buffer.buffer = noise(ctx);
    buffer.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 0.8;
    filter.frequency.setValueAtTime(from, at);
    filter.frequency.exponentialRampToValueAtTime(to, end);
    buffer.connect(filter).connect(gain);
    source = buffer;
  } else {
    const osc = ctx.createOscillator();
    osc.type = t.wave;
    osc.frequency.setValueAtTime(from, at);
    osc.frequency.exponentialRampToValueAtTime(to, end);
    osc.connect(gain);
    source = osc;
  }
  source.start(at);
  source.stop(end + 0.02);
  source.onended = () => gain.disconnect();
}

/** 方波、鋸齒波聽起來比較大聲，壓低一些 */
const LEAD_VOL: Record<string, number> = { sine: 0.34, triangle: 0.34, square: 0.13, sawtooth: 0.13 };

function playNote(ctx: BaseAudioContext, out: AudioNode, song: Song, note: Note, at: number): void {
  const f = freq(note.midi);
  const time = note.steps * stepTime(song);
  const play = (wave: Tone['wave'], from: number, to: number, length: number, vol: number): void => playTone(ctx, out, { wave, from, to, time: length, vol }, at);
  switch (note.part) {
    case 'lead': play(song.lead, f, f, time * 0.95 + 0.06, LEAD_VOL[song.lead]); break;
    case 'chord': play('triangle', f, f, time, 0.09); break;
    case 'bass': play('triangle', f, f, time * 1.1, 0.4); break;
    case 'kick': play('sine', 150, 45, 0.13, 0.5); break;
    case 'snare': play('noise', 1900, 1200, 0.1, 0.24); break;
    case 'hat': play('noise', 8000, 7000, 0.035, 0.12); break;
  }
}

/** 循環播放一首曲子。每次 fill 會把 until 之前的音排進去 */
export class Player {
  private readonly song: Song;
  private readonly notes: Note[][];
  private step = 0;

  constructor(private readonly ctx: BaseAudioContext, private readonly out: AudioNode, readonly id: SongId, private next: number) {
    this.song = SONGS[id];
    this.notes = score(this.song);
  }

  fill(until: number): void {
    // 分頁睡著太久時從現在接著播，不要一次補一大串
    if (this.next < this.ctx.currentTime - 0.3) this.next = this.ctx.currentTime + 0.05;
    while (this.next < until) {
      for (const note of this.notes[this.step]) playNote(this.ctx, this.out, this.song, note, this.next);
      this.step = (this.step + 1) % STEPS;
      this.next += stepTime(this.song);
    }
  }
}

/** 音量 100% 時的大小；預設 70% */
export const MUSIC_VOL = 0.6;
export const SFX_VOL = 1;

/** 最後一關：壓縮器避免多個聲音疊在一起時破音 */
export function master(ctx: BaseAudioContext): AudioNode {
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14;
  comp.ratio.value = 8;
  comp.attack.value = 0.002;
  comp.release.value = 0.15;
  comp.connect(ctx.destination);
  return comp;
}
