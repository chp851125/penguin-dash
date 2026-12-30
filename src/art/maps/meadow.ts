import { ellipse, path, rect, star, type Pen } from '../Pen';
import { clouds, dots, enrich, eyes, feast, floater, flyer, form, ground, hanging, hills, mote, scenery, sky, standing, treat, wings, type MapArt } from './kit';

const petals = (p: Pen, x: number, y: number, r: number, color: string, heart: string, n = 10): void => {
  for (let i = 0; i < n; i++) p.at(x, y, (i / n) * Math.PI * 2, 1, () => p.fill(ellipse(0, -r * 0.72, r * 0.48, r * 0.76), color));
  p.fill(ellipse(x, y, r * 0.95, r * 0.95), heart);
};
const mill = (roof: string) => (p: Pen): void => {
  p.fill(path('M-34 6L-22-104H22L34 6Z'), '#fffaf0');
  p.fill(path('M-30-100Q0-146 30-100Z'), roof);
  p.fill(path('M-11 6V-18Q0-32 11-18V6Z'), roof);
  p.fill(ellipse(0, -62, 18, 20), '#bfe4f2');
  p.at(0, -104, 0.5, 1, () => { for (let i = 0; i < 4; i++) p.at(0, 0, (i * Math.PI) / 2, 1, () => { p.fill(rect(-3, -78, 6, 78, 2), '#b98a63'); p.fill(rect(3, -76, 18, 54, 3), '#ffffff'); }); });
  p.fill(ellipse(0, -104, 15, 15), '#ffcf3a');
};
const sunflower = (p: Pen): void => {
  p.fill(rect(-5, -84, 10, 88, 4), '#7fbf5f');
  p.fill(ellipse(-20, -34, 38, 18, 0.5), '#96d274');
  p.fill(ellipse(20, -48, 38, 18, -0.5), '#96d274');
  petals(p, 0, -104, 46, '#ffd45a', '#b57a48', 12);
  p.face(0, -104, 0.72);
};
const tulips = (a: string, b: string) => (p: Pen): void => [-40, -14, 14, 40].forEach((x, i) => {
  const h = i % 2 ? 46 : 36;
  p.fill(rect(x - 2.5, -h, 5, h + 4, 2), '#7fbf5f');
  p.fill(path(`M${x - 12} ${-h - 20}L${x - 5} ${-h - 11}L${x} ${-h - 22}L${x + 5} ${-h - 11}L${x + 12} ${-h - 20}Q${x + 15} ${-h + 5} ${x} ${-h + 5}Q${x - 15} ${-h + 5} ${x - 12} ${-h - 20}Z`), i % 2 ? a : b);
});
const fence = (p: Pen): void => {
  [-40, -14, 12, 38].forEach((x) => p.fill(path(`M${x - 8} 4V-36L${x}-46L${x + 8}-36V4Z`), '#fffaf0'));
  p.fill(rect(-54, -28, 108, 8, 3), '#fffaf0');
};
const stripes = (color: string) => (p: Pen): void => {
  for (let i = 0; i < 9; i++) p.fill(ellipse(-120 + i * 30, (i % 2) * 6, 30, 20), color);
};

