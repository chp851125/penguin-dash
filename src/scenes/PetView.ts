import * as Phaser from 'phaser';
import { ART_SCALE, bake, placeArt } from '../art/bake';
import { PET_BOX, PET_RUN } from '../art/pets';
import type { PetId } from '../core/pets';

export const petKey = (id: PetId): string => `pet-${id}`;

/** 比企鵝小一圈，才不會搶走注意力 */
const PET_SCALE = 0.62;

/** 跟在企鵝後面的寵物：慢半拍跟上高度，發動能力時跳一下 */
export class PetView {
  private readonly image: Phaser.GameObjects.Image;
  private readonly frames: string[];
  private clock = 0;
  private hop = 0;

  constructor(scene: Phaser.Scene, id: PetId, private readonly x: number, y: number, depth: number) {
    this.frames = PET_RUN[id].map((def, i) => {
      const key = i ? `${petKey(id)}-run${i}` : petKey(id);
      bake(scene, key, def);
      return key;
    });
    this.image = placeArt(scene, petKey(id), PET_BOX, x, y).setDepth(depth);
  }

  cheer(): void {
    this.hop = 0.4;
  }

  /** 企鵝倒下後停在旁邊，不再原地跑步 */
  rest(y: number, dt: number): void {
    this.image.setTexture(this.frames[0]).setOrigin(PET_BOX.ox / PET_BOX.w, PET_BOX.oy / PET_BOX.h).setScale(PET_SCALE / ART_SCALE);
    this.image.y += (y - 2 - this.image.y) * Math.min(1, dt * 9);
    this.image.x += (this.x - 34 - this.image.x) * Math.min(1, dt * 6);
  }

  /** y：企鵝腳底的位置；size：企鵝目前大小 */
  follow(y: number, size: number, dt: number): void {
    this.clock += dt;
    this.hop = Math.max(0, this.hop - dt);
    this.image.setTexture(this.frames[Math.floor(this.clock * 15) % this.frames.length]);
    this.image.y += (y - 14 - this.image.y) * Math.min(1, dt * 9);
    const lift = Math.sin((this.hop / 0.4) * Math.PI) * 30;
    const bounce = Math.abs(Math.sin(this.clock * 8));
    this.image.setOrigin(PET_BOX.ox / PET_BOX.w, (PET_BOX.oy + bounce * 7 + lift) / PET_BOX.h);
    this.image.setScale((PET_SCALE * (1 + (1 - bounce) * 0.05)) / ART_SCALE, (PET_SCALE * (1 - (1 - bounce) * 0.06)) / ART_SCALE);
    this.image.x = this.x - (size - 1) * 55;
  }
}
