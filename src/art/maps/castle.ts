import { C, ellipse, path, rect, star, type Pen } from '../Pen';
import { clouds, enrich, eyes, feast, floater, flyer, form, ground, hanging, hills, mote, scenery, sky, stars, standing, treat, wings, type MapArt } from './kit';

const icing = (y: number, from: number, to: number): string => {
  let d = `M${from} ${y}`;
  for (let x = from; x < to; x += 14) d += `q7 13 14 0`;
  return d;
};
const tower = (wall: string, roof: string) => (p: Pen): void => {
  p.fill(rect(-28, -120, 56, 126, 3), wall);
  p.fill(path('M-40-114L0-186L40-114Z'), roof);
  p.line(path(icing(-112, -36, 34)), 5, C.white, 0.9);
  p.fill(path('M-10-60V-78Q-10-90 0-90Q10-90 10-78V-60Z'), '#ffe08a');
  p.fill(path('M0-206L22-197L0-188Z'), '#ff8fae');
  p.line(path('M0-206V-182'), 3, '#fff4e0');
};
const keep = (wall: string, roof: string) => (p: Pen): void => {
  [-86, 86].forEach((x) => p.at(x, 0, 0, 0.9, () => tower(wall, roof)(p)));
  p.fill(rect(-74, -84, 148, 90), wall);
  for (let x = -74; x < 74; x += 30) p.fill(rect(x, -98, 18, 16, 2), wall);
  p.fill(path('M-24 6V-30Q-24-54 0-54Q24-54 24-30V6Z'), '#7a4a3c');
  p.line(path('M-24-24H24M-8-52V6M8-52V6'), 3, '#c98f6a');
};
const candyTree = (a: string) => (p: Pen): void => {
  p.fill(rect(-6, -70, 12, 76, 3), C.white);
  p.line(path('M-5-8L5-16M-5-28L5-36M-5-48L5-56'), 4, '#ff7f8f');
  p.fill(ellipse(0, -104, 84, 84), a);
  p.line(path('M26-100C18-70-26-80-24-108C-20-134 20-130 16-104C12-90-8-94-6-106'), 7, C.white, 0.85);
};
const cane = (p: Pen): void => {
  const d = path('M0 4V-52Q0-72-16-72Q-30-72-30-58');
  p.line(d, 13, C.white);
  p.ctx.setLineDash([9, 13]);
  p.line(d, 10, '#ff6f82');
  p.ctx.setLineDash([]);
};
const banner = (color: string) => (p: Pen): void => {
  p.fill(rect(-3, -90, 6, 94, 2), '#c98f6a');
  p.fill(path('M-20-84H20V-34L0-46L-20-34Z'), color);
  p.fill(star(0, -64, 5, 11, 5), '#ffe08a');
};
const bush = (p: Pen): void => {
  [[-24, 40], [0, 52], [24, 40]].forEach(([x, r]) => p.fill(ellipse(x, -12, r, r), '#8fcf8a'));
  [[-22, -18], [2, -28], [22, -14]].forEach(([x, y]) => p.fill(ellipse(x, y, 9, 9), '#ff7f8f'));
};

