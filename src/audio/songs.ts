import type { MapId } from '../core/maps';

/** 曲譜：純資料，不依賴瀏覽器 */
export type SongId = MapId | 'title' | 'bonus';

const MODES = {
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  lydian: [0, 2, 4, 6, 7, 9, 11],
} as const;

export interface Song {
  bpm: number;
  /** 主音的 MIDI 音高 */
  root: number;
  mode: keyof typeof MODES;
  /** 八小節的和弦級數，0 為主和弦 */
  chords: readonly number[];
  /** 旋律動機，每小節八格：數字是從和弦根音往上幾階、- 延續、. 休止 */
  motifs: Record<string, string>;
  /** 八小節依序使用的動機 */
  form: string;
  lead: OscillatorType;
  /** 鼓：k 大鼓、s 小鼓、h 腳踏鈸、. 空拍 */
  drums: string;
  /** 低音在哪幾格出聲 */
  bass: string;
}

export const SONGS: Record<SongId, Song> = {
  title: {
    bpm: 104, root: 60, mode: 'major', chords: [0, 5, 3, 4, 0, 5, 3, 4], form: 'ABACABAD', lead: 'triangle', drums: 'k.h.s.h.', bass: 'x...x...',
    motifs: { A: '4 - 2 4 7 - 4 -', B: '2 - 4 2 0 - . .', C: '4 5 4 2 4 - . .', D: '2 4 2 1 0 - - .' },
  },
  bonus: {
    bpm: 168, root: 67, mode: 'major', chords: [0, 3, 4, 0, 5, 3, 4, 4], form: 'ABABCBAD', lead: 'square', drums: 'khshkhsh', bass: 'x.x.x.x.',
    motifs: { A: '0 2 4 7 4 2 4 -', B: '7 4 7 4 2 4 2 0', C: '4 . 4 . 7 - 4 2', D: '0 2 4 5 7 - 7 .' },
  },
  cupcake: {
    bpm: 132, root: 60, mode: 'major', chords: [0, 3, 0, 4, 5, 3, 4, 0], form: 'ABACABAD', lead: 'square', drums: 'k.h.s.h.', bass: 'x..xx.x.',
    motifs: { A: '0 . 2 4 - 2 4 .', B: '4 . 2 0 2 - . .', C: '2 2 4 2 1 - 2 .', D: '4 2 1 2 0 - - .' },
  },
  matcha: {
    bpm: 120, root: 65, mode: 'major', chords: [0, 1, 4, 0, 3, 2, 1, 4], form: 'ABABCBAD', lead: 'triangle', drums: 'k..hs..h', bass: 'x..x..x.',
    motifs: { A: '4 - - 2 0 - 2 -', B: '2 - - 4 2 - . .', C: '7 - 4 - 2 - 4 -', D: '4 2 0 - 2 - - .' },
  },
  beach: {
    bpm: 126, root: 62, mode: 'major', chords: [0, 0, 3, 3, 4, 3, 0, 4], form: 'ABCBABCD', lead: 'triangle', drums: 'k.hks.hk', bass: 'x..x.x..',
    motifs: { A: '. 4 . 4 2 - 4 -', B: '7 - 4 . 2 . 0 .', C: '. 2 . 4 7 - 5 4', D: '4 . 2 . 0 - - .' },
  },
  maple: {
    bpm: 128, root: 57, mode: 'dorian', chords: [0, 3, 0, 6, 0, 3, 6, 0], form: 'AABCAABD', lead: 'square', drums: 'k.hhs.h.', bass: 'x.x.x.xx',
    motifs: { A: '0 0 4 - 2 3 4 .', B: '7 - 6 4 2 - 4 .', C: '4 3 2 0 1 - . .', D: '4 2 1 2 0 - - .' },
  },
  snow: {
    bpm: 112, root: 64, mode: 'lydian', chords: [0, 1, 0, 4, 5, 1, 4, 0], form: 'ABACBDAC', lead: 'sine', drums: '..h.s.h.', bass: 'x...x...',
    motifs: { A: '7 - 4 - 2 - 4 -', B: '4 - 2 - 4 - 7 -', C: '2 - - - . . 4 -', D: '4 5 7 - 4 - 2 -' },
  },
  night: {
    bpm: 124, root: 57, mode: 'minor', chords: [0, 5, 3, 4, 0, 5, 6, 0], form: 'ABACABDA', lead: 'square', drums: 'k.h.s.hh', bass: 'x.xx.x.x',
    motifs: { A: '0 . 4 . 2 3 2 .', B: '4 - 2 . 0 - 2 .', C: '4 2 4 7 4 - . .', D: '2 . 2 4 6 - 4 .' },
  },
  jelly: {
    bpm: 108, root: 58, mode: 'major', chords: [0, 2, 3, 0, 5, 2, 3, 4], form: 'ABCBABCD', lead: 'sine', drums: 'k...s..h', bass: 'x....x..',
    motifs: { A: '0 2 4 - 7 - 4 -', B: '4 - 2 - 0 - - -', C: '2 4 7 - 6 - 4 -', D: '2 - 1 - 2 - - .' },
  },
  volcano: {
    bpm: 150, root: 52, mode: 'minor', chords: [0, 0, 5, 6, 0, 0, 3, 4], form: 'AABCAABD', lead: 'sawtooth', drums: 'k.hks.hh', bass: 'xxx.xxx.',
    motifs: { A: '0 0 . 4 0 . 2 .', B: '7 - 6 4 2 . 4 .', C: '4 4 . 2 4 - 7 .', D: '2 4 2 1 2 - - .' },
  },
  cloudcity: {
    bpm: 118, root: 67, mode: 'major', chords: [3, 4, 2, 5, 3, 4, 0, 0], form: 'ABABCBAD', lead: 'triangle', drums: 'k.h.s.h.', bass: 'x..x....',
    motifs: { A: '4 - 2 4 - 2 4 -', B: '7 - 4 2 - 4 2 -', C: '4 5 7 - 9 - 7 -', D: '2 - 4 - 0 - - .' },
  },
  galaxy: {
    bpm: 140, root: 62, mode: 'dorian', chords: [0, 6, 3, 0, 5, 6, 3, 4], form: 'ABACDBAC', lead: 'square', drums: 'khhks.hh', bass: 'x.xxx.x.',
    motifs: { A: '0 4 7 4 0 4 7 -', B: '7 - 4 . 6 - 4 .', C: '4 2 4 - 2 0 2 -', D: '7 9 7 4 2 - 4 -' },
  },
  meadow: {
    bpm: 138, root: 65, mode: 'major', chords: [0, 4, 5, 3, 0, 4, 3, 4], form: 'ABACABCD', lead: 'square', drums: 'k.hks.h.', bass: 'x.x.x.x.',
    motifs: { A: '4 2 0 2 4 4 . .', B: '1 2 4 - 2 1 0 .', C: '7 4 2 4 5 - 4 .', D: '4 5 4 2 0 - - .' },
  },
  desert: {
    bpm: 122, root: 62, mode: 'minor', chords: [0, 0, 6, 5, 0, 3, 5, 4], form: 'ABACBADC', lead: 'square', drums: 'k.hhs.hk', bass: 'x..xx..x',
    motifs: { A: '0 1 2 1 0 - 4 -', B: '4 - 5 4 2 1 2 -', C: '7 - 4 5 4 2 0 .', D: '2 1 0 . 4 - - .' },
  },
  onsen: {
    bpm: 110, root: 60, mode: 'dorian', chords: [0, 3, 0, 4, 3, 0, 4, 0], form: 'ABCABCAD', lead: 'triangle', drums: 'k...s.h.', bass: 'x...x.x.',
    motifs: { A: '4 - 7 - 4 2 0 -', B: '2 - 0 - 2 4 - -', C: '7 - 8 7 4 - 2 .', D: '4 2 0 - 0 - - .' },
  },
  mushroom: {
    bpm: 116, root: 63, mode: 'lydian', chords: [0, 1, 4, 0, 2, 5, 1, 4], form: 'ABADCBAD', lead: 'sine', drums: 'k.h..sh.', bass: 'x..x..x.',
    motifs: { A: '0 . 4 . 3 . 4 -', B: '7 6 4 - 3 - 2 .', C: '4 . 7 . 9 - 7 -', D: '2 3 4 - 0 - . .' },
  },
  toybox: {
    bpm: 144, root: 67, mode: 'major', chords: [0, 0, 4, 4, 3, 3, 4, 0], form: 'ABACDCBA', lead: 'square', drums: 'k.s.k.sh', bass: 'x.x.xx..',
    motifs: { A: '0 0 4 . 0 0 4 .', B: '4 3 2 1 0 . 2 .', C: '2 4 2 4 7 - 4 .', D: '7 . 4 . 2 . 0 .' },
  },
  castle: {
    bpm: 136, root: 57, mode: 'minor', chords: [0, 5, 6, 0, 3, 5, 4, 0], form: 'ABACDBAD', lead: 'sawtooth', drums: 'k.hks.hk', bass: 'x.xxx.x.',
    motifs: { A: '0 - 4 - 7 - 6 4', B: '5 4 2 - 4 - . .', C: '7 - 8 7 6 4 2 -', D: '4 - 2 1 0 - - .' },
  },
  bakery: {
    bpm: 126, root: 65, mode: 'major', chords: [0, 5, 3, 0, 1, 4, 3, 4], form: 'ABACBCAD', lead: 'triangle', drums: 'k.hsk.h.', bass: 'x.x...x.',
    motifs: { A: '2 4 2 0 2 - 4 .', B: '4 . 5 4 2 - . .', C: '7 - 5 4 2 4 - .', D: '2 0 1 2 0 - - .' },
  },
  harbor: {
    bpm: 134, root: 62, mode: 'dorian', chords: [0, 0, 6, 0, 3, 0, 6, 4], form: 'AABCAABD', lead: 'square', drums: 'k.hks.kh', bass: 'x..x.xx.',
    motifs: { A: '0 2 4 4 - 5 4 .', B: '7 - 6 5 4 - 2 .', C: '4 4 5 4 2 0 - .', D: '2 3 2 1 0 - - .' },
  },
  jungle: {
    bpm: 128, root: 60, mode: 'dorian', chords: [0, 3, 0, 3, 5, 3, 6, 0], form: 'ABABCADB', lead: 'triangle', drums: 'khkhshkh', bass: 'x.xx..x.',
    motifs: { A: '0 . 2 . 4 2 . 4', B: '7 4 . 4 2 . 0 .', C: '4 5 . 5 4 . 2 .', D: '7 - 9 7 4 - . .' },
  },
  crystal: {
    bpm: 106, root: 59, mode: 'lydian', chords: [0, 4, 1, 0, 5, 1, 2, 4], form: 'ABCABDCA', lead: 'sine', drums: 'k..h..s.', bass: 'x.....x.',
    motifs: { A: '7 - 4 6 - 4 2 -', B: '9 - 7 - 4 - 6 -', C: '2 4 6 - 7 - - .', D: '4 - 3 2 0 - - .' },
  },
  circus: {
    bpm: 148, root: 60, mode: 'major', chords: [0, 4, 0, 4, 3, 0, 4, 0], form: 'ABABCCAD', lead: 'square', drums: 'k.s.k.s.', bass: 'x...x.x.',
    motifs: { A: '4 3 4 3 4 2 0 .', B: '1 2 3 4 1 - . .', C: '5 4 5 7 5 - 4 .', D: '4 2 1 1 0 . 0 .' },
  },
  rainy: {
    bpm: 102, root: 63, mode: 'major', chords: [5, 3, 0, 4, 5, 3, 1, 4], form: 'ABACDBAC', lead: 'sine', drums: 'k.h.s..h', bass: 'x..x....',
    motifs: { A: '4 . 2 . 4 . 7 -', B: '4 - 2 1 2 - - .', C: '0 2 4 - 5 - 4 -', D: '7 . 5 . 4 . 2 .' },
  },
  orchard: {
    bpm: 136, root: 67, mode: 'major', chords: [0, 3, 4, 0, 0, 3, 4, 4], form: 'AABACBAD', lead: 'triangle', drums: 'k.hsk.hs', bass: 'x.x.x.x.',
    motifs: { A: '0 2 4 2 0 2 4 .', B: '5 - 4 2 1 - 2 .', C: '4 4 7 4 5 4 2 .', D: '4 2 0 1 0 - - .' },
  },
  clock: {
    bpm: 120, root: 61, mode: 'minor', chords: [0, 3, 0, 4, 5, 3, 4, 0], form: 'ABABCDAB', lead: 'square', drums: 'h.s.h.s.', bass: 'x.x.x.x.',
    motifs: { A: '0 . 4 . 0 . 4 .', B: '2 . 4 . 7 . 4 .', C: '7 6 4 2 4 - 2 .', D: '4 2 1 0 1 - 0 .' },
  },
  pumpkin: {
    bpm: 118, root: 58, mode: 'minor', chords: [0, 5, 0, 4, 3, 5, 4, 0], form: 'ABCAABDC', lead: 'square', drums: 'k..hs.kh', bass: 'x..x.x..',
    motifs: { A: '0 2 0 . 4 3 2 .', B: '4 . 5 . 4 2 - .', C: '7 - 6 - 4 . 2 .', D: '2 1 0 - 4 - - .' },
  },
  lab: {
    bpm: 130, root: 64, mode: 'lydian', chords: [0, 1, 0, 1, 4, 5, 1, 0], form: 'ABACABDC', lead: 'sine', drums: 'k.hhs.h.', bass: 'xx..x.x.',
    motifs: { A: '0 4 0 6 0 4 . .', B: '2 . 4 . 6 7 - .', C: '7 6 4 . 2 . 4 .', D: '4 - 6 4 2 - 0 .' },
  },
  music: {
    bpm: 146, root: 65, mode: 'major', chords: [0, 5, 1, 4, 0, 5, 3, 4], form: 'ABCDABCA', lead: 'square', drums: 'k.shk.sh', bass: 'x.xxx.x.',
    motifs: { A: '0 2 4 5 7 - 4 -', B: '9 7 5 4 5 - 2 .', C: '4 . 5 . 4 2 0 .', D: '7 5 4 2 4 - - .' },
  },
  rail: {
    bpm: 142, root: 62, mode: 'major', chords: [0, 0, 3, 3, 0, 4, 3, 0], form: 'ABACABDA', lead: 'triangle', drums: 'khshkhsh', bass: 'xx.xxx.x',
    motifs: { A: '4 - 4 2 4 - 7 .', B: '5 4 2 4 2 - 0 .', C: '7 - 7 5 4 2 4 .', D: '2 4 5 4 2 - . .' },
  },
  storm: {
    bpm: 152, root: 55, mode: 'minor', chords: [0, 6, 5, 6, 0, 6, 3, 4], form: 'ABACDBAC', lead: 'sawtooth', drums: 'khkhs.kh', bass: 'xxx.xx.x',
    motifs: { A: '0 0 2 4 - 2 4 .', B: '7 6 7 - 4 - 2 .', C: '4 5 4 2 0 - 4 .', D: '7 - 9 7 6 4 - .' },
  },
  wish: {
    bpm: 144, root: 60, mode: 'major', chords: [3, 4, 2, 5, 1, 4, 0, 0], form: 'ABCDABCA', lead: 'square', drums: 'k.hks.hh', bass: 'x.xxx.xx',
    motifs: { A: '4 5 7 - 4 5 7 -', B: '9 - 7 5 4 - 2 .', C: '0 2 4 7 5 - 4 -', D: '7 - 5 4 2 4 5 .' },
  },
};

