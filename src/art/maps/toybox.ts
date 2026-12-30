import { C, ellipse, path, rect, star, type Pen } from '../Pen';
import { clouds, enrich, eyes, feast, floater, flyer, form, ground, hanging, mote, scenery, sky, standing, treat, wings, type MapArt } from './kit';

const gear = (p: Pen, x: number, y: number, r: number, color: string, hole: string): void => {
  for (let i = 0; i < 8; i++) p.at(x, y, (i * Math.PI) / 4, 1, () => p.fill(rect(-r * 0.2, -r * 1.22, r * 0.4, r * 0.5, 3), color));
  p.fill(ellipse(x, y, r * 2, r * 2), color);
  p.fill(ellipse(x, y, r * 0.9, r * 0.9), hole);
};
const gears = (a: string, b: string) => (p: Pen): void => {
  gear(p, -40, -120, 62, a, '#f2ecff');
  gear(p, 62, -66, 42, b, '#f2ecff');
};
const factory = (wall: string, roof: string) => (p: Pen): void => {
  [[-60, 150], [-28, 124]].forEach(([x, h]) => { p.fill(rect(x - 11, -h, 22, h, 4), roof); p.fill(rect(x - 14, -h, 28, 11, 4), C.white, 0.8); p.fill(ellipse(x + 12, -h - 20, 36, 26), C.white, 0.7); });
  p.fill(rect(-84, -78, 168, 84, 6), wall);
  p.fill(path('M-6-76V-104L28-76V-104L62-76V-104L86-76Z'), roof);
  [-62, -22, 18, 56].forEach((x) => p.fill(rect(x - 11, -56, 24, 26, 5), '#fff3b0'));
  p.face(0, -14, 0.8, 'sleep');
};
const bear = (color: string, light: string) => (p: Pen): void => {
  [-26, 26].forEach((x) => { p.fill(ellipse(x, -126, 32, 32), color); p.fill(ellipse(x, -126, 17, 17), light); p.fill(ellipse(x, -6, 40, 30), color); });
  p.fill(ellipse(0, -40, 84, 84), color);
  p.fill(ellipse(0, -36, 52, 52), light);
  p.fill(ellipse(0, -98, 80, 70), color);
  p.face(0, -96, 0.95);
  p.fill(path('M0-62L-24-74V-50ZM0-62L24-74V-50Z'), '#ff7f9a');
};
const blocks = (p: Pen): void => ([[-34, 0, '#ff8f9f'], [8, 0, '#7fc4f0'], [-14, -42, '#ffd36a']] as const).forEach(([x, y, c]) => {
  p.fill(rect(x - 20, y - 40, 40, 42, 6), c);
  p.fill(rect(x - 13, y - 33, 26, 28, 4), C.white, 0.6);
  p.fill(star(x, y - 19, 5, 10, 5), c);
});
const rails = (p: Pen): void => {
  [-60, -30, 0, 30, 60].forEach((x) => p.fill(rect(x - 5, -5, 10, 11, 2), '#b98a63'));
  p.fill(rect(-76, -10, 152, 6, 2), '#9aa6c8');
};
const present = (box: string, ribbon: string) => (p: Pen): void => {
  p.fill(rect(-24, -38, 48, 42, 5), box);
  p.fill(rect(-28, -46, 56, 13, 4), box);
  p.fill(rect(-5, -46, 10, 50), ribbon);
  p.fill(ellipse(-11, -52, 22, 13, 0.4), ribbon);
  p.fill(ellipse(11, -52, 22, 13, -0.4), ribbon);
};

