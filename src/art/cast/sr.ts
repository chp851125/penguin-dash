import type { CastId } from '../../core/roster';
import { C, ellipse, path, rect, star } from '../Pen';
import { ball, blob, box, brim, buddy, cap, cut, DOME, fluff, spots, stem, stroke } from '../petKit';
import type { CastArt } from './index';

const NOTE = 'M-4 14V-16L16-21V8';

export const SR_ART = {
  pilot: {
    body: '#4a6a9c', scarf: '#fff6e4',
    // 皮革飛行帽與護目鏡
    hat: (p) => {
      cap(p, 'M-96-34C-108-108-56-142 0-142C56-142 108-108 96-34L78-40Q80-60 70-68Q0-90-70-68Q-80-60-78-40Z', '#a8683c', () => {
        stroke(p, 'M0-146V-70', 6, '#7d4826');
        stroke(p, 'M-62-128Q-44-100-48-74M62-128Q44-100 48-74', 4, '#7d4826');
      });
      stroke(p, 'M-98-86Q0-116 98-86', 18);
      stroke(p, 'M-98-86Q0-116 98-86', 10, '#5b3520');
      [-1, 1].forEach((s) => {
        ball(p, s * 36, -98, 62, 48, '#ffd24a', 8);
        ball(p, s * 36, -98, 44, 32, '#a9e6ff', 5);
        p.shine(s * 36 - 9, -104, 15, 7);
      });
    },
    emblem: (p) => p.at(0, 0, -0.18, 1, () => {
      box(p, -23, -13, 46, 26, 4, '#fffaf0', 6);
      p.fill(rect(-23, -13, 46, 8, 3), '#5fb8f5');
      stroke(p, 'M10-3V11', 2.5, '#c9d2de');
      p.fill(path('M-17 5L-8 2L-10-4L-6-4L0 1L5 0Q8 2 4 4L-14 8Z'), '#ff7a59');
    }),
    pet: buddy({
      limb: ['#8fb8dc', '#dcefff'],
      body: (p, step) => p.at(0, step * 2, 0, 1, () => {
        cut(p, 'M-50-34L50-62L20-6L4-24Z', '#ffffff', 6);
        p.fill(path('M-46-34L46-59L4-26Z'), '#e4f2ff');
        cut(p, 'M4-24L48-61L6-6L-6-22Z', '#b9dcf6', 4);
        cut(p, 'M-34-34Q-34-64 0-66Q34-66 36-36Q30-8 2-8Q-30-8-34-34Z', '#ffffff', 6);
        stroke(p, 'M2-64L-8-50M2-64L14-52', 4, '#a8cdea');
      }),
      face: [6, -34, 0.84],
    }),
    ride: (p) => {
      cut(p, 'M-84 6L-104-24L-82-22L-62 2Z', '#ff7a59', 8);
      cut(p, 'M-88 4C-60-8 40-14 78 2C100 12 92 34 62 38C10 46-60 36-88 4Z', '#fdfeff', 8);
      stroke(p, 'M-70 12Q0 30 84 18', 6, '#ff7a59');
      cut(p, 'M-24 18L22 16L-12 48L-38 46Z', '#5fb8f5', 7);
      ball(p, 90, 14, 14, 18, '#ffd24a', 6);
      stroke(p, 'M96-14V42', 5, '#7a85a8');
    },
  },
  magician: {
    body: '#5a3d7e', scarf: '#ffffff',
    // 高禮帽，帽口撲克牌與星星飛出
    hat: (p) => {
      p.at(-44, -138, -0.4, 1, () => { box(p, -13, -24, 28, 38, 4, '#fffef8', 6); p.fill(path('M1 6C-14-6-6-18 1-10C8-18 16-6 1 6Z'), '#f0405e'); });
      p.at(48, -138, 0.35, 1, () => { box(p, -13, -24, 28, 38, 4, '#fffef8', 6); p.fill(path('M1-18L10-6L1 6L-8-6Z'), '#f0405e'); });
      cap(p, 'M-70-58L-82-138Q0-156 82-138L70-58Q0-78-70-58Z', '#3b3056', () => {
        p.fill(rect(-100, -92, 200, 24), '#f0405e');
        p.fill(ellipse(-48, -112, 16, 60, 0.1), '#6a5a94', 0.7);
      });
      cut(p, 'M-116-46Q-104-68-80-66Q0-88 80-66Q104-68 116-46Q0-72-116-46Z', '#4d3f70', 9);
      p.shape(star(0, -100, 5, 20, 10), C.yellow, 6);
    },
    emblem: (p) => p.at(0, 0, 0.18, 1, () => {
      box(p, -15, -21, 30, 42, 5, '#fffef8', 6);
      p.fill(path('M0 11C-17-3-9-15 0-6C9-15 17-3 0 11Z'), '#f0405e');
      spots(p, [[-10, -15], [10, 15]], 4, 5, '#f0405e');
    }),
    pet: buddy({
      limb: ['#4d3f70', '#8a78c4'],
      body: (p) => {
        cut(p, 'M-26-48L-32-8Q2 2 36-8L30-48Z', '#54467c', 6);
        p.fill(path('M-28-46L-30-34Q2-26 34-34L31-46Z'), '#f0405e');
        cut(p, 'M-40-46Q2-62 44-46Q42-36 2-36Q-38-36-40-46Z', '#6c5c9c', 6);
        fluff(p, [[-10, -56, 16, '#ffd84a'], [12, -58, 18, '#8fe0ff'], [2, -64, 14, '#ff9cc4']]);
        p.fill(ellipse(6, -20, 46, 24), '#d8ccf4');
      },
      face: [6, -21, 0.78],
      hold: (p) => { stem(p, 'M4 6L24-24', 4, '#3b3056'); stroke(p, 'M20-18L24-24', 5, '#ffffff'); p.shape(star(26, -28, 5, 11, 5), C.yellow, 4); },
    }),
  },
  knight: {
    body: '#7686a6', scarf: '#d8414a',
    // 銀色頭盔，紅色羽飾
    hat: (p) => {
      cut(p, 'M-10-136C-30-176 18-186 52-168C94-150 112-112 104-84C92-104 74-112 60-112C62-126 30-140 10-134Z', '#f0484e', 8);
      stroke(p, 'M12-150Q54-156 82-116', 5, '#ff9a90');
      cap(p, 'M-98-40C-106-108-56-142 0-142C56-142 106-108 98-40L74-46L66-66Q0-88-66-66L-74-46Z', '#d3dce9', () => {
        p.fill(ellipse(72, -84, 80, 120), '#93a2bd', 0.55);
        p.fill(rect(-9, -150, 18, 90), '#ffd24a');
      });
      cut(p, 'M-88-70Q0-112 88-70L84-90Q0-128-84-90Z', '#aebbd0', 7);
      spots(p, [[-70, -88], [-36, -100], [36, -100], [70, -88]], 8, 8, '#6d7c9a');
      p.shine(-50, -120, 26, 10, -0.6);
    },
    emblem: (p) => {
      cut(p, 'M-14-23L0-4L-9 0L-20-20ZM14-23L0-4L9 0L20-20Z', '#e8474a', 5);
      ball(p, 0, 7, 28, 28, '#ffd24a', 6);
      p.fill(star(0, 7, 5, 9, 4.5), '#fff6c2');
    },
    pet: buddy({
      limb: ['#8a99b6', '#dfe6f0'],
      body: (p) => {
        const shield = path('M2-68Q18-58 38-60C42-30 32-10 2-2C-28-10-38-30-34-60Q-14-58 2-68Z');
        p.shape(shield, '#5f8fe0', 6);
        p.clip(shield, () => { p.fill(rect(-4, -72, 12, 80), '#ffffff'); p.fill(rect(-40, -52, 84, 11), '#ffffff'); });
        p.line(path('M2-62Q18-53 33-55C36-30 28-14 2-7C-24-14-32-30-29-55Q-14-53 2-62Z'), 3.5, '#ffd24a');
        p.fill(ellipse(5, -30, 46, 28), '#e4efff');
      },
      face: [5, -31, 0.8],
      hold: (p) => { stem(p, 'M6 6L26-30', 4, '#dfe6f0'); stroke(p, 'M4-6L16 2', 5, '#ffd24a'); },
    }),
  },
  singer: {
    body: '#d85a9c', scarf: '#6fe0f0',
    // 大蝴蝶結與閃亮麥克風頭戴
    hat: (p) => {
      stem(p, 'M-96-40Q-104-122 0-128Q104-122 96-40', 15, '#fff0fa');
      cut(p, 'M0-124C-26-170-96-164-92-128C-96-92-28-84 0-112C28-84 96-92 92-128C96-164 26-170 0-124Z', '#ff6fb4', 9);
      stroke(p, 'M-16-120Q-46-140-74-132M16-120Q46-140 74-132M-20-112Q-44-104-66-108M20-112Q44-104 66-108', 5, '#c93a86');
      ball(p, 0, -118, 34, 38, '#ffe15a', 8);
      p.fill(star(0, -118, 5, 10, 5), '#ffffff');
      ball(p, -98, -40, 28, 40, '#6fe0f0', 8);
      ball(p, 98, -40, 28, 40, '#6fe0f0', 8);
    },
    emblem: (p) => {
      stem(p, NOTE, 5, '#ff6fb4');
      ball(p, -9, 14, 16, 13, '#ff6fb4', 6);
      ball(p, 11, 8, 16, 13, '#ff6fb4', 6);
      stroke(p, 'M-4-13L15-18', 5, '#ffb8dc');
    },
    pet: buddy({
      limb: ['#c94a90', '#ffb0d6'],
      body: (p) => {
        cut(p, 'M-14-26L-10-2Q2 3 14-2L18-26Z', '#5a5f8f', 6);
        ball(p, 2, -44, 62, 54, '#eef2fa', 6);
        for (let i = -3; i <= 3; i++) stroke(p, `M${i * 9 - 8}-66L${i * 9 + 10}-24M${i * 9 + 12}-66L${i * 9 - 8}-24`, 1.5, '#c2cbdc');
        p.fill(ellipse(7, -42, 46, 28), '#fafcff');
        cut(p, 'M-28-28Q2-14 32-28L30-20Q2-6-26-20Z', '#ffd24a', 5);
      },
      face: [7, -43, 0.82],
    }),
  },
  dj: {
    body: '#3f4a80', scarf: '#48e0b0',
    // 反戴棒球帽加大耳機
    hat: (p) => {
      cap(p, DOME, '#48d8ac', () => {
        stroke(p, 'M0-148V-40M-46-146Q-62-96-58-40M46-146Q62-96 58-40', 5, '#23a481');
        p.fill(rect(-110, -78, 220, 40), '#ffe15a');
      });
      ball(p, 0, -143, 20, 14, '#ffe15a', 6);
      stem(p, 'M-102-42C-116-172 116-172 102-42', 13, '#ff5f8a');
      [-1, 1].forEach((s) => { box(p, s * 102 - 19, -66, 38, 60, 17, '#ff5f8a', 9); box(p, s * 102 - 9, -54, 18, 36, 8, '#ffd0de', 5); });
      stroke(p, 'M-40-56V-66M-24-52V-72M-8-56V-80M8-56V-68M24-54V-78M40-56V-64', 7, '#3f4a80');
    },
    emblem: (p) => {
      ball(p, 0, 0, 44, 44, '#363b5e', 6);
      p.line(ellipse(0, 0, 33, 33), 2, '#6a72a0');
      p.line(ellipse(0, 0, 26, 26), 2, '#6a72a0');
      p.fill(ellipse(0, 0, 18, 18), '#ff5f8a');
      p.fill(ellipse(0, 0, 5, 5), C.white);
      p.shine(-11, -11, 10, 5);
    },
    pet: buddy({
      limb: ['#ff5f8a', '#ffb3c8'],
      body: (p) => {
        ball(p, 3, -35, 72, 66, '#3d4268', 6);
        p.line(ellipse(3, -35, 60, 55), 2.5, '#6a72a0');
        p.fill(ellipse(5, -34, 48, 42), '#ff86a8');
        p.shine(-19, -53, 13, 6);
      },
      face: [7, -33, 0.84],
      hold: (p) => { stem(p, 'M8 2V-20L22-24', 3, '#48d8ac'); ball(p, 5, 3, 10, 8, '#48d8ac', 4); },
    }),
  },
  astronaut: {
    body: '#5b6bb0', scarf: '#ff8a4a',
    // 太空頭盔的外框，掀起的面罩與天線
    hat: (p) => {
      stem(p, 'M54-128L74-160', 6, '#c9d2de');
      ball(p, 76, -162, 18, 18, '#ff5f6e', 6);
      cap(p, 'M-106-20C-122-108-66-148 0-148C66-148 122-108 106-20L84-30C88-64 60-74 0-74C-60-74-88-64-84-30Z', '#f4f7fc', () => {
        p.fill(ellipse(84, -80, 70, 130), '#c2cde0', 0.6);
        stroke(p, 'M-20-150V-116M20-150V-116', 8, '#ff8a4a');
      });
      cut(p, 'M-82-74C-78-116-40-126 0-126C40-126 78-116 82-74Q0-96-82-74Z', '#4a7fd8', 8);
      p.fill(path('M-64-86C-56-108-34-114-14-114Q-40-104-48-88Z'), '#c4ecff', 0.9);
      [-1, 1].forEach((s) => ball(p, s * 102, -42, 26, 40, '#ff8a4a', 8));
    },
    emblem: (p) => {
      ball(p, 0, 0, 40, 38, '#b48ae8', 6);
      spots(p, [[-9, -6], [7, 7], [8, -9]], 10, 9, '#8a5fc8');
      p.shine(-9, -12, 9, 5);
    },
    pet: buddy({
      limb: ['#ff8a4a', '#ffc49c'],
      body: (p, _s, lift) => {
        cut(p, `M-10-10Q-12 ${4 + lift * 3} 2 ${10 + lift * 3}Q16 ${4 + lift * 3} 14-10Z`, '#ffd24a', 4);
        cut(p, 'M-22-30L-40-8L-20-12ZM26-30L44-8L24-12Z', '#ff5f6e', 6);
        cut(p, 'M2-88C24-72 32-46 26-10H-22C-28-46-20-72 2-88Z', '#fafcff', 6);
        cut(p, 'M2-88C14-80 20-72 23-62Q2-56-19-62C-16-72-10-80 2-88Z', '#ff5f6e', 5);
      },
      face: [5, -36, 0.76],
    }),
    ride: (p) => {
      cut(p, 'M-58 6L-92-12L-86 14L-94 38L-58 28Z', '#ff5f6e', 8);
      cut(p, 'M-60 0H34C66 0 86 10 94 18C86 28 66 36 34 36H-60Z', '#fafcff', 8);
      cut(p, 'M46 1C70 3 86 11 94 18C86 26 70 34 46 35Z', '#ff8a4a', 6);
      ball(p, 12, 18, 20, 20, '#7fd4ff', 6);
      ball(p, -24, 18, 20, 20, '#7fd4ff', 6);
    },
  },
  diver: {
    body: '#2f8fa8', scarf: '#ffd84a',
    // 銅製潛水頭盔的上半部
    hat: (p) => {
      box(p, -22, -164, 44, 26, 8, '#c98a3a', 8);
      cap(p, 'M-106-32C-116-108-64-146 0-146C64-146 116-108 106-32L84-40Q84-70 0-74Q-84-70-84-40Z', '#eeb04a', () => {
        p.fill(ellipse(80, -84, 80, 120), '#c07a2c', 0.45);
        stroke(p, 'M-112-62Q-60-86 0-86Q60-86 112-62', 6, '#b8742a');
      });
      ball(p, 0, -114, 50, 44, '#c98a3a', 8);
      ball(p, 0, -114, 32, 27, '#9fe6fa', 5);
      stroke(p, 'M0-127V-101M-15-114H15', 4, '#c98a3a');
      spots(p, [[-88, -54], [-60, -72], [60, -72], [88, -54]], 9, 9, '#8f5a20');
      p.shine(-58, -122, 24, 11, -0.6);
    },
    emblem: (p) => {
      cut(p, 'M0 18C-14 18-28-2-22-14C-16-26 16-26 22-14C28-2 14 18 0 18Z', '#ffc49c', 6);
      stroke(p, 'M0 12V-18M-4 11L-14-13M4 11L14-13', 3, '#ee8f6a');
      box(p, -8, 14, 16, 7, 3, '#ffc49c', 4);
    },
    pet: buddy({
      limb: ['#58c4e0', '#c8f4ff'],
      body: (p, _s, lift) => {
        blob(p, '#a4e8fb', () => p.fill(ellipse(8, -28, 54, 48), '#d8f7ff'));
        ball(p, -32, -58 - lift * 3, 15, 15, '#c8f4ff', 5);
        ball(p, 34, -64 + lift * 3, 11, 11, '#c8f4ff', 4);
      },
      face: [7, -33, 0.84],
    }),
    ride: (p) => {
      stem(p, 'M-6 0V-16H14', 7, '#ff8a4a');
      cut(p, 'M-84 20L-104 0V44Z', '#ff8a4a', 7);
      cut(p, 'M-86 22C-78-14 60-18 88 16C84 58-68 64-86 22Z', '#ffd84a', 8);
      [-34, 6, 46].forEach((x) => { ball(p, x, 20, 26, 26, '#fff4c4', 5); ball(p, x, 20, 16, 16, '#7fd4ff', 4); });
    },
  },
  frost: {
    body: '#7fb4dc', scarf: '#ffffff',
    // 冰晶頭冠
    hat: (p) => {
      ([[-66, -84, -0.5, 44], [66, -84, 0.5, 44], [-34, -96, -0.22, 56], [34, -96, 0.22, 56], [0, -98, 0, 72]] as const).forEach(([x, y, r, h]) => p.at(x, y, r, 1, () => {
        cut(p, `M-16 26L-19-${h * 0.55}L0-${h}L19-${h * 0.55}L16 26Z`, '#a8e6fb', 8);
        p.fill(path(`M-9 20L-11-${h * 0.5}L0-${h * 0.88}L2 20Z`), '#effcff');
      }));
      brim(p, '#fdfeff', () => { for (let i = -5; i <= 5; i++) p.fill(ellipse(i * 19, -50 - (25 - i * i) * 0.5, 9, 9), '#cfe6f4'); });
      p.shape(star(0, -78, 6, 17, 8), '#6fc4f0', 5);
    },
    emblem: (p) => {
      p.shape(star(0, 0, 6, 24, 12), '#a8e6fb', 6);
      for (let i = 0; i < 3; i++) p.at(0, 0, (i * Math.PI) / 3, 1, () => stroke(p, 'M0-17V17', 3.5, '#ffffff'));
    },
    pet: buddy({
      limb: ['#7fc8ec', '#e4f8ff'],
      body: (p) => {
        cut(p, 'M2-84L30-54L34-22L18-5H-14L-30-22L-26-54Z', '#a8e2fa', 6);
        p.fill(path('M2-80L-10-52L-14-8L-27-23L-23-52Z'), '#e6f9ff');
        stroke(p, 'M-10-52H18L2-80', 3, '#e6f9ff');
      },
      face: [7, -33, 0.8],
    }),
  },
  firework: {
    body: '#6a3f94', scarf: '#ff8a3c',
    // 頭上綻放的煙火，帽沿是祭典布條
    hat: (p) => {
      for (let i = -4; i <= 4; i++) p.at(0, -78, i * 0.36, 1, () => {
        const c = ['#ff5f8a', '#ffd24a', '#5fe0c0', '#7fb8ff', '#ffa032'][(i + 4) % 5];
        stem(p, 'M0-20V-60', 7, c);
        ball(p, 0, -76, 15, 15, c, 6);
      });
      cap(p, 'M-84-50C-80-104-40-116 0-116C40-116 80-104 84-50Z', '#4a3a86', () => {
        [[-50, -84], [-20, -100], [18, -84], [48, -96]].forEach(([x, y], i) => p.fill(star(x, y, 5, 10, 5), i % 2 ? '#ffd24a' : '#ff9cc4'));
      });
      brim(p, '#ff5f6e', () => [-72, -36, 0, 36, 72].forEach((x) => p.fill(path(`M${x - 9}-100H${x + 9}L${x + 14}-30H${x - 4}Z`), '#fff6e4')));
    },
    emblem: (p) => {
      const colors = ['#ff5f8a', '#ffd24a', '#5fe0c0', '#7fb8ff'];
      for (const pass of [0, 1]) for (let i = 0; i < 8; i++) p.at(0, 0, (i * Math.PI) / 4, 1, () => (pass ? stroke(p, 'M0-9V-20', 6, colors[i % 4]) : stroke(p, 'M0-9V-20', 12)));
      p.shape(star(0, 0, 8, 10, 6), '#fff6c2', 4);
    },
    pet: buddy({
      limb: ['#ff8a3c', '#ffd49c'],
      body: (p, step, lift) => {
        p.shape(star(2, -40, 10, 40 + lift * 2, 27), step > 0 ? '#ffd24a' : '#ffc02e', 6);
        p.fill(ellipse(4, -39, 48, 46), '#fff2b0');
      },
      face: [7, -38, 0.84],
      hold: (p) => { stem(p, 'M8 6L22-20', 2.5, '#a8763c'); p.shape(star(24, -25, 6, 11, 5), '#ff9cc4', 3.5); },
    }),
  },
  potion: {
    body: '#4f8a72', scarf: '#c88cf0',
    // 錐形瓶倒扣，裡面的藥水冒泡
    hat: (p) => {
      box(p, -25, -170, 50, 18, 6, '#c98a4e', 8);
      cap(p, 'M-96-46C-104-72-54-96-24-132V-154H24V-132C54-96 104-72 96-46Q0-72-96-46Z', '#e4fbff', () => {
        p.fill(path('M-120-86Q-60-108 0-90Q60-74 120-94V-30H-120Z'), '#b877f0');
        p.fill(path('M-120-78Q-60-98 0-80Q60-66 120-84V-30H-120Z'), '#cf9cff');
        [[-46, -72, 12], [-10, -72, 9], [34, -66, 14], [8, -108, 11], [-8, -128, 8], [62, -62, 8]].forEach(([x, y, r]) => p.fill(ellipse(x, y, r, r), '#f3e0ff'));
      });
      p.shine(-40, -98, 10, 30, 0.8);
      brim(p, '#5a3f86', () => stroke(p, 'M-110-52Q0-82 110-52', 5, '#ffd24a'));
    },
    emblem: (p) => {
      cut(p, 'M-6-14H6V-6C22 2 22 21 0 21C-22 21-22 2-6-6Z', '#eafcff', 6);
      p.fill(path('M-14 6H14C17 16 8 19 0 19C-8 19-17 16-14 6Z'), '#b877f0');
      box(p, -7, -22, 14, 9, 3, '#c98a4e', 5);
      spots(p, [[-4, 11], [5, 9]], 4, 4, '#f3e0ff');
    },
    pet: buddy({
      limb: ['#3a3f5c', '#7a80a8'],
      body: (p, _s, lift) => {
        ball(p, 2, -30, 72, 54, '#4d5376', 6);
        cut(p, 'M-36-46Q2-62 40-46Q36-36 2-36Q-32-36-36-46Z', '#6a7098', 6);
        p.fill(ellipse(2, -46, 60, 12), '#9af070');
        ball(p, -10, -54 - lift * 2, 13, 13, '#c4ff9c', 4);
        ball(p, 13, -58 + lift * 2, 10, 10, '#c4ff9c', 4);
        p.fill(ellipse(6, -22, 48, 26), '#c4c9e4');
      },
      face: [6, -23, 0.8],
    }),
  },
  clock: {
    body: '#7a5a44', scarf: '#e0b04a',
    // 鐘塔屋頂與鐘面
    hat: (p) => {
      stem(p, 'M0-150V-168', 5, '#ffd24a');
      cut(p, 'M-74-106L0-160L74-106Z', '#4a8a94', 9);
      stroke(p, 'M-40-112L0-144L40-112', 5, '#8fd0d4');
      cap(p, 'M-90-46L-80-110H80L90-46Q0-72-90-46Z', '#c9935c', () => stroke(p, 'M-66-116V-40M66-116V-40', 8, '#8f5f34'));
      ball(p, 0, -92, 74, 70, '#ffd24a', 8);
      ball(p, 0, -92, 54, 50, '#fffdf2', 5);
      stroke(p, 'M0-92V-110M0-92L13-84', 5, '#3a3f5c');
      spots(p, [[0, -113], [0, -71], [-23, -92], [23, -92]], 4, 4, '#3a3f5c');
      brim(p, '#8f5f34');
    },
    emblem: (p) => {
      ball(p, 0, 2, 40, 40, '#ffd24a', 6);
      p.fill(ellipse(0, 2, 28, 28), '#fffdf2');
      stroke(p, 'M0 2V-7M0 2L6 6', 3.5, '#3a3f5c');
      box(p, -5, -25, 10, 7, 2, '#ffd24a', 4);
    },
    pet: buddy({
      limb: ['#c08a2c', '#ffe08a'],
      body: (p) => {
        p.line(ellipse(3, -70, 16, 14), 9);
        p.line(ellipse(3, -70, 16, 14), 4, '#e0a83a');
        ball(p, 3, -33, 66, 62, '#f0b840', 6);
        ball(p, 3, -33, 52, 48, '#fffdf2', 4);
        for (let i = 0; i < 12; i++) p.at(3, -33, (i * Math.PI) / 6, 1, () => stroke(p, 'M0-20V-22', 2.5, '#b98a3a'));
      },
      face: [6, -32, 0.8],
    }),
  },
  tanghulu: {
    body: '#c0404e', scarf: '#ffe9b8',
    // 三顆裹糖衣的果子串在頭上
    hat: (p) => {
      stem(p, 'M-124-74L128-122', 7, '#d9a45c');
      ([[-66, -86, '#ff8f3c'], [0, -102, '#f0384c'], [66, -110, '#8fce4a']] as const).forEach(([x, y, c]) => {
        ball(p, x, y, 74, 72, c, 9);
        p.fill(ellipse(x + 8, y + 10, 46, 40), '#ffffff', 0.16);
        p.shine(x - 14, y - 16, 24, 13);
        spots(p, [[x + 16, y - 18], [x + 22, y - 6]], 5, 5, '#ffffff');
      });
      brim(p, '#fff6e0', () => stroke(p, 'M-110-54Q0-82 110-54', 5, '#f0b45c'));
    },
    emblem: (p) => p.at(0, 0, 0.5, 1, () => {
      stem(p, 'M0-23V24', 2.5, '#d9a45c');
      ball(p, 0, 7, 21, 19, '#f0384c', 5);
      ball(p, 0, -9, 21, 19, '#ff5468', 5);
      p.shine(-4, -13, 7, 4);
      p.shine(-4, 3, 7, 4);
    }),
    pet: buddy({
      limb: ['#c92a40', '#ff98a0'],
      body: (p) => {
        stem(p, 'M3-88V-2', 4, '#d9a45c');
        ball(p, 3, -66, 34, 30, '#ff8f3c', 6);
        p.shine(-3, -73, 9, 5);
        ball(p, 3, -31, 62, 54, '#f5455a', 6);
        p.shine(-14, -48, 14, 7);
        spots(p, [[27, -44], [30, -36]], 4, 4, '#ffc4c8');
      },
      face: [8, -29, 0.82],
    }),
  },
} satisfies Partial<Record<CastId, CastArt>>;