export const SONG_IDS = Object.keys(SONGS) as SongId[];
export const STEPS = 64;
/** 一格（八分音符）的秒數 */
export const stepTime = (song: Song): number => 30 / song.bpm;
export const freq = (midi: number): number => 440 * 2 ** ((midi - 69) / 12);

/** 音階第 degree 階的 MIDI 音高，可以超過一個八度 */
export function pitch(song: Song, degree: number): number {
  const scale = MODES[song.mode];
  return song.root + scale[((degree % 7) + 7) % 7] + 12 * Math.floor(degree / 7);
}

export interface Note { part: 'lead' | 'chord' | 'bass' | 'kick' | 'snare' | 'hat'; midi: number; steps: number }

/** 展開整首曲子：第 i 格要發聲的音 */
export function score(song: Song): Note[][] {
  return Array.from({ length: STEPS }, (_, step) => {
    const bar = step >> 3;
    const i = step & 7;
    const chord = song.chords[bar];
    const notes: Note[] = [];
    const motif = song.motifs[song.form[bar]].split(' ');
    if (/\d/.test(motif[i])) {
      let steps = 1;
      while (motif[i + steps] === '-') steps += 1;
      notes.push({ part: 'lead', midi: pitch(song, chord + Number(motif[i])) + 12, steps });
    }
    if (i === 0) for (const third of [0, 2, 4]) notes.push({ part: 'chord', midi: pitch(song, chord + third), steps: 8 });
    if (song.bass[i] === 'x') notes.push({ part: 'bass', midi: pitch(song, chord) - (song.root < 58 ? 12 : 24) + (i === 6 ? 7 : 0), steps: 1 });
    const drum = ({ k: 'kick', s: 'snare', h: 'hat' } as const)[song.drums[i] as 'k'];
    if (drum) notes.push({ part: drum, midi: 0, steps: 1 });
    return notes;
  });
}