/** 15 玩具工廠 */
export const toyboxArt: MapArt = enrich({
  sky: sky('#c4b0f5', '#ffe9f2', (p) => {
    for (let i = 0; i < 40; i++) p.fill(ellipse((i % 8) * 128 + (Math.floor(i / 8) % 2) * 64 + 20, 30 + Math.floor(i / 8) * 84, 18, 18), C.white, 0.28);
  }),
  layers: [
    clouds('#ffffff', '#efe4ff', 0.9),
    { speed: 0.14, alpha: 0.9, art: scenery(200, [[150, 6, 1, factory('#d9c9f7', '#b39fe8')], [480, 6, 0.85, factory('#f7cfe0', '#e8a0c0')], [820, 6, 1.05, factory('#c9e0f7', '#9fc0e8')], [1130, 6, 0.85, factory('#d9c9f7', '#b39fe8')]]) },
    { speed: 0.32, alpha: 0.88, art: scenery(230, [[130, 6, 1.05, bear('#e0a878', '#ffe0c0')], [400, 6, 1.15, blocks], [660, 6, 1, bear('#f0a0b8', '#ffe0ea')], [920, 6, 1.1, blocks], [1160, 6, 1.05, bear('#9fb8e8', '#e4eeff')]]) },
  ],
  ground: ground({ top: '#ffd36a', shade: '#fff0b0', base: '#7f8fe0', spot: '#6a78cc', bands: ['#ff8f9f', '#ffffff'], deep: '#6572c4', edge: 'brick' }),
  pit: ['#5f5aa8', '#38346f'],
  platform: { base: '#ff8f9f', top: '#ffc9d0', dot: '#ffffff' },
  looks: {
    low: [
      // 發條車
      standing(96, 66, (p) => {
        form(p, 'M-40-12V-30Q-40-36-32-36H-22L-14-56H18L26-36H34Q42-36 42-28V-12Z', '#ff6f82', 8);
        p.fill(path('M-15-37L-9-50H14L19-37Z'), '#d6f2ff');
        [-22, 24].forEach((x) => { p.shape(ellipse(x, -9, 25, 25), '#4a4f8f', 6); p.fill(ellipse(x, -9, 10, 10), '#ffd36a'); });
        p.face(1, -24, 0.68, 'mad');
      }, 0.95),
      // 積木
      standing(78, 70, (p) => {
        [-15, 15].forEach((x) => p.shape(rect(x - 11, -64, 22, 16, 5), '#6fb8f0', 6));
        p.shape(rect(-34, -54, 68, 56, 8), '#6fb8f0', 8);
        p.fill(rect(-34, -46, 68, 6), C.white, 0.4);
        p.face(0, -24, 1.05, 'mad');
      }),
      // 陀螺
      standing(82, 70, (p) => {
        p.shape(rect(-6, -66, 12, 22, 5), '#ffd36a', 6);
        form(p, 'M-38-42Q0-56 38-42Q34-16 0 2Q-34-16-38-42Z', '#8fdc9a', 8);
        p.line(path('M-36-38Q0-24 36-38'), 6, '#ff8f9f');
        p.face(0, -22, 0.8, 'mad');
      }),
    ],
    tall: [
      // 玩具兵
      standing(66, 156, (p) => {
        [-12, 12].forEach((x) => p.shape(rect(x - 11, -28, 22, 28, 5), '#4a5fa8', 6));
        p.shape(rect(-26, -78, 52, 54, 11), '#ff5f6f', 8);
        p.line(path('M-24-72L24-34'), 6, C.white);
        p.shape(ellipse(0, -94, 46, 42), '#ffe0c4', 7);
        p.shape(rect(-22, -152, 44, 46, 10), '#3d3f78', 7);
        p.fill(rect(-22, -114, 44, 7), '#ffd36a');
        p.face(0, -92, 0.78, 'mad');
      }),
      // 疊疊樂圈圈
      standing(82, 152, (p) => {
        ([[0, 78, '#ff7f8f'], [-28, 70, '#ffb35c'], [-56, 62, '#ffdf6a'], [-84, 54, '#8fdc9a'], [-112, 46, '#7fb8f5']] as const).forEach(([y, w, c]) => p.shape(rect(-w / 2, y - 29, w, 30, 14), c, 7));
        p.shape(ellipse(0, -147, 22, 20), '#c79bff', 6);
        p.face(0, -56, 0.9, 'mad');
      }),
    ],
    hang: [
      // 夾娃娃機爪子
      hanging('#9aa6c8', 50, (p) => {
        p.line(path('M-24-6Q-58 14-34 42M24-6Q58 14 34 42M0 8V38'), 15);
        p.line(path('M-24-6Q-58 14-34 42M24-6Q58 14 34 42M0 8V38'), 7, '#c4cde4');
        p.shape(ellipse(0, -10, 78, 62), '#b9c4e0', 9);
        p.shape(rect(-20, -50, 40, 15, 5), '#ffd36a', 6);
        p.face(0, -6, 1.1, 'mad');
      }),
      // 布偶兔
      hanging('#ffb3c9', 48, (p) => {
        [-1, 1].forEach((s) => { p.shape(ellipse(s * 20, -36, 22, 46, s * 0.35), '#fff4f8', 7); p.fill(ellipse(s * 20, -34, 10, 30, s * 0.35), '#ffb3c9'); });
        p.shape(ellipse(0, 8, 88, 74), '#fff4f8', 9);
        p.line(path('M20-22L34-10M34-22L20-10'), 4, '#ff7f9a');
        p.face(0, 10, 1.15, 'dizzy');
      }),
    ],
    bob: [
      floater('#ffb35c', wings('#fff3d0')),
      // 小飛機
      flyer((p) => {
        form(p, 'M22-34L44-56V-22Z', '#ffd36a', 6);
        p.shape(ellipse(0, -26, 66, 40), '#ff7f8f', 7);
        p.shape(rect(-14, -18, 38, 12, 6), '#ffd36a', 5);
        p.line(path('M-36-46V-6'), 8);
        p.line(path('M-36-46V-6'), 3, '#c4cde4');
        p.face(-9, -29, 0.68, 'mad');
      }),
    ],
    drop: [
      // 骰子
      standing(70, 70, (p) => p.at(0, -31, 0.16, 1, () => {
        p.shape(rect(-29, -29, 58, 58, 13), '#ffffff', 8);
        [[-19, -19], [19, -19], [-19, 19], [19, 19]].forEach(([x, y]) => p.fill(ellipse(x, y, 9, 9), '#ff6f82'));
        p.face(0, 0, 0.85, 'mad');
      })),
      // 禮物盒
      standing(74, 76, (p) => {
        [-1, 1].forEach((s) => p.shape(ellipse(s * 13, -62, 26, 16, -s * 0.4), '#ffd36a', 5));
        p.shape(rect(-29, -46, 58, 48, 6), '#a98bff', 8);
        p.shape(rect(-34, -56, 68, 16, 5), '#c4aeff', 7);
        p.fill(rect(-5, -53, 10, 53), '#ffd36a');
        p.face(0, -20, 0.95, 'mad');
      }),
    ],
  },
}, {
  treats: [
    // 彩色鈕扣糖
    treat((p) => { p.shape(ellipse(0, 0, 38, 38), '#ff8f9f'); p.line(ellipse(0, 0, 27, 27), 3, C.white, 0.8); eyes(p, -1, 5); }),
    // 棒棒糖
    treat((p) => { p.line(path('M0 8V26'), 7); p.line(path('M0 8V26'), 3, C.white); p.shape(ellipse(0, -5, 34, 34), '#8fd3f7'); p.line(path('M10-3C6 9-11 6-10-6C-8-17 8-15 6-5C4 1-4 0-3-5'), 4, C.white); }),
    // 小熊軟糖
    treat((p) => { [-9, 9].forEach((x) => p.shape(ellipse(x, -16, 12, 12), '#ffb35c', 4)); p.shape(rect(-13, -4, 26, 25, 10), '#ffb35c'); p.shape(ellipse(0, -8, 28, 25), '#ffc87f', 4); eyes(p, -8, 5); }),
    // 星星糖
    treat((p) => { p.shape(star(0, 0, 5, 23, 14), '#c4aeff', 6); eyes(p, 0, 5); }),
    // 爆米花杯
    treat((p) => { [[-9, -11], [3, -16], [11, -9]].forEach(([x, y]) => p.shape(ellipse(x, y, 17, 15), '#fff3c4', 4)); form(p, 'M-17-6H17L12 20H-12Z', '#ff7f8f'); p.fill(path('M-5-4H5L4 18H-4Z'), C.white); }),
  ],
  // 驚喜蛋糕盒
  bigTreat: feast((p) => {
    p.shape(rect(-34, 2, 68, 30, 8), '#ffc9d8', 7);
    p.shape(rect(-25, -20, 50, 24, 8), '#ffffff', 6);
    p.fill(path('M-25-12Q-17 0-9-10Q0 2 9-10Q17 0 25-12V-18H-25Z'), '#8fd3f7');
    p.shape(rect(-4, -38, 8, 18, 3), '#ffd36a', 4);
    p.fill(ellipse(0, -42, 8, 12), '#ff9a3c');
    p.face(0, 18, 0.9);
  }),
  ambient: ['#ff8f9f', '#ffd36a', '#8fd3f7', '#8fdc9a'].map((color) => mote((p) => p.fill(rect(-6, -4, 12, 8, 2), color))),
  far: [[230, -20, 1.1, gears('#d3c2f5', '#f5c9dc')], [560, -30, 0.85, gears('#f5d3c0', '#d3c2f5')], [900, -20, 1.15, gears('#c5d6f5', '#d3c2f5')], [1190, -30, 0.8, gears('#f5c9dc', '#c5d6f5')]],
  mid: [[180, -18, 0.9, present('#ffb0c0', '#ffffff')], [440, -18, 1.1, present('#a8d0f5', '#ffe08a')], [720, -18, 0.95, present('#c9b5f7', '#ffffff')], [980, -18, 1.15, present('#ffd9a0', '#ff8f9f')], [1210, -18, 0.9, present('#b5e8c0', '#ffffff')]],
  road: [[110, 4, 0.9, rails], [320, 4, 0.75, present('#ff7f9a', '#ffe08a')], [530, 4, 0.9, rails], [740, 4, 0.6, blocks], [960, 4, 0.9, rails], [1160, 4, 0.75, present('#6fb8f0', '#ffffff')]],
  looks: {},
});