/** 16 薑餅古堡 */
export const castleArt: MapArt = enrich({
  sky: sky('#6a5fc0', '#ffb8b0', (p) => {
    stars(p, 36);
    p.fill(ellipse(250, 130, 118, 118), '#fff0c0', 0.3);
    p.fill(ellipse(250, 130, 82, 82), '#fff4d0');
  }),
  layers: [
    clouds('#ffd9e0', '#e8b0c8', 0.75),
    hills('#c98fb8', '#b880ac', [[330, -56, 0.8, tower('#e0a888', '#a8608f')], [860, -56, 0.75, tower('#e0a888', '#a8608f')]]),
    { speed: 0.32, alpha: 0.88, art: scenery(240, [[120, 6, 1, candyTree('#ff9fb4')], [380, 6, 0.95, keep('#d9966a', '#8f5a9c')], [650, 6, 1.05, candyTree('#a8d8f0')], [910, 6, 1, tower('#d9966a', '#c0587f')], [1140, 6, 1, candyTree('#ffd08a')]]) },
  ],
  ground: ground({ top: '#fff4f0', shade: '#ffd6dc', base: '#c47f52', spot: '#a8663c', bands: ['#ffffff', '#8f5230'], deep: '#aa6a40', edge: 'drip' }),
  pit: ['#7a4668', '#45284a'],
  platform: { base: '#d9905c', top: '#fff4f0', dot: '#ff6f82' },
  looks: {
    low: [
      // 薑餅盾牌
      standing(80, 72, (p) => {
        form(p, 'M-32-60Q0-70 32-60V-28Q28-6 0 3Q-28-6-32-28Z', '#d9905c', 8);
        p.line(path('M-24-53Q0-61 24-53V-29Q20-13 0-6Q-20-13-24-29Z'), 4, C.white);
        p.face(0, -32, 0.95, 'mad');
      }),
      // 糖果砲
      standing(94, 70, (p) => {
        p.at(4, -34, -0.3, 1, () => { p.shape(rect(-42, -19, 68, 38, 15), '#6f6aa8', 8); p.shape(rect(-48, -22, 15, 44, 6), '#8f8ac8', 6); });
        p.shape(ellipse(16, -16, 38, 38), '#ffd36a', 7);
        p.fill(ellipse(16, -16, 13, 13), '#d9905c');
        p.face(-4, -40, 0.7, 'mad');
      }, 0.95),
      // 皇冠布丁
      standing(80, 72, (p) => {
        form(p, 'M-26-42H26L36 0Q0 6-36 0Z', '#ffe08a', 8);
        p.fill(path('M-26-42H26L30-26Q20-18 10-28Q0-16-10-28Q-20-18-30-26Z'), '#b8683c');
        form(p, 'M-18-44L-22-66L-9-55L0-70L9-55L22-66L18-44Z', '#ffc93d', 6);
        p.face(0, -13, 0.9, 'mad');
      }),
    ],
    tall: [
      // 騎士盔甲
      standing(74, 154, (p) => {
        [-13, 13].forEach((x) => p.shape(rect(x - 11, -40, 22, 40, 6), '#a8b4d4', 7));
        p.shape(path('M-29-84Q0-96 29-84L24-34Q0-26-24-34Z'), '#c4cee6', 8);
        p.fill(star(0, -58, 5, 13, 6), '#ff7f8f');
        form(p, 'M4-140Q8-160 30-152Q24-136 6-132Z', '#ff5f78', 6);
        p.shape(path('M-26-92V-116Q-26-142 0-142Q26-142 26-116V-92Q0-84-26-92Z'), '#d9e2f5', 8);
        p.fill(rect(-20, -121, 40, 24, 7), '#fff1e0');
        p.face(0, -109, 0.68, 'mad');
      }),
      // 蠟燭塔
      standing(72, 154, (p) => {
        p.shape(path('M-22 0V-116Q-22-122-14-122H14Q22-122 22-116V0Q0 5-22 0Z'), '#fff1e6', 8);
        p.fill(path('M-22-118H22V-88Q16-74 11-88Q4-98 0-80Q-6-66-11-86Q-18-96-22-84Z'), '#ff9fb4');
        p.line(path('M0-124V-130'), 5);
        form(p, 'M0-158Q15-140 8-130Q0-124-8-130Q-15-140 0-158Z', '#ffb02e', 6);
        p.face(0, -48, 0.9, 'mad');
      }),
    ],
    hang: [
      // 吊燈
      hanging('#e0b060', 46, (p) => {
        [-44, 0, 44].forEach((x) => { p.shape(rect(x - 7, -34, 14, 24, 3), '#fff4e4', 5); p.fill(ellipse(x, -40, 10, 15), '#ffb02e'); });
        form(p, 'M-56-12H56Q50 40 0 40Q-50 40-56-12Z', '#ffc93d', 9);
        p.face(0, 12, 1.15, 'mad');
      }, 74),
      // 薑餅人
      hanging('#e0b060', 52, (p) => {
        [-1, 1].forEach((s) => p.shape(ellipse(s * 38, 14, 34, 22, s * 0.3), '#d9905c', 7));
        [-14, 14].forEach((x) => p.shape(ellipse(x, 38, 24, 26), '#d9905c', 7));
        p.shape(ellipse(0, 20, 50, 42), '#d9905c', 7);
        p.shape(ellipse(0, -14, 70, 62), '#e0a06c', 8);
        [16, 29].forEach((y) => p.fill(ellipse(0, y + 6, 8, 8), '#ff6f82'));
        p.face(0, -10, 1.05, 'dizzy');
      }),
    ],
    bob: [
      floater('#ff9fb4', wings('#ffffff')),
      // 魔法書
      flyer((p) => {
        [-1, 1].forEach((s) => form(p, `M${s * 26}-44L${s * 52}-58L${s * 46}-36L${s * 50}-22L${s * 26}-20Z`, '#e8dcff', 5));
        p.shape(rect(-29, -56, 58, 52, 7), '#8f5ac0', 7);
        p.fill(rect(-22, -50, 44, 40, 4), '#fff4e0');
        p.shape(rect(-29, -56, 10, 52, 4), '#ffc93d', 4);
        p.face(4, -31, 0.75, 'mad');
      }),
    ],
    drop: [
      // 城牆磚
      standing(74, 68, (p) => {
        [-24, 0, 24].forEach((x) => p.shape(rect(x - 9, -66, 18, 18, 3), '#c98456', 6));
        p.shape(rect(-34, -54, 68, 56, 6), '#d9966a', 8);
        p.line(path('M-30-6H-14M12-6H30'), 4, C.white);
        p.face(0, -28, 1, 'mad');
      }),
      // 大鐵球
      standing(66, 66, (p) => {
        p.shape(star(0, -31, 8, 37, 25), '#6f6aa8', 6);
        p.shape(ellipse(0, -31, 50, 50), '#8580c0', 6);
        p.shine(-10, -44, 13, 7);
        p.face(0, -29, 0.88, 'mad');
      }),
    ],
  },
}, {
  treats: [
    // 薑餅人頭
    treat((p) => { p.shape(ellipse(0, 0, 38, 36), '#d9905c'); p.line(path('M-15-8Q-10-14-5-10T5-10T15-8'), 3.5, C.white); eyes(p, 1); }),
    // 寶石糖
    treat((p) => { form(p, 'M-19-6L-10-18H10L19-6L0 20Z', '#ff6f9f'); p.fill(path('M-9-16H1L-5-6H-16Z'), C.white, 0.6); eyes(p, -1, 5); }),
    // 小皇冠餅
    treat((p) => { form(p, 'M-19 14L-22-13L-9-3L0-19L9-3L22-13L19 14Z', '#ffc93d'); p.fill(rect(-17, 7, 34, 6, 2), '#ff7f8f'); eyes(p, 2); }),
    // 櫻桃塔
    treat((p) => { form(p, 'M-20-1H20L14 19H-14Z', '#e0a45c'); p.shape(ellipse(0, -4, 34, 15), '#fff4f0', 4); p.shape(ellipse(0, -14, 15, 15), '#ff4f68', 4); eyes(p, 9, 5); }),
    // 拐杖糖
    treat((p) => p.at(4, 0, 0.3, 1, () => { const d = path('M0 20V-8Q0-18-9-18Q-17-18-17-9'); p.line(d, 15); p.line(d, 9, C.white); p.line(path('M-4 14L4 8M-4 2L4-4M-8-14L-6-22'), 5, '#ff5f78'); })),
  ],
  // 城堡蛋糕
  bigTreat: feast((p) => {
    p.shape(rect(-36, 2, 72, 30, 6), '#d9905c', 7);
    [-26, 26].forEach((x) => { p.shape(rect(x - 11, -18, 22, 24, 3), '#e0a06c', 5); p.shape(path(`M${x - 14}-16L${x}-38L${x + 14}-16Z`), '#a98bff', 5); });
    p.shape(rect(-15, -12, 30, 18, 3), '#fff4f0', 5);
    p.shape(path('M-18-10L0-40L18-10Z'), '#ff8fae', 5);
    p.line(path(icing(4, -34, 32)), 4, C.white);
    p.face(0, 21, 0.75);
  }),
  ambient: [mote((p) => p.fill(star(0, 0, 4, 12, 4), '#fff0b0')), mote((p) => p.fill(ellipse(0, 0, 9, 9), '#ffffff')), mote((p) => p.fill(path('M0-10L8 0L0 10L-8 0Z'), '#ffb0c8'))],
  far: [[240, -20, 1.05, keep('#a884c0', '#8a6ab0')], [640, -20, 0.85, keep('#b08cc4', '#9070b4')], [1050, -20, 1.1, keep('#a884c0', '#8a6ab0')]],
  mid: [[180, -26, 0.8, tower('#d0a0a0', '#a87098')], [430, -22, 0.75, candyTree('#e8a8d0')], [700, -26, 0.85, tower('#d0a0a0', '#a87098')], [960, -22, 0.75, candyTree('#c0b0f0')], [1190, -26, 0.8, tower('#d0a0a0', '#a87098')]],
  road: [[80, 4, 0.95, cane], [240, 4, 0.8, bush], [420, 4, 0.85, banner('#a98bff')], [610, 4, 0.95, cane], [790, 4, 0.8, bush], [970, 4, 0.85, banner('#ff7f9a')], [1160, 4, 0.95, cane]],
  looks: {},
});
