import * as Phaser from 'phaser';
import { Hud, type PowerGauge } from '../art/Hud';
import { PenguinView, type PenguinPose } from '../art/PenguinView';
import { ART_SCALE, bake, placeArt } from '../art/bake';
import { RIDES, SKILL_TREATS } from '../art/skillArt';
import type { SfxId } from '../audio/sfx';
import { sound } from '../audio/sound';
import { C, ellipse } from '../art/Pen';
import { bakeFaint, bakeSkin, releaseSkins, SKINS, type Skin } from '../art/skins';
import { GAME_WIDTH, GROUND_Y, PLAYER_X, STAGE } from '../config';
import { aimStage, followHead, onScreen, pace, resetStage, stage, view } from '../screen';
import { GRAVITY, STAND_BOX } from '../core/body';
import { advise } from '../core/advice';
import { statsFor } from '../core/loadout';
import { claimable, RunLog } from '../core/achievements';
import { medalLevel, medalsOf, nextMedal } from '../core/medals';
import { effectHeight } from '../core/obstacles';
import { mapById, unlockByScore, MAPS, type MapDef, type MapId } from '../core/maps';
import type { ItemKind } from '../core/items';
import type { ClassicId, PenguinId } from '../core/penguins';
import { castOf } from '../core/roster';
import { DOUBLE_TIME, Sim, STARS_NEEDED, type SimEvent } from '../core/sim';
import { isSnack } from '../core/skills';
import { progress } from '../progress';
import { Controls } from './Controls';
import { MapView } from './MapView';
import { PetView } from './PetView';
import { Button, dialog, text, volumeRow } from './ui';
import { DEPTH, WorldView } from './WorldView';

/** 提示下一張地圖的解鎖條件 */
const nextGoal = (id: MapId): string => {
  const next = MAPS[MAPS.findIndex((m) => m.id === id) + 1];
  return next && !progress.data.maps.includes(next.id) ? `達到 ${next.goal.toLocaleString('en-US')} 分可解鎖「${next.name}」` : '';
};

const PICKUP_SFX: Record<ItemKind, SfxId> = {
  jelly: 'jelly', bean: 'jelly', bigJelly: 'bigItem', coin: 'coin', bigCoin: 'bigItem', soda: 'soda', miniSoda: 'soda', petPotion: 'soda',
  special: 'jelly', petTreat: 'jelly', heart: 'bigItem', rune: 'star', runaway: 'bigItem',
  star: 'star', magnet: 'power', dash: 'power', giant: 'power', shield: 'power', popper: 'power', gold: 'power', double: 'power',
};

const POWER_NAME = { magnet: '磁鐵！', dash: '衝刺！', giant: '變大！', shield: '泡泡護盾！', popper: '糖霜拉炮！', gold: '變成金幣！', double: '得分加倍！' } as const;

/** 技能發動時企鵝頭上的字 */
const SKILL_NAME: Record<ClassicId, string> = {
  bobo: '鼓起勇氣！', peach: '桃花林！', mint: '金幣花！', lemon: '檸檬護盾！', strawberry: '', grape: '滑板時間！', sea: '海浪！', caramel: '滑翔！',
  cotton: '大愛心！', melon: '西瓜球！', matcha: '點心樹！', sakura: '花瓣飛行！', popcorn: '爆米花光束！', cocoa: '棉花糖時間！', star: '月亮搖籃！', rainbow: '彩虹飛行！',
};

