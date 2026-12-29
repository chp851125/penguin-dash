import * as Phaser from 'phaser';
import { bake, placeArt } from '../art/bake';
import { Hud } from '../art/Hud';
import { CupcakeHills } from '../art/maps/CupcakeHills';
import { PenguinView, type PenguinPose } from '../art/PenguinView';
import { C } from '../art/Pen';
import { PROPS, type PropKey } from '../art/props';
import { CLASSIC, STRAWBERRY } from '../art/skins';
import { FONT_FAMILY, GAME_HEIGHT, GAME_WIDTH } from '../config';

const GROUND_Y = 430;
const PLAYER_X = 250;
const SPEED = 340;
const LAP = 5200;

type Page = 'game' | 'gallery' | 'skins';
const NEXT: Record<Page, [Page, string]> = {
  game: ['gallery', '看素材一覽'],
  gallery: ['skins', '看換裝'],
  skins: ['game', '看遊戲畫面'],
};
const POSES = [['idle', '站立'], ['run', '奔跑'], ['jump', '跳躍'], ['slide', '滑行'], ['dash', '衝刺'], ['hurt', '受傷']] as const;

type Action = 'jump' | 'double' | 'slide' | 'dash';
interface Obstacle { key: PropKey; x: number; y: number; act: Action }

const COURSE: Obstacle[] = [
  { key: 'pudding', x: 900, y: GROUND_Y + 2, act: 'jump' },
  { key: 'lollipop', x: 1500, y: 278, act: 'slide' },
  { key: 'thornCandy', x: 2060, y: GROUND_Y + 4, act: 'jump' },
  { key: 'gummyStack', x: 2660, y: GROUND_Y + 2, act: 'double' },
  { key: 'donut', x: 3260, y: 272, act: 'slide' },
  { key: 'chocoTower', x: 3860, y: GROUND_Y + 2, act: 'double' },
  { key: 'bolt', x: 4420, y: GROUND_Y - 60, act: 'dash' },
];
const REACH: Record<Action, number> = { jump: 180, double: 240, slide: 130, dash: 0 };
const JELLIES: PropKey[] = ['jellyPink', 'jellyMint', 'jellyPurple'];

const GALLERY: [string, [PropKey, string, number][]][] = [
  ['障礙物', [['pudding', '生氣布丁', 0.8], ['thornCandy', '刺刺糖', 0.85], ['gummyStack', '疊疊軟糖熊', 0.62], ['chocoTower', '巧克力捲', 0.62], ['lollipop', '暈暈棒棒糖', 0.7], ['donut', '甜甜圈吊飾', 0.7], ['icicle', '糖霜冰柱', 0.75], ['biscuit', '餅乾平台', 0.42]]],
  ['道具', [['jellyPink', '小軟糖', 1.2], ['coin', '金幣', 1.2], ['bigCoin', '大金幣', 0.95], ['heartSoda', '愛心汽水', 0.95], ['magnet', '磁鐵', 1], ['bolt', '衝刺閃電', 1], ['shield', '泡泡護盾', 0.95], ['giantPuff', '變大菇', 0.95], ['bonusStar', '獎勵星星', 0.95]]],
];

/** 美術預覽（網址加 ?art）：自動展示的遊戲畫面與素材一覽 */
export class ArtPreviewScene extends Phaser.Scene {
  private distance = 0;
  private map!: CupcakeHills;
  private hud!: Hud;
  private penguin!: PenguinView;
  private shadow!: Phaser.GameObjects.Ellipse;
  private moving: { x: number; image: Phaser.GameObjects.Image; item: boolean }[] = [];

  constructor() {
    super('ArtPreview');
  }

  preload(): void {
    PenguinView.preload(this);
  }

  create(data: { page?: Page }): void {
    // ?art=skins 可直接開到某一頁
    const asked = new URLSearchParams(location.search).get('art') as Page;
    const page = data.page ?? (asked in NEXT ? asked : 'game');
    this.moving = [];
    // ?art&at=1500 從指定距離開始，方便檢查某一段
    this.distance = Number(new URLSearchParams(location.search).get('at')) || 0;
    (Object.keys(PROPS) as PropKey[]).forEach((key) => bake(this, key, PROPS[key]));
    this.map = new CupcakeHills(this, GROUND_Y);
    if (page === 'gallery') this.buildGallery();
    else if (page === 'skins') this.buildSkins();
    else this.buildCourse();
    this.addSwitch(...NEXT[page]);
  }

  update(_time: number, delta: number): void {
    if (!this.moving.length) return;
    this.distance += (Math.min(delta, 50) / 1000) * SPEED;
    this.map.scrollTo(this.distance);
    const player = (this.distance + PLAYER_X) % LAP;
    this.moving.forEach(({ x, image, item }) => {
      let gap = (((x - player) % LAP) + LAP) % LAP;
      if (gap > LAP - 500) gap -= LAP;
      image.x = PLAYER_X + gap;
      image.setVisible(image.x < GAME_WIDTH + 200 && (!item || gap > 6));
    });
    this.movePenguin(player);
    this.hud.setHp(1 - (this.distance % (LAP * 2)) / (LAP * 2.6));
    this.hud.setScore(Math.floor(this.distance / 10) * 10);
    this.hud.setCoins(Math.floor(this.distance / 170));
  }

