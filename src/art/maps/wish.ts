import { ellipse, path, rect, star, type Pen } from '../Pen';
import { diver, walker } from './enemies';
import { eyes, floater, flyer, form, hanging, sky, stars, standing, theme, wings } from './kit';

const tower = (wall: string, roof: string, h = 190) => (p: Pen): void => { p.fill(path(`M-34 6L-26-${h - 40}H26L34 6Z`), wall); p.fill(path(`M-42-${h - 44}Q-8-${h - 14} 0-${h + 26}Q8-${h - 14} 42-${h - 44}Z`), roof); p.fill(ellipse(0, -h - 30, 15, 15), '#fff0a8'); [40, 80, 118].filter((y) => y < h - 50).forEach((y) => p.fill(path(`M-9 ${-y + 14}V${-y}Q0 ${-y - 14} 9 ${-y}V${-y + 14}Z`), '#fff0a8')); };
const crescent = (p: Pen): void => { p.fill(rect(-3, -92, 6, 96), '#a8b0f0'); p.at(0, -124, 0.2, 1, () => p.fill(path('M22-44A48 48 0 1 0 22 44A38 38 0 0 1 22-44Z'), '#ffe9a0')); p.face(-12, -122, 0.75, 'sleep'); };
const stairs = (p: Pen): void => { [0, 1, 2, 3].forEach((i) => p.fill(rect(-80 + i * 34, -26 * (i + 1), 170 - i * 34, 26 * (i + 1) + 6, 5), i % 2 ? '#c4c0ff' : '#dcd8ff')); p.fill(ellipse(66, -124, 36, 36), '#fff0a8'); };
const present = (a: string, b: string) => (p: Pen): void => { p.fill(rect(-26, -40, 52, 44, 5), a); p.fill(rect(-30, -50, 60, 14, 4), a); p.fill(rect(-6, -50, 12, 54), b); p.fill(ellipse(-12, -57, 22, 14, 0.4), b); p.fill(ellipse(12, -57, 22, 14, -0.4), b); };
const lantern = (p: Pen): void => { p.fill(ellipse(0, -46, 62, 66), '#ffe08a', 0.3); p.fill(rect(-16, -66, 32, 42, 13), '#ffcf8a'); p.fill(rect(-3, -24, 6, 28), '#8f8ad0'); };
const gift = (p: Pen, y: number, w: number, h: number, a: string, b: string): void => { p.shape(rect(-w / 2, y - h, w, h, 6), a, 7); p.fill(rect(-w / 2 + 3, y - h + 3, 9, h - 6), b); p.fill(rect(w / 2 - 12, y - h + 3, 9, h - 6), b); };
const bow = (p: Pen, y: number, c: string): void => { p.shape(ellipse(-13, y, 24, 16, 0.4), c, 5); p.shape(ellipse(13, y, 24, 16, -0.4), c, 5); p.shape(ellipse(0, y + 1, 12, 12), c, 4); };

