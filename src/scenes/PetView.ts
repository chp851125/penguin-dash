import * as Phaser from 'phaser';
import { ART_SCALE, bake, placeArt } from '../art/bake';
import { PET_ART, PET_RUN } from '../art/pets';
import type { PetId } from '../core/pets';

export const petKey = (id: PetId): string => `pet-${id}`;

/** 跟在企鵝後面的寵物：慢半拍跟上高度，發動能力時跳一下 */
export class PetView {
  private readonly image: Phaser.GameObjects.Image;
  private readonly frames: string[];
  private clock = 0;
  private hop = 0;

  constructor(scene: Phaser.Scene, id: PetId, private readonly x: number, y: number, depth: number) {
    bake(scene, petKey(id), PET_ART[id]);
    this.frames = (PET_RUN[id] ?? []).map((def, i) => {
      const key = `${petKey(id)}-run${i}`;
      bake(scene, key, def);
      return key;
    });
    this.image = placeArt(scene, petKey(id), PET_ART[id], x, y).setDepth(depth);
  }

  cheer(): void {
    this.hop = 0.4;
  }

  /** y：企鵝腳底的位置；size：企鵝目前大小 */
  follow(y: number, size: number, dt: number): void {
    this.clock += dt;
    this.hop = Math.max(0, this.hop - dt);
    if (this.frames.length) this.image.setTexture(this.frames[Math.floor(this.clock * 15) % this.frames.length]);
    this.image.y += (y - 14 - this.image.y) * Math.min(1, dt * 9);
    const lift = Math.sin((this.hop / 0.4) * Math.PI) * 30;
    const bounce = Math.abs(Math.sin(this.clock * 8));
    this.image.setOrigin(PET_ART.bunny.ox / PET_ART.bunny.w, (PET_ART.bunny.oy + bounce * 7 + lift) / PET_ART.bunny.h);
    this.image.setScale((0.84 * (1 + (1 - bounce) * 0.05)) / ART_SCALE, (0.84 * (1 - (1 - bounce) * 0.06)) / ART_SCALE);
    this.image.x = this.x - (size - 1) * 55;
  }
}
