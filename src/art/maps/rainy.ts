import { ellipse, path, rect, type Pen } from '../Pen';
import { diver, walker } from './enemies';
import { cloud, eyes, floater, flyer, form, hanging, sky, standing, theme, wings } from './kit';

const house = (wall: string, roof: string) => (p: Pen): void => {
  p.fill(rect(-46, -120, 92, 126, 4), wall);
  p.fill(path('M-60-114L0-178L60-114Z'), roof);
  [[-22, -92], [22, -92], [22, -44]].forEach(([x, y]) => p.fill(rect(x - 12, y - 12, 24, 28, 5), '#fff0a8'));
  p.fill(rect(-34, -46, 26, 52, 8), roof);
};
const brolly = (a: string, b: string, k = 1) => (p: Pen): void => p.at(0, 0, 0, k, () => {
  p.line(path('M0-96V-8Q0 8-14 4'), 7, '#a8866a');
  const top = path('M-66-78Q-60-146 0-148Q60-146 66-78Q52-92 38-78Q20-94 0-78Q-20-94-38-78Q-52-92-66-78Z');
  p.fill(top, a);
  p.clip(top, () => p.fill(path('M-26-70Q-26-120 0-150Q26-120 26-70Z'), b));
});
const street = (p: Pen): void => { p.fill(rect(-4, -84, 8, 88, 3), '#6f7fa0'); p.fill(ellipse(0, -88, 60, 50), '#fff0a0', 0.35); p.fill(path('M-13-76L-18-102H18L13-76Z'), '#ffe88a'); p.fill(path('M-22-102L0-118L22-102Z'), '#6f7fa0'); };
const bush = (p: Pen): void => { [[-24, -14, 44], [22, -14, 46], [0, -26, 48]].forEach(([x, y, d]) => p.fill(ellipse(x, y, d, d * 0.86), '#7fb8a0')); [[-22, -20, '#a8b8ff'], [2, -34, '#d0b0ff'], [24, -18, '#a8b8ff']].forEach(([x, y, c]) => p.fill(ellipse(Number(x), Number(y), 17, 15), String(c))); };
const drop = 'M0-66Q34-30 28-14Q22 3 0 3Q-22 3-28-14Q-34-30 0-66Z';