/** 30 星願之塔 */
export const wishArt = theme({
  sky: sky('#262f74', '#ffb4d8', (p) => { stars(p, 70); p.line(path('M60 260Q400 20 900 120'), 26, '#ffffff', 0.12); p.fill(ellipse(180, 110, 90, 90), '#fff0b8'); }),
  clouds: ['#a89cf0', '#9088dc'],
  hills: ['#8f86e0', '#7a72cc'],
  far: [tower('#9f9cec', '#c89cf0', 210), stairs], mid: [crescent, tower('#c0b4ff', '#ff9fcc')], near: [tower('#e4dcff', '#7f9cf5'), stairs, crescent], road: [lantern, present('#ff9fc0', '#fff0a8')],
  ground: { top: '#dcd4ff', shade: '#ffffff', base: '#7a6cc8', spot: '#6a5cb8', bands: ['#ffc0dc', '#4c4090'], deep: '#6e60bc', edge: 'drip' },
  pit: ['#4a4498', '#201c50'],
  platform: ['#8f84e0', '#ffe6a8', '#5f54b0'],
  looks: {
    low: [
      standing(74, 72, (p) => { gift(p, 0, 58, 48, '#ff8fb4', '#fff0a8'); bow(p, -54, '#ffe08a'); p.face(0, -23, 0.85, 'mad'); }),
      // 雪花水晶球
      standing(74, 70, (p) => { p.shape(ellipse(0, -38, 54, 54), '#d4f0ff'); p.fill(path('M-20-28Q0-40 20-28Q12-14 0-14Q-12-14-20-28Z'), '#ffffff'); p.shape(rect(-28, -14, 56, 16, 6), '#c08af0', 6); p.shine(-12, -52, 13, 7); p.face(0, -38, 0.8, 'mad'); }),
      // 抱枕月亮
      standing(80, 64, (p) => { form(p, 'M30-54A36 36 0 1 0 34-2A28 28 0 0 1 30-54Z', '#8fa4f5', 8); p.face(-11, -26, 0.75, 'mad'); }),
    ],
    tall: [
      // 大蠟燭
      standing(64, 164, (p) => { form(p, 'M0-162Q18-138 0-120Q-18-138 0-162Z', '#ffa040', 6); const b = rect(-24, -112, 48, 114, 8); p.shape(b, '#fff6ea', 8); p.clip(b, () => [-104, -72, -40, -8].forEach((y) => p.fill(path(`M-30 ${y}L30 ${y - 18}V${y - 6}L-30 ${y + 12}Z`), '#ff9fc4'))); p.fill(ellipse(0, -58, 40, 32), '#fff6ea'); p.face(0, -58, 0.85, 'mad'); }),
      standing(78, 158, (p) => { gift(p, 0, 66, 50, '#7f9cf5', '#fff0a8'); gift(p, -56, 54, 42, '#ff8fb4', '#ffffff'); gift(p, -104, 42, 32, '#8fe0c0', '#ffe08a'); bow(p, -140, '#ffd84a'); p.face(0, -24, 0.85, 'mad'); p.face(0, -76, 0.7, 'dizzy'); }),
    ],
    hang: [
      // 月亮吊飾
      hanging('#c8c0ff', 48, (p) => { form(p, 'M26-44A48 48 0 1 0 34 34A38 38 0 0 1 26-44Z', '#8fa4f5', 9); p.face(-16, 2, 0.95, 'mad'); }),
      // 星星風鈴：紅色生氣星
      hanging('#c8c0ff', 50, (p) => { p.shape(star(0, 0, 5, 56, 34), '#ff4d5e', 9); p.face(0, 2, 1, 'mad'); }),
    ],
    bob: [
      // 紙鶴
      flyer((p) => { form(p, 'M-6-24L-40-62L10-40Z', '#ffc0dc', 6); form(p, 'M6-24L40-62L-6-42Z', '#ff9fc4', 6); form(p, 'M-28-26L0-42L28-26L0-2Z', '#ffe0ee', 7); p.face(0, -26, 0.6, 'mad'); }),
      floater('#c0b0ff', wings('#fff0b8')),
    ],
    drop: [standing(72, 72, (p) => { gift(p, 0, 58, 48, '#8f9cf5', '#ffffff'); bow(p, -54, '#ff8fb4'); p.face(0, -23, 0.85, 'mad'); })],
    // 小巫師
    walk: [walker('#5f54b0', (p) => { p.shape(ellipse(0, -21, 52, 42), '#ffe3d0', 7); form(p, 'M-32-32Q-12-40 2-74Q6-78 10-70Q14-42 32-32Q0-24-32-32Z', '#6f64cc', 7); p.fill(ellipse(6, -50, 8, 8), '#ffe08a'); p.face(-3, -18, 0.75, 'mad'); })],
    // 夢境鯨魚
    fly: [diver((p) => { form(p, 'M22-26Q38-28 42-50Q56-42 52-26Q56-14 46-10Q34-8 22-14Z', '#7f9cf5', 6); p.shape(ellipse(-2, -25, 62, 46), '#8facff', 7); p.fill(ellipse(-6, -12, 42, 16), '#f0f4ff'); form(p, 'M-4-49Q-14-62-20-58M0-49Q8-64 15-59', '#d8f0ff', 5); p.face(-10, -28, 0.78, 'mad'); })],
  },
  treats: [
    (p) => { form(p, 'M10-20A21 21 0 1 0 14 17A17 17 0 0 1 10-20Z', '#ffe48a'); eyes(p, 1, 4, -8); },
    (p) => { p.shape(rect(-17, -8, 34, 27, 5), '#ff9fc4'); p.fill(rect(-3, -8, 6, 27), '#fff0a8'); p.shape(ellipse(-7, -13, 14, 9, 0.4), '#fff0a8', 4); p.shape(ellipse(7, -13, 14, 9, -0.4), '#fff0a8', 4); eyes(p, 5, 9); },
    (p) => { p.shape(ellipse(0, 0, 36, 36), '#b8a8ff'); p.fill(path('M-17-4Q0 6 17-4L18 3Q0 13-18 3Z'), '#ffd0e4'); eyes(p, -5, 5); },
    (p) => { form(p, 'M0-21L17-2L0 20L-17-2Z', '#8fe8f0'); p.fill(path('M0-17L-12-2L0-1Z'), '#ffffff', 0.7); eyes(p, 1, 5); },
    (p) => { form(p, 'M0 19Q-25 1-17-12Q-6-21 0-9Q6-21 17-12Q25 1 0 19Z', '#ffa8c8'); eyes(p, 0, 5); },
  ],
  big: (p) => { p.shape(ellipse(0, 28, 82, 15), '#ffffff', 6); p.shape(rect(-34, 0, 68, 28, 8), '#c4b4ff', 7); p.shape(rect(-23, -22, 46, 24, 7), '#ffc0dc', 6); p.fill(path('M-33 4H33Q30 14 22 6Q12 16 2 6Q-10 16-20 6Q-30 14-33 4Z'), '#ffffff'); [-11, 0, 11].forEach((x) => { p.shape(rect(x - 2.5, -36, 5, 14, 2), '#8fe0f0', 3); p.fill(ellipse(x, -40, 6, 9), '#ffb040'); }); p.face(0, 18, 0.6); },
  motes: [(p) => p.fill(star(0, 0, 4, 11, 3.5), '#fff4c0'), (p) => p.fill(ellipse(0, 0, 6, 6), '#ffd0e8'), (p) => p.fill(star(0, 0, 4, 8, 3), '#c8e4ff')],
});