/** 11 風車花田 */
export const meadowArt: MapArt = enrich({
  sky: sky('#7fd3ff', '#fff8d6', (p) => {
    p.fill(ellipse(770, 118, 150, 150), '#fff3b0', 0.5);
    p.fill(ellipse(770, 118, 98, 98), '#fff0a0');
    dots(p, '#ffffff', 0.35, 0.5, 16);
  }),
  layers: [
    clouds('#ffffff', '#e3f4ff'),
    hills('#c6eca8', '#aee08e', [[330, -50, 1, mill('#ff8f7a')], [860, -58, 0.85, mill('#7fb6f0')]]),
    { speed: 0.32, alpha: 0.86, art: scenery(230, [[110, 6, 1.1, sunflower], [330, 6, 0.9, sunflower], [540, 6, 1.15, sunflower], [760, 6, 0.95, sunflower], [980, 6, 1.1, sunflower], [1180, 6, 0.9, sunflower]]) },
  ],
  ground: ground({ top: '#8fd86a', shade: '#c4f2a0', base: '#c98f5c', spot: '#b0774a', bands: ['#ffe08a', '#a86f42'], deep: '#b87e4e', edge: 'tuft' }),
  pit: ['#8a6748', '#5b4230'],
  platform: { base: '#e0a868', top: '#ffd98a', dot: '#a8713e' },
  looks: {
    low: [
      // 稻草堆
      standing(88, 72, (p) => {
        form(p, 'M-40 0Q-44-30-22-44Q-14-62 0-60Q14-62 22-44Q44-30 40 0Q0 7-40 0Z', '#f4c75c', 8);
        p.line(path('M-28-14L-34-4M-20-44L-28-34M24-42L32-32M28-12L34-3M0-58V-48'), 4, '#cf9a34');
        p.face(0, -24, 1, 'mad');
      }),
      // 紅蘿蔔
      standing(76, 74, (p) => {
        [-16, 0, 16].forEach((x) => p.shape(ellipse(x, -58, 13, 28, x / 40), '#7fcf5f', 5));
        form(p, 'M-28-44Q0-60 28-44Q32-8 0 2Q-32-8-28-44Z', '#ff9a45', 8);
        p.line(path('M-24-36H-14M14-14H22M-18-8H-10'), 4, '#e07a28');
        p.face(0, -28, 0.95, 'mad');
      }),
      // 澆水壺
      standing(92, 70, (p) => {
        p.line(path('M26-42Q48-44 42-18Q38-8 26-10'), 13);
        p.line(path('M26-42Q48-44 42-18Q38-8 26-10'), 6, '#7cc6f2');
        form(p, 'M-24-26L-46-50L-38-58L-20-42Z', '#7cc6f2', 7);
        p.shape(rect(-28, -52, 56, 54, 12), '#8fd3f7', 8);
        p.fill(rect(-28, -44, 56, 8), '#ffffff', 0.7);
        p.face(0, -20, 0.95, 'mad');
      }, 0.95),
    ],
    tall: [
      // 大向日葵
      standing(82, 156, (p) => {
        p.shape(rect(-9, -100, 18, 102, 6), '#7fc45f', 7);
        form(p, 'M-8-30Q-40-54-42-28Q-34-12-8-18Z', '#96d274', 6);
        form(p, 'M8-44Q40-68 42-42Q34-26 8-32Z', '#96d274', 6);
        p.shape(star(0, -112, 12, 44, 33), '#ffcf3a', 8);
        p.shape(ellipse(0, -112, 48, 48), '#c08850', 5);
        p.face(0, -112, 0.85, 'mad');
      }),
      // 疊起來的牛奶桶
      standing(72, 152, (p) => {
        [0, -74].forEach((y, i) => {
          p.shape(path(`M-28 ${y}V${y - 42}Q-28 ${y - 54}-15 ${y - 58}V${y - 68}H15V${y - 58}Q28 ${y - 54} 28 ${y - 42}V${y}Q0 ${y + 5}-28 ${y}Z`), i ? '#dfeaf5' : '#cfdeee', 8);
          p.fill(rect(-28, y - 14, 56, 7), i ? '#ff9fb4' : '#8fd3f7');
        });
        p.face(0, -30, 0.9, 'mad');
        p.face(0, -104, 0.8, 'dizzy');
      }),
    ],
    hang: [
      // 花籃
      hanging('#c89a64', 46, (p) => {
        petals(p, -30, -24, 22, '#ff9fc0', '#ffe27a', 7);
        petals(p, 30, -24, 22, '#a8b8ff', '#ffe27a', 7);
        petals(p, 0, -34, 25, '#ffffff', '#ffcf3a', 8);
        form(p, 'M-48-12H48Q46 42 0 42Q-46 42-48-12Z', '#d99a5c', 9);
        p.line(path('M-40 4H40'), 4, '#b3753c', 0.6);
        p.face(0, 16, 1.05, 'mad');
      }),
      // 蜂巢
      hanging('#c89a64', 50, (p) => {
        form(p, 'M-22-46Q0-58 22-46Q48-30 48-4Q46 36 0 48Q-46 36-48-4Q-48-30-22-46Z', '#ffc34a', 9);
        p.line(path('M-38-24Q0-12 38-24M-44 24Q0 40 44 24'), 5, '#e0962a');
        p.face(0, 4, 1.15, 'mad');
      }),
    ],
    bob: [
      floater('#ffb3c9', wings('#fff0f5')),
      // 蝴蝶
      flyer((p) => {
        [-1, 1].forEach((s) => { form(p, `M${s * 6}-34Q${s * 22}-76 ${s * 46}-58Q${s * 48}-32 ${s * 6}-26Z`, '#a98bff', 6); form(p, `M${s * 6}-26Q${s * 42}-28 ${s * 34}-4Q${s * 16} 0 ${s * 6}-14Z`, '#cdbcff', 6); });
        p.shape(ellipse(0, -26, 30, 48), '#ffd95a', 6);
        p.face(0, -28, 0.6, 'mad');
      }),
    ],
    drop: [
      // 花盆
      standing(74, 78, (p) => {
        petals(p, 0, -62, 19, '#ff8fae', '#ffe27a', 7);
        p.shape(path('M-26-34H26L20 0Q0 5-20 0Z'), '#e08a5c');
        p.shape(rect(-32, -48, 64, 18, 6), '#f0a274', 7);
        p.face(0, -18, 0.72, 'mad');
      }),
    ],
  },
}, {
  treats: [
    // 雛菊餅乾
    treat((p) => { p.shape(star(0, 0, 8, 22, 16), '#ffffff', 6); p.fill(ellipse(0, 0, 21, 21), '#ffcf3a'); eyes(p, 0, 4); }),
    // 方糖蜂蜜
    treat((p) => { p.shape(rect(-16, -8, 32, 27, 8), '#ffc34a'); p.shape(rect(-18, -18, 36, 12, 5), '#fff3d6', 4); eyes(p, 6); }),
    // 草莓
    treat((p) => { form(p, 'M-17-8Q0-20 17-8Q18 10 0 20Q-18 10-17-8Z', '#ff5f78'); form(p, 'M-13-12L0-19L13-12L5-7L0-3L-5-7Z', '#7fcf5f', 4); eyes(p, 4); }),
    // 玉米
    treat((p) => p.at(0, 0, 0.35, 1, () => { p.shape(ellipse(0, -3, 22, 38), '#ffdc5c'); form(p, 'M-13-2Q-16 20 0 21Q16 20 13-2Q8 14 0 8Q-8 14-13-2Z', '#8fd36a', 4); eyes(p, -8, 5); })),
    // 牛奶瓶
    treat((p) => { p.shape(path('M-6-20H6V-10Q13-6 13 2V19Q0 23-13 19V2Q-13-6-6-10Z'), '#ffffff'); p.fill(rect(-10, 3, 20, 9, 2), '#8fd3f7'); p.shape(rect(-8, -23, 16, 7, 3), '#ff8fae', 4); }),
  ],
  // 野餐籃
  bigTreat: feast((p) => {
    p.line(path('M-26-8Q-24-40 0-40Q24-40 26-8'), 14);
    p.line(path('M-26-8Q-24-40 0-40Q24-40 26-8'), 7, '#e0a868');
    p.shape(ellipse(-14, -12, 26, 24), '#ff6f7a', 5);
    p.shape(ellipse(14, -12, 26, 22), '#f0b56a', 5);
    form(p, 'M-36-6H36L30 32Q0 36-30 32Z', '#dca05c', 7);
    p.fill(path('M-34-3H34L24 12L12-1L0 14L-12-1L-24 12Z'), '#ffffff', 0.9);
    p.face(0, 20, 0.75);
  }),
  ambient: ['#ffb3c9', '#ffe27a', '#ffffff'].map((color) => mote((p) => p.fill(ellipse(0, 0, 14, 8, 0.6), color))),
  far: [[260, -20, 1, stripes('#d8f2b8')], [300, -46, 0.8, stripes('#ffc9da')], [820, -24, 1, stripes('#ffe9a0')], [860, -50, 0.8, stripes('#d3c9ff')]],
  mid: [[200, -34, 1, tulips('#ff9fb8', '#ffd98a')], [470, -40, 0.9, tulips('#c0b0ff', '#ff9fb8')], [760, -34, 1, tulips('#ffd98a', '#ffb58a')], [1060, -38, 0.95, tulips('#ff9fb8', '#c0b0ff')]],
  road: [[80, 4, 0.8, fence], [270, 4, 0.75, tulips('#ff7f9f', '#ffcf5a')], [470, 4, 0.8, fence], [690, 4, 0.75, tulips('#a98bff', '#ff9fc0')], [880, 4, 0.8, fence], [1110, 4, 0.75, tulips('#ffcf5a', '#ff8f6a')]],
  looks: {},
});