/** 22 雨傘小鎮 */
export const rainyArt = theme({
  sky: sky('#8ba6cc', '#e4eef6', (p) => { for (let i = 0; i < 46; i++) p.line(path(`M${(i * 137) % 960} ${(i * 71) % 400}l-6 24`), 3, '#ffffff', 0.4); }),
  clouds: ['#c9d6e8', '#b0c0d8'],
  hills: ['#a9c0d8', '#8fabc8'],
  far: [house('#c4d0e4', '#93a4c8'), house('#d4cce4', '#a898c4')], mid: [house('#ffe0c0', '#e8907a'), brolly('#ffa8a8', '#ffe0d8', 1.1)], near: [brolly('#ffd76a', '#fff2c0', 1.1), house('#d8f0e4', '#6fb0a0'), brolly('#8fc0f5', '#d8ecff')], road: [street, bush],
  ground: { top: '#a8bcd8', shade: '#d4e2f2', base: '#7f90b0', spot: '#6f80a0', bands: ['#d8e6f5', '#5f6f90'], deep: '#74859f', edge: 'brick' },
  pit: ['#6fa8d8', '#3a5f94'],
  platform: ['#8f7fb8', '#ffd9a0', '#6a5c90'],
  looks: {
    low: [
      // 雨鞋
      standing(82, 70, (p) => { form(p, 'M-12-62H28V-2H-34Q-42-26-16-28Z', '#ffc93d', 8); p.fill(rect(-12, -60, 40, 11, 4), '#fff2b0'); p.shape(rect(-38, -8, 68, 11, 5), '#e09a20', 5); p.face(4, -30, 0.75, 'mad'); }),
      // 青蛙
      standing(80, 62, (p) => { [-17, 17].forEach((x) => p.shape(ellipse(x, -48, 24, 24), '#8fd87a', 6)); p.shape(ellipse(0, -23, 66, 50), '#8fd87a'); p.fill(ellipse(0, -12, 44, 24), '#e8ffd0'); [-17, 17].forEach((x) => p.fill(ellipse(x, -48, 8, 11), '#2c2f63')); p.line(path('M-27-60L-10-54M27-60L10-54M-12-18Q0-26 12-18'), 5); }),
      // 郵筒
      standing(66, 74, (p) => { form(p, 'M-24 0V-46Q-24-68 0-68Q24-68 24-46V0Z', '#ff6b6b', 8); p.fill(rect(-15, -54, 30, 7, 3), '#7a2f45'); p.face(0, -28, 0.85, 'mad'); }),
    ],
    tall: [
      // 收起來的雨傘
      standing(66, 160, (p) => { p.line(path('M0-24V-4Q0 10 14 6'), 8); form(p, 'M0-150Q18-130 26-52Q12-28 0-28Q-12-28-26-52Q-18-130 0-150Z', '#6fa8f0', 8); p.line(path('M0-144Q-8-90-8-34M0-144Q10-90 10-34'), 4, '#3f78c8'); p.face(0, -66, 0.8, 'mad'); }),
      // 消防栓塔
      standing(78, 150, (p) => { p.shape(rect(-24, -88, 48, 90, 8), '#ff7f6a', 8); [-34, 34].forEach((x) => p.shape(ellipse(x, -62, 18, 24), '#ffd76a', 6)); form(p, 'M-28-88Q-26-124 0-126Q26-124 28-88Z', '#ff7f6a', 7); p.shape(rect(-9, -142, 18, 18, 5), '#ffd76a', 6); p.face(0, -52, 0.95, 'mad'); }),
    ],
    hang: [
      hanging('#a8b8d0', 46, (p) => { p.line(path('M-46 14Q-52-22-22-20Q-14-50 14-40Q34-40 36-18Q58-14 48 14Q0 30-46 14Z'), 10); p.fill(path('M-46 14Q-52-22-22-20Q-14-50 14-40Q34-40 36-18Q58-14 48 14Q0 30-46 14Z'), '#8f9fc4'); [-24, 0, 24].forEach((x) => form(p, `M${x} 22Q${x + 10} 36 ${x} 44Q${x - 10} 36 ${x} 22Z`, '#7fc8f5', 4)); p.face(0, -4, 1.1, 'mad'); }),
      // 濕衣服
      hanging('#a8b8d0', 48, (p) => { form(p, 'M-26-42Q0-28 26-42L54-18L38 2L30-6V46H-30V-6L-38 2L-54-18Z', '#ffa8c0', 9); [-14, 10, 28].forEach((y) => p.fill(rect(-27, y, 54, 8), '#fff0f4')); p.fill(ellipse(0, 10, 46, 36), '#ffa8c0'); p.face(0, 10, 0.95, 'mad'); }),
    ],
    bob: [
      // 雨傘水母
      flyer((p) => { [-14, 0, 14].forEach((x) => p.line(path(`M${x}-20Q${x + 5}-10 ${x} 2`), 7, '#7f90d8')); form(p, 'M-34-24Q-32-62 0-62Q32-62 34-24Q17-34 0-24Q-17-34-34-24Z', '#a8b8ff', 7); p.face(0, -40, 0.75, 'mad'); }),
      floater('#8fd0f8', wings('#ffffff')),
    ],
    drop: [standing(70, 76, (p) => { form(p, drop, '#6fb8f0', 8); p.shine(-10, -36, 10, 16, 0.3); p.face(0, -18, 0.85, 'mad'); })],
    // 蝸牛
    walk: [walker('#e8c08a', (p) => { form(p, 'M-34-2Q-40-34-24-34Q-12-32-14-14H34Q38-2 30 0Z', '#ffe0ac', 7); p.line(path('M-30-32L-36-46M-22-33L-20-48'), 5); p.shape(ellipse(10, -30, 48, 46), '#ff9f8a', 7); p.line(path('M10-30A8 8 0 1 1 20-34A17 17 0 1 1-6-36'), 4, '#d9604f'); p.face(-19, -18, 0.5, 'mad'); })],
    // 傘怪
    fly: [diver((p) => { form(p, 'M-42-18Q-38-60 0-62Q38-60 42-18Q28-28 14-18Q0-28-14-18Q-28-28-42-18Z', '#b48af0', 7); p.line(path('M0-20V0'), 9); p.line(path('M0-20V-2'), 4, '#ffe0ac'); p.face(-2, -38, 0.85, 'mad'); })],
  },
  treats: [
    (p) => { p.at(0, 20, 0, 0.6, () => form(p, drop, '#8fd0f8', 8)); eyes(p, 5, 5); },
    (p) => { form(p, 'M-21 4Q-18-18 0-18Q18-18 21 4Q10-2 0 4Q-10-2-21 4Z', '#ff9f9f'); p.line(path('M0 4V16Q0 21 6 19'), 4); eyes(p, -6, 5); },
    (p) => { p.shape(rect(-17, -10, 30, 28, 6), '#fffaf0'); p.line(path('M14-3Q24 3 14 11'), 5); p.fill(ellipse(-2, -9, 24, 7), '#a8683c'); eyes(p, 4, 5, -2); },
    (p) => { p.shape(ellipse(0, 1, 38, 32), '#c8b0ff'); p.fill(ellipse(-3, -5, 18, 8), '#ffffff', 0.6); eyes(p, 4); },
    (p) => { p.shape(ellipse(0, 4, 40, 24), '#ffe0ac'); p.shape(ellipse(0, -5, 28, 24), '#8fd87a', 4); eyes(p, -4, 5); },
  ],
  big: (p) => { form(p, 'M-32-8H24V20Q22 32 0 32H-10Q-32 32-32 20Z', '#ffd76a', 7); p.line(path('M26 0Q44 6 26 20'), 8); p.at(-4, -14, 0, 0.42, () => cloud('#ffffff', '#ffe8f0', null)(p)); p.line(path('M-26-2Q-4 6 18-2'), 5, '#fff6dc'); p.face(-4, 14, 0.75); },
  motes: [(p) => p.fill(path('M0-11Q6-2 0 5Q-6-2 0-11Z'), '#a8dcff'), (p) => p.fill(path('M0-9Q5-2 0 4Q-5-2 0-9Z'), '#ffffff'), (p) => p.fill(path('M0-9Q5-2 0 4Q-5-2 0-9Z'), '#8fc8f5')],
});