  private movePenguin(player: number): void {
    let pose: PenguinPose = 'run';
    let height = 0;
    for (const { x, act } of COURSE) {
      const d = player - x;
      if (act === 'dash') {
        if (d > 0 && d < 420) pose = 'dash';
        continue;
      }
      const u = d / REACH[act];
      if (Math.abs(u) > 1) continue;
      if (act === 'slide') pose = 'slide';
      else {
        height = (act === 'double' ? 225 : 145) * (1 - u * u);
        pose = act === 'double' && u > -0.55 && u < 0.15 ? 'spin' : 'jump';
      }
    }
    this.penguin.setPose(pose).setY(GROUND_Y + 5 - height);
    this.shadow.setScale(1 - height / 420);
  }

  private buildCourse(): void {
    const add = (key: PropKey, x: number, y: number, item: boolean): Phaser.GameObjects.Image => {
      const image = placeArt(this, key, PROPS[key], GAME_WIDTH + 400, y);
      this.moving.push({ x, image, item });
      return image;
    };
    COURSE.forEach(({ key, x, y, act }) => {
      const image = add(key, x, y, act === 'dash');
      if (act === 'slide') this.tweens.add({ targets: image, angle: { from: -2, to: 2 }, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      if (act === 'dash') return;
      const reach = REACH[act];
      const peak = act === 'slide' ? 0 : act === 'double' ? 225 : 145;
      for (let i = -3; i <= 3; i++) {
        const u = i / 3.4;
        const jelly = i % 3 === 0 ? 'coin' : JELLIES[(i + 6) % 3];
        add(jelly, x + u * (reach + 30), GROUND_Y - (act === 'slide' ? 22 : 52) - peak * (1 - u * u), true);
      }
    });
    ([['heartSoda', 1230], ['shield', 1800], ['magnet', 2360], ['bonusStar', 2980], ['bigCoin', 3560], ['giantPuff', 5000]] as const).forEach(([key, x]) => {
      const image = add(key, x, GROUND_Y - 62, true);
      this.tweens.add({ targets: image, y: image.y - 10, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    });
    this.shadow = this.add.ellipse(PLAYER_X, GROUND_Y + 8, 88, 13, 0x2c2f63, 0.16);
    this.penguin = new PenguinView(this, PLAYER_X, GROUND_Y + 5);
    this.hud = new Hud(this);
  }

  private buildGallery(): void {
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH - 40, GAME_HEIGHT - 32, 0xffffff, 0.86);
    GALLERY.forEach(([title, list], row) => {
      const top = 34 + row * 178;
      this.label(70, top + 10, title, 22);
      list.forEach(([key, name, scale], i) => {
        const x = 78 + (i * (GAME_WIDTH - 156)) / (list.length - 1);
        const image = placeArt(this, key, PROPS[key], x, 0);
        image.setOrigin(0.5).setScale(image.scale * scale);
        if (key === 'lollipop' || key === 'donut') image.setCrop(0, image.height * 0.5, image.width, image.height * 0.5).setY(top + 40);
        else image.setY(top + (row ? 74 : 86));
        this.label(x, top + (row ? 122 : 154), name, 16);
      });
    });
    POSES.forEach(([pose, name], i) => {
      const x = 104 + i * 132;
      new PenguinView(this, x, 484).setPose(pose);
      this.label(x, 502, name, 16);
    });
  }

  private buildSkins(): void {
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH - 40, GAME_HEIGHT - 32, 0xffffff, 0.86);
    [CLASSIC, STRAWBERRY].forEach((skin, row) => {
      POSES.forEach(([pose, name], i) => {
        const x = 84 + i * 158;
        const y = 214 + row * 242;
        const view = new PenguinView(this, x, y, skin).setScale(1.3).setPose(pose);
        if (pose === 'jump') this.hop(view, y);
        if (row) this.label(x, y + 24, name, 16);
      });
    });
    this.label(60, 36, '原版', 20);
    this.label(60, 250, '草莓裝', 20);
  }

  /** 原地跳：站定、起跳、落地，循環播放 */
  private hop(view: PenguinView, ground: number): void {
    const loop = (): void => {
      view.setPose('jump');
      this.tweens.add({ targets: view, y: ground - 62, duration: 300, yoyo: true, ease: 'Quad.easeOut', onComplete: () => {
        view.setPose('run');
        this.time.delayedCall(450, loop);
      } });
    };
    loop();
  }

  private label(x: number, y: number, text: string, size: number): void {
    this.add
      .text(x, y, text, { fontFamily: FONT_FAMILY, fontSize: `${size}px`, fontStyle: 'bold', color: C.ink, resolution: 2 })
      .setOrigin(0.5);
  }

  private addSwitch(page: Page, text: string): void {
    this.add
      .text(GAME_WIDTH - 16, GAME_HEIGHT - 12, text, {
        fontFamily: FONT_FAMILY, fontSize: '18px', fontStyle: 'bold', color: C.white, backgroundColor: C.ink,
        padding: { x: 14, y: 8 }, resolution: 2,
      })
      .setOrigin(1)
      .setInteractive({ useHandCursor: true })
      .on('pointerup', () => this.scene.restart({ page }));
  }
}