export class GameScene extends Phaser.Scene {
  private sim!: Sim;
  private map!: MapView;
  private mapDef!: MapDef;
  private world!: WorldView;
  private controls!: Controls;
  private penguin!: PenguinView;
  private shadow!: Phaser.GameObjects.Ellipse;
  private bubble!: Phaser.GameObjects.Arc;
  private hud!: Hud;
  private pauseButton!: Button;
  private sparks!: Phaser.GameObjects.Particles.ParticleEmitter;
  private pauseBox: Phaser.GameObjects.Container | null = null;
  private ended = false;
  /** 還沒解鎖的地圖先試跑：不給獎勵也不列入紀錄 */
  private tryout = false;
  private log = new RunLog();
  private pet: PetView | null = null;
  private relaySkin: Skin | null = null;
  private ride: Phaser.GameObjects.Image | null = null;
  private pops = 0;
  private chain = 0;
  private lastPickup = 0;
  private spin = 0;
  private debris!: Phaser.GameObjects.Particles.ParticleEmitter;
  private lines!: Phaser.GameObjects.Graphics;
  private bonusSky!: Phaser.GameObjects.Rectangle;
  /** 暗關的黑幕，只露出企鵝前方一圈；沒有暗關的地圖是 null */
  private dark: Phaser.GameObjects.Image | null = null;
  /** 目前畫出來的大小，會平滑追上模擬的大小 */
  private shown = 1;
  /** 最後一次站著的高度 */
  private floor = 0;

  constructor() {
    super('Game');
  }

  preload(): void {
    PenguinView.preload(this);
  }

