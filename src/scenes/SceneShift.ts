import type * as Phaser from 'phaser';
import { zoneAt, type MapDef } from '../core/maps';
import type { Sim } from '../core/sim';
import { backdropBakes, holdScene, releaseScenes, STRIPS, type MapView } from './MapView';
import type { WorldView } from './WorldView';

/** 每隔幾個畫面畫一小份，才不會頓 */
const EVERY = 5;

/** 跑到下一關時換場景：提早一張一張畫好貼圖，用過的再刪掉 */
export class SceneShift {
  private jobs: (() => void)[] = [];
  private ready = 0;
  private shown = 0;
  private frame = 0;

  constructor(private readonly scene: Phaser.Scene, private readonly map: MapView, private readonly world: WorldView, private readonly def: MapDef) {}

  update(sim: Sim): void {
    const next = sim.zones.find((z) => z.n > this.shown);
    if (next && next.from < sim.viewX + 2000) {
      this.finish();
      this.map.enter(next.scene, next.from);
      this.shown = next.n;
    }
    if (this.jobs.length) {
      if (++this.frame % EVERY === 0) this.jobs.shift()!();
      return;
    }
    // 上一個場景完全離開畫面後，才準備再下一個，同時最多留兩個場景
    const keep = [...new Set([...this.map.scenes, ...sim.zones.map((z) => z.scene)])];
    if (this.ready > this.shown || keep.length > 1) return;
    const { scene: id } = zoneAt(this.def, this.shown + 1);
    releaseScenes(this.scene, [...keep, id]);
    holdScene(id);
    this.ready = this.shown + 1;
    this.jobs = [...backdropBakes(this.scene, id, STRIPS), ...this.world.bakes(id)];
  }

  private finish(): void {
    this.jobs.forEach((job) => job());
    this.jobs = [];
  }
}
