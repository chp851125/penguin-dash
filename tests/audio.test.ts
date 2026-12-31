import { describe, expect, it } from 'vitest';
import { SFX } from '../src/audio/sfx';
import { score, SONG_IDS, SONGS, STEPS } from '../src/audio/songs';
import { MAPS } from '../src/core/maps';
import { newSave, parseSave, SaveStore } from '../src/core/save';

describe('音樂與音效', () => {
  it('每張地圖、主選單、獎勵時間各有一首，旋律都不同', () => {
    expect([...SONG_IDS].sort()).toEqual([...MAPS.map((m) => m.id), 'title', 'bonus'].sort());
    const tunes = SONG_IDS.map((id) => score(SONGS[id]).flat().filter((n) => n.part === 'lead').map((n) => n.midi).join());
    expect(new Set(tunes).size).toBe(SONG_IDS.length);
  });

  it.each(SONG_IDS)('%s 的曲譜格式正確、音高在好聽的範圍', (id) => {
    const song = SONGS[id];
    expect(song.chords).toHaveLength(8);
    expect(song.form).toHaveLength(8);
    expect(song.drums).toHaveLength(8);
    expect(song.bass).toHaveLength(8);
    for (const m of Object.values(song.motifs)) expect(m.split(' ')).toHaveLength(8);
    const bars = score(song);
    expect(bars).toHaveLength(STEPS);
    for (const n of bars.flat()) {
      if (n.part === 'lead') expect(n.midi >= 62 && n.midi <= 104, `${id} ${n.midi}`).toBe(true);
      if (n.part === 'bass') expect(n.midi >= 28 && n.midi <= 67, `${id} ${n.midi}`).toBe(true);
    }
  });

  it('音效的數值合法（頻率不可為 0，長度夠短）', () => {
    for (const [id, tones] of Object.entries(SFX)) for (const t of tones) {
      expect(t.from > 0 && (t.to ?? 1) > 0 && t.vol > 0 && t.vol <= 0.5, id).toBe(true);
      expect((t.at ?? 0) + t.time, id).toBeLessThan(id === 'ssr' ? 1.5 : 1.2);
    }
  });

  it('聲音開關會記住，刪除紀錄和匯入都不影響', () => {
    const { sound: _s, ...old } = newSave();
    expect(parseSave(old).sound).toEqual({ music: true, sfx: true, musicVol: 0.7, sfxVol: 0.7 });
    const store = new SaveStore(null);
    store.update((d) => { Object.assign(d.sound, { music: false, sfxVol: 0.3 }); });
    expect(parseSave(JSON.parse(store.export())).sound).toEqual({ music: false, sfx: true, musicVol: 0.7, sfxVol: 0.3 });
    expect(parseSave({ ...newSave(), sound: { musicVol: 9, sfxVol: 'x' } }).sound).toEqual(newSave().sound);
    store.import(JSON.stringify(newSave()));
    expect(store.data.sound.music).toBe(false);
    store.reset();
    expect(store.data.sound.music).toBe(false);
  });
});