  /** map：指定地圖；不給就用上次選的 */
  create({ map }: { map?: MapId }): void {
    this.mapDef = mapById(map ?? progress.data.map);
    this.tryout = !progress.data.maps.includes(this.mapDef.id);
    sound.music(this.mapDef.id);
    const { penguin, relay, pet } = progress.data;
    this.sim = new Sim({ map: this.mapDef, stats: statsFor(progress.data, penguin), relay: relay && statsFor(progress.data, relay) });
    this.relaySkin = relay && SKINS[relay];
    releaseSkins(this, [SKINS[penguin], ...(this.relaySkin ? [this.relaySkin] : [])]);
    bake(this, 'spark', { w: 16, h: 16, ox: 8, oy: 8, draw: (p) => p.fill(ellipse(0, 0, 14, 14), C.white) });
    this.prepare([penguin, relay, pet]);
    resetStage();
    const ui = this.cameras.add();
    aimStage(this.game, this.cameras.main, ui);
    // 畫面每次要畫之前才對準鏡頭，暫停時改變視窗大小也不會跑掉
    const frame = (): void => {
      const { main } = this.cameras;
      aimStage(this.game, main, ui);
      // 資訊列和視窗只給 ui 鏡頭拍，其餘只給主鏡頭拍
      this.children.list.forEach((o) => { o.cameraFilter = (o as unknown as { depth: number }).depth >= DEPTH.hud ? main.id : ui.id; });
    };
    this.events.on(Phaser.Scenes.Events.PRE_RENDER, frame);
    this.map = new MapView(this, this.mapDef.id, stage);
    this.world = new WorldView(this, this.mapDef.id);
    this.shadow = this.add.ellipse(PLAYER_X, GROUND_Y + 8, 88, 13, 0x2c2f63, 0.16).setDepth(DEPTH.shadow);
    this.penguin = this.addPenguin(SKINS[penguin]);
    this.pet = pet && new PetView(this, pet, PLAYER_X - 92, GROUND_Y, DEPTH.shadow);
    this.bubble = this.add.circle(0, 0, 70, 0xc8f3ff, 0.18).setStrokeStyle(4, 0x6fc8f2).setDepth(DEPTH.player).setVisible(false);
    this.hud = new Hud(this, DEPTH.hud);
    this.sparks = this.add.particles(0, 0, 'spark', {
      speed: { min: 60, max: 190 }, lifespan: 380, scale: { start: 0.5, end: 0 }, emitting: false,
    }).setDepth(DEPTH.fx);
    this.debris = this.add.particles(0, 0, 'spark', {
      speed: { min: 160, max: 420 }, gravityY: 900, lifespan: 650, scale: { start: 1.1, end: 0.2 },
      tint: [0xff5f8a, 0xffcf3a, 0x35cdb0, 0xa98bff], emitting: false,
    }).setDepth(DEPTH.fx);
    this.lines = this.add.graphics().setDepth(DEPTH.fx);
    this.bonusSky = this.add.rectangle(STAGE.x, STAGE.y, STAGE.w, STAGE.h * 2, 0x7a5cff, 0).setOrigin(0).setDepth(DEPTH.pit - 1);
    this.dark = this.mapDef.trial?.dark ? this.darkness(1 + this.sim.stats.sight) : null;
    this.shown = 1;
    this.pauseButton = new Button(this, GAME_WIDTH - 40, 40, 'II', () => this.pause(), { w: 46, h: 42, size: 20, color: 0x6fc8f2 }).setDepth(DEPTH.hud);
    this.pauseBox = null;
    this.ride = null;
    this.ended = false;
    this.log = new RunLog();
    this.pops = 0;
    this.chain = 0;
    this.lastPickup = 0;
    this.input.keyboard?.on('keydown-P', () => this.togglePause());
    // 切到別的分頁或視窗時自動暫停
    const pause = (): void => this.pause();
    this.game.events.on(Phaser.Core.Events.BLUR, pause);
    this.game.events.on(Phaser.Core.Events.HIDDEN, pause);
    // 手機轉成直向時會蓋上「請轉橫」提示，先暫停
    const portrait = window.matchMedia('(orientation: portrait) and (pointer: coarse)');
    portrait.addEventListener('change', pause);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.events.off(Phaser.Scenes.Events.PRE_RENDER, frame);
      this.game.events.off(Phaser.Core.Events.BLUR, pause);
      this.game.events.off(Phaser.Core.Events.HIDDEN, pause);
      portrait.removeEventListener('change', pause);
    });
    this.controls = new Controls(this);
    this.controls.hint();
    this.spin = 0;
    this.floor = 0;
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta, 100) / 1000;
    if (this.ended) {
      this.pet?.rest(this.penguin.y, dt);
      followHead(0, dt);
      this.map.scrollTo(this.sim.viewX);
    }
    if (this.pauseBox || this.ended) return;
    pace(this.game.loop.rawDelta);
    this.sim.advance(dt, this.controls.take());
    this.log.watch(this.sim);
    this.sim.events.forEach((e) => this.react(e));
    this.spin = Math.max(0, this.spin - dt);
    this.look(dt);
    this.map.scrollTo(this.sim.viewX);
    this.world.sync(this.sim);
    this.syncPenguin(dt);
    this.syncEffects(dt);
    this.hud.layout();
    this.pauseButton.setX(view.right - 40 - view.inset);
    this.hud.setHp(this.sim.hp / this.sim.stats.hpMax);
    this.hud.setScore(this.sim.total);
    this.hud.setCoins(this.sim.earned);
    this.hud.setRate(this.sim.coinRate);
    this.hud.setStars(this.sim.stars, STARS_NEEDED);
    this.hud.setSkill(this.sim.skills.progress, this.sim.skills.active > 0);
    this.hud.setPowers(this.powers());
  }

  /** 鏡頭跟著企鵝往上：看這一跳最高會到哪裡，站在高處時也先留好下一跳的空間 */
  private look(dt: number): void {
    const { body, bonus, size } = this.sim;
    if (body.grounded) this.floor = body.h;
    const peak = body.h + (body.v > 0 && bonus <= 0 ? body.v ** 2 / (2 * GRAVITY) : 0);
    followHead(Math.max(peak, bonus > 0 ? 0 : this.floor + 110) + STAND_BOX.height * size, dt);
    this.hud.fade(onScreen(GROUND_Y - body.h - STAND_BOX.height * size) < 125, dt);
  }

  /** 這場會用到的造型先畫好。跑到一半才畫（換手、發動技能、倒下）會頓一下 */
  private prepare(cast: (PenguinId | null)[]): void {
    for (const id of cast) {
      if (!id) continue;
      const [ride, snack] = [RIDES[id], SKILL_TREATS[id]];
      if (ride) bake(this, `ride-${id}`, ride);
      if (snack) bake(this, `skill-treat-${id}`, snack);
    }
    const last = this.relaySkin ?? SKINS[progress.data.penguin];
    bakeSkin(this, last);
    bakeFaint(this, last);
  }

  private addPenguin(skin: Skin): PenguinView {
    return new PenguinView(this, PLAYER_X, GROUND_Y + 5, skin).setDepth(DEPTH.player).setPose('run');
  }

  private powers(): PowerGauge[] {
    const { dash, giant, magnet, shield, bonus, double } = this.sim;
    return ([['bolt', dash / 4], ['giantPuff', giant / 5], ['magnet', magnet / 7], ['shield', shield ? 1 : 0], ['syrup', double / DOUBLE_TIME], ['bonusStar', bonus / 8]] as const)
      .filter(([, left]) => left > 0)
      .map(([key, left]) => ({ key, left: Math.min(1, left) }));
  }

  private react(e: SimEvent): void {
    switch (e.type) {
      case 'jump':
        if (e.stage > 1) this.spin = 0.45;
        sound.play(e.stage > 1 ? 'jump2' : 'jump');
        break;
      case 'slide':
        sound.play('slide');
        break;
      case 'break':
        sound.play('break');
        this.burst(PLAYER_X + e.x - this.sim.x, GROUND_Y - effectHeight(e.kind));
        break;
      case 'block':
        sound.play('block');
        this.pop('擋下來了！', GROUND_Y - this.sim.body.h - 80, '#8fe3ff');
        break;
      case 'bonus':
        sound.play('bonus');
        sound.music('bonus');
        this.banner('獎勵時間！', '按住往上飛，放開往下降');
        break;
      case 'bonusEnd':
        sound.music(this.mapDef.id);
        break;
      case 'skill':
        sound.play('power');
        this.pop(castOf(e.id)?.shout ?? SKILL_NAME[e.id as ClassicId], GROUND_Y - this.sim.body.h - 90, C.yellow);
        if (this.sim.skills.stage) this.pop(`第 ${this.sim.skills.stage} 階！`, GROUND_Y - this.sim.body.h - 90, '#8fe3ff');
        break;
      case 'pet':
        this.pet?.cheer();
        break;
      case 'morph':
        this.sparks.explode(14, PLAYER_X + e.x - this.sim.x, GROUND_Y - effectHeight(e.kind));
        break;
      case 'dodge':
        this.pop(`+${e.points}`, GROUND_Y - this.sim.body.h - 70, C.yellow);
        break;
      case 'rich':
        this.pop(`金幣變成 ×${e.rate.toFixed(1)}！`, GROUND_Y - this.sim.body.h - 110, C.yellow);
        break;
      case 'speedup':
        this.pop('加速！', GROUND_Y - this.sim.body.h - 110, '#8fe3ff');
        break;
      case 'relay':
        sound.play('relay');
        this.banner('接力！', '換下一隻企鵝上場');
        if (this.relaySkin) {
          this.penguin.destroy();
          this.penguin = this.addPenguin(this.relaySkin);
        }
        break;
      case 'blast':
        sound.play('bonus');
        this.banner('最後衝刺！', '');
        break;
      case 'revive':
        sound.play('relay');
        if (this.sim.skills.haunting) this.banner('幽靈時間！', '不怕障礙，再跑一段');
        else this.banner('復活！', '');
        break;
      case 'hit':
      case 'fall':
        sound.play(e.type);
        this.shake(160, 0.008);
        if (e.type === 'fall' && !this.sim.over) this.pop('被救起來了！', GROUND_Y - 40, '#8fe3ff');
        break;
      case 'pickup': {
        const y = GROUND_Y - e.h;
        const small = isSnack(e.kind) || e.kind === 'bean';
        // 一次吃到一整排時，聲音和亮點只出一次，不會又吵又閃
        if (small && this.lastPickup <= this.sim.time && this.sim.time - this.lastPickup < 0.055) break;
        // 連續吃軟糖時音高跟著爬升
        this.chain = this.sim.time - this.lastPickup < 0.45 ? Math.min(this.chain + 1, 12) : 0;
        this.lastPickup = this.sim.time;
        sound.play(PICKUP_SFX[e.kind], small ? 2 ** (this.chain / 24) : 1);
        this.sparks.explode(small ? 2 : 8, PLAYER_X + 10, y);
        if (e.kind === 'soda') this.pop('體力回復！', y, C.pink);
        else if (e.kind === 'runaway') this.pop('抓到金豬了！', y, C.yellow);
        else if (e.kind in POWER_NAME) this.pop(POWER_NAME[e.kind as keyof typeof POWER_NAME], y, C.white);
        else if (e.kind === 'bigJelly' || e.kind === 'bigCoin') this.pop(e.kind === 'bigCoin' ? '+10 金幣' : '+100', y, C.yellow);
        break;
      }
      case 'over':
        this.finish();
        break;
    }
  }

  /** 鏡頭有放大倍率，震動要除回來才會每台裝置一樣 */
  private shake(ms: number, strength: number): void {
    this.cameras.main.shake(ms, strength / this.cameras.main.zoom);
  }

  /** 障礙被撞碎 */
  private burst(x: number, y: number): void {
    this.debris.explode(12, x, y);
    this.shake(90, 0.004);
    this.pop('+200', y - 30, C.yellow, x);
  }

  /** 畫面中央的大字 */
  private banner(title: string, note: string): void {
    const parts = [
      text(this, GAME_WIDTH / 2, 170, title, { size: 52, color: C.yellow, stroke: 12 }),
      text(this, GAME_WIDTH / 2, 222, note, { size: 22, color: C.white, stroke: 7 }),
    ];
    parts.forEach((t) => t.setDepth(DEPTH.hud));
    this.tweens.add({ targets: parts, scale: { from: 0.4, to: 1 }, duration: 260, ease: 'Back.easeOut' });
    this.tweens.add({ targets: parts, alpha: 0, delay: 1500, duration: 300, onComplete: () => parts.forEach((t) => t.destroy()) });
  }

  /** 企鵝旁邊往上飄的字 */
  private pop(message: string, y: number, color: string, x = PLAYER_X + 30): void {
    const t = text(this, x, y - 30 - this.pops * 26, message, { size: 25, color, stroke: 6 }).setDepth(DEPTH.fx);
    this.pops += 1;
    this.tweens.add({ targets: t, y: t.y - 60, alpha: { from: 1, to: 0 }, duration: 900, ease: 'Quad.easeOut', onComplete: () => {
      this.pops -= 1;
      t.destroy();
    } });
  }

  private togglePause(): void {
    if (this.pauseBox) this.resume();
    else this.pause();
  }

  private pause(): void {
    if (this.pauseBox || this.ended) return;
    this.controls.reset();
    this.controls.setVisible(false);
    sound.duck(true);
    this.pauseBox = dialog(this, 400, 430, (cx, cy) => [
      text(this, cx, cy - 172, '暫停', { size: 34 }),
      new Button(this, cx, cy - 108, '繼續', () => this.resume(), { w: 250 }),
      new Button(this, cx, cy - 42, '重新開始', () => this.scene.restart(), { w: 250, color: 0x35cdb0 }),
      new Button(this, cx, cy + 24, '選擇地圖', () => this.scene.start('MapSelect'), { w: 250, color: 0x8f95c4 }),
      ...volumeRow(this, cx - 170, cy + 100, 'music', 340),
      ...volumeRow(this, cx - 170, cy + 158, 'sfx', 340),
    ]);
  }

  /** 瀏覽器的上一頁：先暫停，已暫停或結束就回到選地圖 */
  back(): void {
    if (this.pauseBox || this.ended) this.scene.start('MapSelect');
    else this.pause();
  }

  /** ESC：遊戲中切換暫停，結束後回到選地圖 */
  escape(): void {
    if (this.ended) this.scene.start('MapSelect');
    else this.togglePause();
  }

  private resume(): void {
    sound.duck(false);
    this.pauseBox?.destroy();
    this.pauseBox = null;
    this.controls.reset();
    this.controls.setVisible(true);
  }

  private finish(): void {
    this.ended = true;
    this.controls.setVisible(false);
    sound.music(null);
    const { total, reward, meters, fallen } = this.sim;
    const map = this.mapDef.id;
    if (this.tryout) {
      this.finishTryout();
      return;
    }
    const old = progress.data.best[map] ?? 0;
    const before = claimable(progress.data).length;
    let opened: MapDef | null = null as MapDef | null;
    progress.update((d) => {
      d.coins += reward;
      d.best[map] = Math.max(old, total);
      opened = unlockByScore(d, map);
      this.log.save(d, this.sim);
    });
    const done = claimable(progress.data).length;
    // 這一場的分數拿到的獎牌
    const medal = medalLevel(map, total);
    const won = medal > medalLevel(map, old);
    const nMedal = medal ? medalsOf(map)[medal - 1].name : '沒有';
    const next = nextMedal(map, total);
    const tip = advise(this.sim.hurtBy, progress.data.equipped);
    sound.play('over');
    this.collapse();
    this.time.delayedCall(fallen ? 1000 : 1500, () => {
      if (opened || won || total > old) sound.play('record');
      const row = (y: number, name: string, value: string): Phaser.GameObjects.Text[] => [
        text(this, GAME_WIDTH / 2 - 150, y, name, { size: 21, align: 'left' }),
        text(this, GAME_WIDTH / 2 + 150, y, value, { size: 23, align: 'right' }),
      ];
      const n = (v: number): string => v.toLocaleString('en-US');
      dialog(this, 480, 490, (cx, cy) => [
        text(this, cx, cy - 204, total > old ? '新紀錄！' : fallen ? '掉進斷層了' : '跑步結束', { size: 32, color: total > old ? C.pink : C.ink }),
        text(this, cx, cy - 142, n(total), { size: 56, color: C.yellow, stroke: 10 }),
        ...row(cy - 84, '最高分', n(Math.max(old, total))),
        ...row(cy - 49, '距離', `${n(meters)} 公尺`),
        ...row(cy - 14, '獲得金幣', `+${n(reward)}`),
        ...row(cy + 21, '獎牌', nMedal),
        text(this, cx, cy + 52, next ? `${next.name}要 ${n(next.score)} 分，還差 ${n(next.score - total)}` : '', { size: 15, color: '#6a6fa8' }),
        text(this, cx, cy + 82, opened ? `${won ? `拿到${nMedal}，` : ''}解鎖新地圖：${opened.name}！` : won ? `拿到「${this.mapDef.name}」${nMedal}！` : nextGoal(map), { size: 17, color: opened || won ? C.pink : '#6a6fa8' }),
        ...(done ? [text(this, cx, cy + 109, done > before ? `達成 ${done - before} 個新成就！到主選單領獎` : `有 ${done} 個成就獎勵可以領`, { size: 17, color: '#c46a10' })] : []),
        text(this, cx, cy + 137, tip, { size: 16, color: '#0f9a80' }),
        new Button(this, cx - 104, cy + 190, '再跑一次', () => this.scene.restart(), { w: 190 }),
        new Button(this, cx + 104, cy + 190, '選擇地圖', () => this.scene.start('MapSelect'), { w: 190, color: 0x8f95c4 }),
      ]);
      // 晚一點才接受空白鍵，避免連按時跳過結算
      this.time.delayedCall(700, () => this.input.keyboard?.once('keydown-SPACE', () => this.scene.restart()));
    });
  }

  /** 試跑的結算：只看成績，什麼都不存 */
  private finishTryout(): void {
    const { total, meters, fallen } = this.sim;
    const n = (v: number): string => v.toLocaleString('en-US');
    sound.play('over');
    this.collapse();
    this.time.delayedCall(fallen ? 1000 : 1500, () => {
      dialog(this, 460, 340, (cx, cy) => [
        text(this, cx, cy - 132, `試跑「${this.mapDef.name}」`, { size: 28 }),
        text(this, cx, cy - 72, n(total), { size: 52, color: C.yellow, stroke: 10 }),
        text(this, cx, cy - 16, `跑了 ${n(meters)} 公尺`, { size: 21 }),
        text(this, cx, cy + 20, '試跑不給金幣，也不列入最高分', { size: 17, color: '#6a6fa8' }),
        text(this, cx, cy + 50, advise(this.sim.hurtBy, progress.data.equipped), { size: 16, color: '#0f9a80' }),
        new Button(this, cx - 104, cy + 106, '再跑一次', () => this.scene.restart(), { w: 190 }),
        new Button(this, cx + 104, cy + 106, '選擇地圖', () => this.scene.start('MapSelect'), { w: 190, color: 0x8f95c4 }),
      ]);
      this.time.delayedCall(700, () => this.input.keyboard?.once('keydown-SPACE', () => this.scene.restart()));
    });
  }

  /** 掉進斷層就直接往下掉出畫面。體力歸零：落到地面後力竭趴下。倒在斷層上時先滑到對岸 */
  private collapse(): void {
    const { sim } = this;
    if (sim.fallen) {
      this.ride?.setVisible(false);
      this.bubble.setVisible(false);
      this.shadow.setVisible(false);
      this.penguin.setPose('hurt').setAlpha(1);
      this.tweens.add({ targets: this.penguin, y: GROUND_Y + stage.height, duration: 700, ease: 'Quad.easeIn' });
      return;
    }
    const { x, body } = sim;
    const pit = sim.pits.find((p) => x > p.x - 70 && x < p.x + p.w + 150);
    const floor = Math.max(0, ...sim.platforms.filter((p) => x > p.x && x < p.x + p.w && p.h <= body.h + 1).map((p) => p.h));
    const slide = pit && !floor ? pit.x + pit.w + 160 - x : 0;
    const y = GROUND_Y + 5 - floor;
    const drop = Math.abs(this.penguin.y - y);
    this.ride?.setVisible(false);
    this.bubble.setVisible(false);
    this.shadow.setVisible(true).setScale(1).setY(GROUND_Y + 8 - floor);
    this.penguin.setPose('hurt').setAlpha(1).setScale(1);
    this.tweens.add({ targets: this.penguin, y, duration: 160 + drop * 1.4, ease: 'Quad.easeIn', onComplete: () => {
      this.penguin.setPose('faint');
      this.shadow.setScale(1.7, 1);
    } });
    if (!slide) return;
    this.tweens.add({ targets: sim, x: x + slide, duration: 160 + slide, ease: 'Quad.easeOut', onUpdate: () => {
      this.map.scrollTo(sim.viewX);
      this.world.sync(sim);
    } });
  }

  private syncPenguin(dt: number): void {
    const { body, bubble, hurt, invincible, time, dash, bonus, size, shield } = this.sim;
    let pose: PenguinPose = 'run';
    const { skills } = this.sim;
    if (bonus > 0) pose = 'dash';
    else if (skills.flying || (skills.riding && body.grounded)) pose = body.sliding ? 'slide' : 'idle';
    else if (bubble > 0 || hurt > 0) pose = 'hurt';
    else if (!body.grounded) pose = this.spin > 0 ? 'spin' : 'jump';
    else if (body.sliding) pose = 'slide';
    else if (dash > 0) pose = 'dash';
    const y = GROUND_Y + 5 - this.sim.viewH;
    // 成長型技能每升一階就長大一點，只影響外觀
    this.shown += (size * (1 + skills.stage * 0.08) - this.shown) * Math.min(1, dt * 10);
    this.penguin.setPose(pose).setY(y).setScale(this.shown).setAlpha(skills.haunting ? 0.5 + 0.12 * Math.sin(time * 5) : invincible > 0 && Math.floor(time * 14) % 2 ? 0.45 : 1);
    this.pet?.follow(y, this.shown, dt);
    this.syncRide(y);
    this.bubble.setVisible(bubble > 0 || shield).setPosition(PLAYER_X, y - 48 * this.shown).setScale(this.shown);
    this.shadow.setVisible(body.h > -5).setScale(Math.max(0.3, 1 - body.h / 420));
  }

  /** 技能期間踩在腳下的滑板、月亮、雲朵等 */
  private syncRide(y: number): void {
    const { skills, time } = this.sim;
    const id = skills.active > 0 ? skills.id : null;
    const def = id && RIDES[id];
    if (!id || !def) {
      this.ride?.setVisible(false);
      return;
    }
    const key = `ride-${id}`;
    bake(this, key, def);
    this.ride ??= placeArt(this, key, def, PLAYER_X, y).setDepth(DEPTH.shadow + 0.5);
    // 西瓜球踩在腳下會埋進地面，改成滾在身後
    const ball = id === 'melon';
    this.ride.setTexture(key).setOrigin(def.ox / def.w, ball ? 0.55 : def.oy / def.h).setScale(1 / ART_SCALE).setVisible(true);
    if (ball) this.ride.setPosition(PLAYER_X + 74, GROUND_Y - 34 - Math.abs(Math.sin(time * 5)) * 34).setRotation(time * 9);
    else this.ride.setPosition(PLAYER_X, y - 2).setRotation(skills.flying ? Math.sin(time * 4) * 0.05 : 0);
  }

  /** 黑幕只畫一次小圖再放大。sight：看得到的範圍，帶小提燈會變大 */
  private darkness(sight: number): Phaser.GameObjects.Image {
    const shrink = 4;
    const key = `darkness-${Math.round(sight * 100)}`;
    if (!this.textures.exists(key)) {
      const tex = this.textures.createCanvas(key, STAGE.w / shrink, (STAGE.h * 1.5) / shrink);
      if (!tex) throw new Error('無法建立黑幕貼圖');
      const ctx = tex.getContext();
      const [x, y] = [(PLAYER_X + 130 - STAGE.x) / shrink, (GROUND_Y - 80 - STAGE.y) / shrink];
      const g = ctx.createRadialGradient(x, y, (230 * sight) / shrink, x, y, (560 * sight) / shrink);
      g.addColorStop(0, 'rgba(20,18,56,0)');
      g.addColorStop(1, 'rgba(20,18,56,0.9)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, tex.width, tex.height);
      tex.refresh();
    }
    return this.add.image(STAGE.x, STAGE.y, key).setOrigin(0).setScale(shrink).setDepth(DEPTH.fx + 1).setAlpha(0);
  }

  /** 衝刺速度線、磁鐵光圈、獎勵時間的天空、暗關 */
  private syncEffects(dt: number): void {
    const { dash, magnet, bonus, viewX: x, viewH, time, skills } = this.sim;
    const night = (skills.id === 'star' && skills.active > 0) || (skills.petId === 'star' && skills.petActive > 0);
    const g = this.lines.clear();
    if (dash > 0 || bonus > 0) {
      g.lineStyle(4, 0xffffff, 0.7);
      for (let i = 0; i < 9; i++) {
        const px = stage.right + 200 - ((x * 1.6 + i * 317) % (stage.width + 400));
        const py = 90 + ((i * 83) % 320);
        g.lineBetween(px, py, px + 90, py);
      }
    }
    if (magnet > 0) {
      const wave = (time * 1.6) % 1;
      g.lineStyle(4, 0xff5f8a, 0.55 * wave).strokeCircle(PLAYER_X, GROUND_Y - viewH - 45, 60 + 150 * (1 - wave));
    }
    if (this.dark) this.dark.alpha += (Number(this.sim.trial && bonus <= 0) - this.dark.alpha) * Math.min(1, dt * 3);
    this.bonusSky.fillAlpha += ((bonus > 0 ? 0.55 : night ? 0.32 : 0) - this.bonusSky.fillAlpha) * Math.min(1, dt * 5);
  }
}
