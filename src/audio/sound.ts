import { progress } from '../progress';
import { SFX, type SfxId } from './sfx';
import type { SongId } from './songs';
import { master, MUSIC_VOL, Player, playTone, SFX_VOL } from './synth';

const AHEAD = 0.25;

/** 全遊戲共用的聲音。瀏覽器規定要等玩家第一次操作後才能出聲 */
class Sound {
  private ctx: AudioContext | null = null;
  private out!: AudioNode;
  private sfx!: GainNode;
  private track: GainNode | null = null;
  private player: Player | null = null;
  private song: SongId | null = null;
  private ducked = false;
  private last = new Map<SfxId, number>();

  constructor() {
    const wake = (): void => this.unlock();
    for (const type of ['pointerdown', 'pointerup', 'touchend', 'keydown']) window.addEventListener(type, wake, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) void this.ctx?.suspend();
      else void this.ctx?.resume();
    });
    setInterval(() => this.tick(), 60);
  }

  /** 換背景音樂；同一首就繼續播 */
  music(id: SongId | null): void {
    this.duck(false);
    if (id === this.song) return;
    this.song = id;
    this.restart();
  }

  /** 暫停時把音樂調小聲 */
  duck(on: boolean): void {
    this.ducked = on;
    this.fade(this.volume, 0.08);
  }

  /** rate 可以微調音高 */
  play(id: SfxId, rate = 1): void {
    const { ctx } = this;
    if (!ctx || ctx.state !== 'running' || !progress.data.sound.sfx) return;
    // 同一種音效太密集時略過，避免一次吃很多道具時爆音
    if (ctx.currentTime - (this.last.get(id) ?? -1) < 0.035) return;
    this.last.set(id, ctx.currentTime);
    for (const tone of SFX[id]) playTone(ctx, this.sfx, tone, ctx.currentTime + 0.005, rate);
  }

  toggle(kind: 'music' | 'sfx'): boolean {
    progress.update((d) => { d.sound[kind] = !d.sound[kind]; });
    if (kind === 'music') this.restart();
    return progress.data.sound[kind];
  }

  /** 調整音量（0～1）；拉到 0 等於關閉，往上拉會自動打開 */
  setVolume(kind: 'music' | 'sfx', value: number): void {
    const was = progress.data.sound[kind];
    progress.update(({ sound: s }) => {
      s[kind] = value > 0;
      if (value > 0) s[kind === 'music' ? 'musicVol' : 'sfxVol'] = value;
    });
    if (kind === 'sfx') {
      if (this.ctx) this.sfx.gain.value = this.sfxVolume;
    } else if (was === value > 0) this.fade(this.volume, 0.03);
    else this.restart();
  }

  private get sfxVolume(): number {
    return SFX_VOL * progress.data.sound.sfxVol;
  }

  private get volume(): number {
    return MUSIC_VOL * progress.data.sound.musicVol * (this.ducked ? 0.35 : 1);
  }

  private unlock(): void {
    if (!this.ctx) {
      try {
        this.ctx = new AudioContext();
      } catch {
        return; // 沒有聲音裝置時照樣能玩
      }
      this.out = master(this.ctx);
      this.sfx = this.ctx.createGain();
      this.sfx.gain.value = this.sfxVolume;
      this.sfx.connect(this.out);
      this.restart();
    }
    if (this.ctx.state !== 'running' && !document.hidden) void this.ctx.resume();
  }

  private fade(to: number, time: number): void {
    if (this.ctx) this.track?.gain.setTargetAtTime(to, this.ctx.currentTime, time);
  }

  /** 淡出舊的曲子，依設定開始新的 */
  private restart(): void {
    const { ctx, track: old } = this;
    if (!ctx) return;
    this.fade(0, 0.08);
    if (old) setTimeout(() => old.disconnect(), 800);
    this.track = null;
    this.player = null;
    if (!this.song || !progress.data.sound.music) return;
    this.track = ctx.createGain();
    this.track.gain.value = this.volume;
    this.track.connect(this.out);
    this.player = new Player(ctx, this.track, this.song, ctx.currentTime + 0.12);
  }

  private tick(): void {
    if (this.ctx?.state === 'running') this.player?.fill(this.ctx.currentTime + AHEAD);
  }
}

export const sound = new Sound();
