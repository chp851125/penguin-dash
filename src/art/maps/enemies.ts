import type { MapId } from '../../core/maps';
import type { ObstacleKind } from '../../core/obstacles';
import { C, ellipse, path, rect, star, type Face, type Pen } from '../Pen';
import { form, standing, wings, type Look } from './kit';

const W = C.white;

/** 迎面走來的敵人：身體約 54x54，加上兩隻腳。原點在腳底中央 */
const walker = (feet: string, body: (p: Pen) => void): Look => standing(84, 72, (p) => {
  [-13, 13].forEach((x) => p.shape(ellipse(x - 3, -5, 21, 12), feet, 6));
  p.at(0, -7, 0, 1, () => body(p));
});

/** 俯衝的敵人：約 60x52，原點在底部中央 */
const diver = (body: (p: Pen) => void): Look => ({ art: { w: 124, h: 92, ox: 62, oy: 80, draw: body } });

const blob = (color: string, mood: Face = 'mad') => (p: Pen): void => {
  p.shape(ellipse(0, -25, 54, 50), color, 7);
  p.shine(-12, -39, 13, 7);
  p.face(-4, -24, 0.85, mood);
};

/** 每張地圖會動的敵人：一種走路、一種俯衝 */
export const ENEMIES: Record<MapId, Record<'walk' | 'fly', Look[]>> = {
  cupcake: {
    // 巧克力豆餅乾
    walk: [walker('#8a5230', (p) => {
      p.shape(ellipse(0, -26, 58, 54), '#e9ab62', 7);
      [[-16, -43], [6, -46], [20, -34], [18, -12], [-20, -10]].forEach(([x, y]) => p.fill(ellipse(x, y, 8, 7), '#70402a'));
      p.face(-4, -25, 0.85, 'mad');
    })],
    // 糖霜蜜蜂
    fly: [diver((p) => {
      wings('#e8f8ff')(p);
      const body = ellipse(0, -25, 58, 46);
      p.shape(body, '#ffd95a', 7);
      p.clip(body, () => [12, 26].forEach((x) => p.line(path(`M${x}-52Q${x + 7}-25 ${x}0`), 7, '#8a5a3a')));
      p.line(path('M-12-47Q-18-58-26-58M-4-48Q-6-60-13-64'), 5);
      p.face(-11, -24, 0.75, 'mad');
    })],
  },
  matcha: {
    // 香菇
    walk: [walker('#9b7650', (p) => {
      p.shape(rect(-19, -28, 38, 30, 13), '#fff3dc', 7);
      form(p, 'M-33-24Q-32-55 0-55Q32-55 33-24Q0-16-33-24Z', '#7fb851', 7);
      [[-15, -40], [8, -45], [20, -32]].forEach(([x, y]) => p.fill(ellipse(x, y, 9, 7), '#d8f0b0'));
      p.face(-3, -12, 0.68, 'mad');
    })],
    // 茶葉蛾
    fly: [diver((p) => {
      [-1, 1].forEach((s) => form(p, `M${s * 6}-28Q${s * 18}-62 ${s * 46}-52Q${s * 46}-26 ${s * 8}-18Z`, '#a7d977', 6));
      p.shape(ellipse(0, -23, 40, 42), '#fff0c4', 7);
      p.line(path('M-7-43Q-10-54-19-56M5-43Q7-54 14-56'), 5);
      p.face(-2, -23, 0.72, 'mad');
    })],
  },
  beach: {
    // 寄居蟹
    walk: [walker('#ff8f66', (p) => {
      p.shape(ellipse(8, -28, 50, 50), '#ffc987', 7);
      p.line(path('M22-28A12 12 0 1 1 8-40A19 19 0 0 1 28-24'), 5, '#d98a4e');
      p.shape(ellipse(-14, -16, 34, 30), '#ff8f66', 7);
      p.shape(ellipse(-33, -20, 17, 15, 0.4), '#ff8f66', 6);
      p.face(-15, -17, 0.62, 'mad');
    })],
    // 飛魚
    fly: [diver((p) => {
      form(p, 'M18-26L46-46L40-24L46-4Z', '#3a9fd8', 6);
      p.shape(ellipse(-3, -25, 60, 42), '#6fcdf5', 7);
      form(p, 'M4-32Q10-64 36-62Q32-38 16-26Z', '#d8f5ff', 6);
      p.fill(ellipse(-8, -13, 36, 14), W);
      p.face(-13, -25, 0.72, 'mad');
    })],
  },
  maple: {
    // 橡實
    walk: [walker('#8a5a34', (p) => {
      p.shape(path('M-25-32H25Q26-2 0 1Q-26-2-25-32Z'), '#d9924e', 7);
      p.line(path('M2-52Q2-60 9-63'), 8);
      form(p, 'M-31-29Q-30-54 0-54Q30-54 31-29Q0-22-31-29Z', '#8f5b36', 7);
      p.line(path('M-16-45L-8-33M0-48L8-34M14-46L20-36'), 4, '#b57c4e');
      p.face(-3, -17, 0.75, 'mad');
    })],
    // 貓頭鷹
    fly: [diver((p) => {
      [-1, 1].forEach((s) => form(p, `M${s * 18}-36Q${s * 44}-58 ${s * 50}-30Q${s * 38}-20 ${s * 18}-16Z`, '#b5673c', 6));
      p.shape(path('M-26-46L-22-56L-8-49H8L22-56L26-46Q32 0 0 0Q-32 0-26-46Z'), '#d98a55', 7);
      [-11, 11].forEach((x) => { p.shape(ellipse(x, -30, 19, 20), '#fff3dc', 4); p.fill(ellipse(x - 2, -29, 8, 10), C.ink); });
      p.line(path('M-23-43L-4-37M23-43L4-37'), 5);
      form(p, 'M-5-22H5L0-13Z', '#ffc23d', 4);
    })],
  },
  snow: {
    // 圍圍巾的雪球
    walk: [walker('#ffa24d', (p) => {
      blob('#f7fcff')(p);
      p.line(path('M-24-8Q0 4 24-8'), 14);
      p.line(path('M-24-8Q0 4 24-8'), 7, '#ff7088');
      p.line(path('M0-49L-5-60M3-49L10-59'), 5);
    })],
    // 冰晶精靈
    fly: [diver((p) => {
      wings('#e4f6ff')(p);
      p.shape(star(0, -26, 6, 32, 21), '#9fdcfa', 7);
      p.fill(ellipse(0, -26, 34, 30), '#dff5ff');
      p.face(-2, -26, 0.75, 'mad');
    })],
  },
  night: {
    // 紅燈籠
    walk: [walker('#8c4a3a', (p) => {
      const body = ellipse(0, -27, 58, 44);
      p.shape(body, '#ff6b5c', 7);
      p.clip(body, () => [-15, 15].forEach((x) => p.line(path(`M${x}-52Q${x * 1.9}-27 ${x}-2`), 4, '#d9453f')));
      p.shape(rect(-15, -56, 30, 11, 4), '#ffd35a', 6);
      p.face(-3, -27, 0.82, 'mad');
    })],
    // 蝙蝠
    fly: [diver((p) => {
      [-1, 1].forEach((s) => form(p, `M${s * 12}-30Q${s * 28}-62 ${s * 54}-48L${s * 46}-34L${s * 48}-20L${s * 32}-24L${s * 14}-12Z`, '#7a5fc4', 6));
      p.shape(path('M-20-40L-18-58L-6-48H6L18-58L20-40Q26 0 0 0Q-26 0-20-40Z'), '#a285ec', 7);
      p.face(-1, -25, 0.8, 'mad');
      p.fill(path('M-6-9L-3-3L0-9Z'), W);
    })],
  },
  jelly: {
    // 海膽
    walk: [walker('#ff9fbd', (p) => {
      p.shape(star(0, -26, 13, 34, 22), '#8a6be0', 6);
      p.fill(ellipse(0, -25, 38, 36), '#a98bff');
      p.face(-3, -25, 0.8, 'mad');
    })],
    // 河豚
    fly: [diver((p) => {
      form(p, 'M22-28L42-44V-10Z', '#ffa94d', 6);
      p.shape(star(-2, -26, 12, 32, 25), '#ffc85c', 6);
      p.fill(ellipse(-4, -13, 36, 18), '#fff6dd');
      p.face(-6, -27, 0.85, 'mad');
    })],
  },
  volcano: {
    // 岩漿怪
    walk: [walker('#5b3a42', (p) => {
      p.shape(path('M-29-2Q-34-40-14-50L-4-42L8-55L16-42Q34-34 29-2Q0 5-29-2Z'), '#6d4650', 7);
      p.line(path('M-20-32L-13-41M12-40L21-29M-22-8L-10-5L4-9L20-5'), 5, '#ff9a3c');
      p.face(-3, -22, 0.85, 'mad');
    })],
    // 火焰鳥
    fly: [diver((p) => {
      form(p, 'M14-30L46-56L38-34L52-28L34-18L44-4L14-14Z', '#ffb13d', 6);
      p.shape(path('M-28-24Q-28-48-8-48L-6-62L6-49Q28-44 26-22Q22 0-2 0Q-28 0-28-24Z'), '#ff6a3d', 7);
      p.fill(ellipse(-6, -11, 30, 16), '#ffd76b');
      p.face(-8, -27, 0.75, 'mad');
    })],
  },
  cloudcity: {
    // 雷雲
    walk: [walker('#ffd24a', (p) => {
      const puffs = [[-17, -18, 32], [17, -18, 32], [-9, -34, 34], [12, -36, 34], [0, -18, 38]] as const;
      puffs.forEach(([x, y, r]) => p.line(ellipse(x, y, r, r), 7));
      puffs.forEach(([x, y, r]) => p.fill(ellipse(x, y, r, r), '#a9b4dc'));
      p.face(-3, -21, 0.9, 'mad');
    })],
    // 紙飛機
    fly: [diver((p) => {
      form(p, 'M-46-20L44-56L24 0L2-13Z', '#fffdf8', 7);
      form(p, 'M-46-20L44-56L2-13L-6 0Z', '#ffd3e0', 6);
      p.face(9, -28, 0.55, 'mad');
    })],
  },
  galaxy: {
    // 外星史萊姆
    walk: [walker('#4db88a', (p) => {
      [-1, 1].forEach((s) => { p.line(path(`M${s * 9}-46L${s * 16}-59`), 5); p.shape(ellipse(s * 17, -61, 9, 9), '#ffe15a', 4); });
      blob('#7fe8b4')(p);
    })],
    // 飛碟
    fly: [diver((p) => {
      p.shape(path('M-22-26Q-22-58 0-58Q22-58 22-26Z'), '#c9f4ff', 6);
      p.fill(ellipse(0, -36, 28, 24), '#a4e88f');
      p.face(-2, -37, 0.58, 'mad');
      p.shape(ellipse(0, -16, 84, 26), '#b79bff', 7);
      [-26, 0, 26].forEach((x) => p.fill(ellipse(x, -13, 9, 8), '#ffe15a'));
    })],
  },
  meadow: {
    // 小雞
    walk: [walker('#ff9a3c', (p) => {
      form(p, 'M20-30Q42-40 34-14Z', '#ffd23d', 6);
      p.shape(ellipse(0, -26, 54, 52), '#ffe15a', 7);
      p.line(path('M-3-51Q-8-62-1-64M2-51Q4-60 11-60'), 5);
      form(p, 'M-24-24L-38-18L-24-13Z', '#ff9a3c', 4);
      p.face(-5, -28, 0.75, 'mad');
    })],
    // 瓢蟲
    fly: [diver((p) => {
      wings('#fff4f4')(p);
      p.shape(ellipse(6, -26, 54, 46), '#ff5f6f', 7);
      [[4, -38], [20, -30], [10, -14], [24, -15]].forEach(([x, y]) => p.fill(ellipse(x, y, 9, 9), '#4a3050'));
      p.shape(ellipse(-20, -24, 32, 34), '#6a5080', 6);
      p.fill(ellipse(-21, -22, 25, 22), '#ffe3d0');
      p.face(-21, -23, 0.55, 'mad');
    })],
  },
  desert: {
    // 蠍子
    walk: [walker('#b8683f', (p) => {
      p.line(path('M22-18Q48-22 42-46Q36-62 20-56'), 15);
      p.line(path('M22-18Q48-22 42-46Q36-62 20-56'), 8, '#e8945a');
      form(p, 'M22-64L8-56L22-49Z', '#ff5f6f', 4);
      p.shape(ellipse(0, -21, 58, 40), '#f0a064', 7);
      p.shape(ellipse(-32, -24, 19, 17), '#e8945a', 6);
      p.face(-6, -21, 0.78, 'mad');
    })],
    // 沙漠隼
    fly: [diver((p) => {
      [-1, 1].forEach((s) => form(p, `M${s * 14}-34Q${s * 34}-64 ${s * 54}-50Q${s * 46}-28 ${s * 14}-16Z`, '#c98a5a', 6));
      p.shape(ellipse(0, -26, 48, 48), '#e8b07a', 7);
      p.fill(ellipse(0, -14, 32, 20), '#fff1dc');
      form(p, 'M-6-24H6L0-13Z', '#ffc23d', 4);
      p.face(0, -31, 0.75, 'mad');
    })],
  },
  onsen: {
    // 不倒翁
    walk: [walker('#8a4a3f', (p) => {
      p.shape(ellipse(0, -28, 58, 56), '#e8503f', 7);
      p.fill(ellipse(-3, -28, 42, 34), '#ffe9d6');
      p.line(path('M-13-9Q0-3 13-9'), 4, '#ffd36a');
      p.face(-3, -28, 0.8, 'mad');
    })],
    // 蒸氣小鬼
    fly: [diver((p) => {
      form(p, 'M-26-22Q-30-52-4-52Q0-64 14-60Q30-54 24-40Q44-34 40-14Q30-20 24-6Q10-12 2 0Q-22 2-26-22Z', '#eaf6fa', 7);
      p.shape(rect(-19, -56, 34, 12, 5), '#7fb8e8', 5);
      p.face(-2, -27, 0.85, 'mad');
    })],
  },
  mushroom: {
    // 毛毛蟲
    walk: [walker('#4f8f6a', (p) => {
      p.shape(ellipse(28, -16, 30, 30), '#6fc48a', 6);
      p.shape(ellipse(12, -20, 34, 36), '#8fdca0', 6);
      p.line(path('M-18-46L-23-59M-6-47L-3-60'), 5);
      p.shape(ellipse(-11, -27, 46, 46), '#a8ecb0', 7);
      p.face(-12, -26, 0.8, 'mad');
    })],
    // 夜蛾
    fly: [diver((p) => {
      [-1, 1].forEach((s) => { form(p, `M${s * 6}-32Q${s * 26}-66 ${s * 52}-50Q${s * 50}-24 ${s * 6}-18Z`, '#8f7fe0', 6); p.fill(ellipse(s * 34, -42, 14, 14), '#ffe27a'); });
      p.shape(ellipse(0, -24, 38, 44), '#e4dcff', 7);
      p.line(path('M-6-45Q-10-57-19-58M6-45Q10-57 19-58'), 5);
      p.face(0, -25, 0.68, 'mad');
    })],
  },
  toybox: {
    // 發條機器人
    walk: [walker('#5f6fb8', (p) => {
      p.line(path('M0-50V-60'), 5);
      p.shape(ellipse(0, -63, 11, 11), '#ff6f82', 4);
      p.shape(rect(-28, -50, 56, 50, 10), '#8fb8e8', 7);
      p.fill(rect(-22, -40, 44, 30, 7), '#eaf4ff');
      p.line(path('M28-26H40M40-36V-16'), 7);
      p.face(-1, -26, 0.8, 'mad');
    })],
    // 風箏
    fly: [diver((p) => {
      p.line(path('M20-14Q38-18 40-4Q48 4 56-6'), 5);
      form(p, 'M-40-28L-2-60L34-32L2 2Z', '#ffd36a', 7);
      p.fill(path('M-2-57L31-32L0-28Z'), '#ff8f9f');
      p.fill(path('M-37-28L0-28L2-1Z'), '#8fd3f7');
      p.fill(ellipse(-2, -29, 38, 28), '#fff8e4');
      p.face(-3, -30, 0.7, 'mad');
    })],
  },
  castle: {
    // 西洋棋士兵
    walk: [walker('#8f6a9c', (p) => {
      form(p, 'M-26 0Q-24-18-12-26H12Q24-18 26 0Q0 5-26 0Z', '#c9a8e0', 7);
      p.shape(ellipse(0, -40, 46, 42), '#dcc4f0', 7);
      p.shape(ellipse(0, -62, 13, 11), '#ffc93d', 4);
      p.face(-2, -39, 0.78, 'mad');
    })],
    // 小飛龍
    fly: [diver((p) => {
      [-1, 1].forEach((s) => form(p, `M${s * 10}-32L${s * 34}-62L${s * 54}-42L${s * 42}-36L${s * 40}-22L${s * 12}-16Z`, '#ff9fb4', 6));
      form(p, 'M-19-42L-22-60L-7-50ZM19-42L22-60L7-50Z', '#ffe08a', 5);
      p.shape(ellipse(0, -26, 52, 50), '#b06fd0', 7);
      p.fill(ellipse(0, -12, 34, 20), '#f0d4ff');
      p.face(0, -28, 0.82, 'mad');
    })],
  },
} satisfies Record<MapId, Partial<Record<ObstacleKind, Look[]>>>;
