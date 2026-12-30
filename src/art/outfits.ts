import type { ClassicId } from '../core/penguins';
import { C, ellipse, path, rect, star, type Pen } from './Pen';

export interface Outfit {
  /** 以頭部圓心為原點；頭是半徑約 94 的圓，臉從 y = -48 往下 */
  hat?: (pen: Pen) => void;
  /** 以圍巾正面為原點 */
  charm?: (pen: Pen) => void;
}

const LINE = 9;

/** 最早 16 隻企鵝的帽子與配件；其他在 cast/ */
export const OUTFITS: Record<ClassicId, Outfit> = {
  bobo: {
    // 毛線帽：麻花直條、反摺帽沿、大毛球
    hat: (p) => {
      const cap = path('M-92-50C-100-112-54-142 0-142C54-142 100-112 92-50Z');
      p.shape(ellipse(0, -146, 46, 40), C.white, LINE);
      p.shape(cap, '#6fc0f0', LINE);
      p.clip(cap, () => {
        [-62, -22, 22, 62].forEach((x) => p.line(path(`M${x}-48Q${x * 0.9}-110 ${x * 0.35}-146`), 7, '#4d9fd8'));
        p.fill(rect(-110, -98, 220, 13), C.white);
      });
      p.shine(-54, -112, 30, 12, -0.7);
      const brim = rect(-101, -72, 202, 34, 17);
      p.shape(brim, '#fbfdff', LINE);
      p.clip(brim, () => { for (let x = -84; x < 100; x += 21) p.line(path(`M${x}-68V-42`), 4, '#bcd9ee'); });
    },
    // 雪花別針
    charm: (p) => {
      p.shape(ellipse(0, 0, 42, 42), '#8fd6fa', 6);
      for (let i = 0; i < 3; i++) p.at(0, 0, (i * Math.PI) / 3, 1, () => p.line(path('M0-14V14M-5-10L0-6L5-10M-5 10L0 6L5 10'), 4, C.white));
    },
  },
  mint: {
    // 巧克力碎片貝雷帽，插兩片薄荷葉
    hat: (p) => {
      [[-0.75, 20], [0.15, 34]].forEach(([r, x]) => p.at(x, -128, r, 1, () => {
        p.shape(path('M0 6C-24-8-20-36 0-46C20-36 24-8 0 6Z'), '#4fcf86', LINE - 1);
        p.line(path('M0 0V-32M0-12L-9-19M0-12L9-19'), 4, '#2a9a5c');
      }));
      const cap = path('M-88-50C-124-74-100-128-34-134C40-142 116-122 108-82C104-62 94-54 86-48Q0-76-88-50Z');
      p.shape(cap, '#a9f0dc', LINE);
      p.clip(cap, () => {
        p.fill(ellipse(70, -60, 110, 60), '#5cd6b8', 0.6);
        [[-70, -88, 0.4], [-34, -114, -0.5], [-20, -84, 0.9], [18, -108, 0.2], [44, -80, -0.7], [74, -102, 0.6]].forEach(([x, y, r]) => p.at(x, y, r, 1, () => p.fill(rect(-10, -6, 20, 12, 4), '#6b4030')));
      });
      p.shine(-64, -108, 24, 10, -0.5);
      p.shape(path('M-94-42Q0-74 94-42L90-60Q0-92-90-60Z'), '#6b4030', LINE - 1);
    },
    // 薄荷糖
    charm: (p) => {
      p.shape(path('M-12 0L-30-13V13ZM12 0L30-13V13Z'), '#d9fff3', 6);
      p.shape(ellipse(0, 0, 34, 34), C.white, 6);
      for (let i = 0; i < 3; i++) p.at(0, 0, (i * Math.PI * 2) / 3, 1, () => p.line(path('M0-2Q9-6 7-13'), 6, C.mint));
    },
  },
  lemon: {
    // 半顆檸檬：上面是檸檬皮，帽沿是切面果瓣
    hat: (p) => {
      const cap = path('M-92-50C-100-108-52-134-18-138Q0-158 18-138C52-134 100-108 92-50Z');
      p.shape(cap, '#ffd93b', LINE);
      p.clip(cap, () => {
        p.fill(ellipse(66, -78, 80, 100), '#f2b01e', 0.4);
        [[-60, -92], [-38, -112], [-20, -88], [10, -112], [30, -86], [56, -104]].forEach(([x, y]) => p.fill(ellipse(x, y, 7, 6), '#e0a516'));
      });
      p.shine(-54, -106, 32, 13, -0.7);
      p.shape(path('M8-142C22-172 60-170 76-150C54-132 28-128 8-142Z'), '#63c65b', LINE - 1);
      p.line(path('M18-144Q40-156 62-150'), 4, '#3d9440');
      const brim = path('M-100-44Q-98-72-78-72Q0-94 78-72Q98-72 100-44Q0-66-100-44Z');
      p.shape(brim, '#fffbe0', LINE);
      p.clip(brim, () => { for (let i = -3; i <= 3; i++) p.fill(ellipse(i * 27, -66 + i * i * 1.6, 22, 13, i * 0.07), '#ffe36a'); });
    },
    // 小閃電
    charm: (p) => p.shape(path('M4-22L-16 4H-3L-7 22L17-6H4Z'), '#fff07a', 6),
  },
  grape: {
    // 一整頂葡萄，頂端有葉子和捲鬚
    hat: (p) => {
      const balls = [[-46, -122], [0, -132], [46, -122], [-72, -90], [-26, -100], [24, -100], [70, -90], [-84, -58], [-48, -66], [0, -72], [48, -66], [84, -58]] as const;
      balls.forEach(([x, y]) => p.line(ellipse(x, y, 48, 48), LINE));
      balls.forEach(([x, y], i) => {
        p.shape(ellipse(x, y, 48, 48), i % 3 === 1 ? '#b186f2' : '#9563dd', 4);
        p.shine(x - 9, y - 11, 12, 8);
      });
      p.line(path('M4-150Q-24-172-36-154Q-40-142-28-144'), 9);
      p.line(path('M4-150Q-24-172-36-154Q-40-142-28-144'), 4, '#5fae4b');
      p.shape(path('M2-140L6-164L24-156L42-172L48-152L70-148L54-132L44-118L26-126Z'), '#7ccf5e', LINE - 1);
      p.line(path('M14-140L46-150'), 4, '#4c9c3f');
    },
    // 葡萄葉
    charm: (p) => {
      p.shape(path('M0 20L-8 8L-24 8L-18-6L-22-18L-8-14L0-25L8-14L22-18L18-6L24 8L8 8Z'), '#7ccf5e', 6);
      p.line(path('M0 14V-12M0 2L-11-5M0 2L11-5'), 3, '#4c9c3f');
    },
  },
  sea: {
    // 水手帽
    hat: (p) => {
      const top = path('M-78-74C-92-128-46-142 0-142C46-142 92-128 78-74Z');
      p.shape(top, '#fdfeff', LINE);
      p.clip(top, () => p.fill(ellipse(60, -86, 80, 80), '#cfe4f7', 0.7));
      p.shine(-40, -122, 34, 10, -0.3);
      const brim = path('M-101-48C-108-92-92-92-80-92Q0-112 80-92C92-92 108-92 101-48Q0-78-101-48Z');
      p.shape(brim, '#fdfeff', LINE);
      p.clip(brim, () => p.line(path('M-106-66Q0-94 106-66'), 9, '#3a7fd5'));
      p.shape(ellipse(0, -90, 44, 44), '#3a7fd5', LINE - 2);
      p.line(path('M0-101V-77M-8-95H8M-12-86Q-10-76 0-76Q10-76 12-86'), 5, '#ffe07a');
    },
    // 貝殼
    charm: (p) => {
      p.shape(path('M0 19C-12 19-27-2-22-13C-18-24 18-24 22-13C27-2 12 19 0 19Z'), '#ffc3d2', 6);
      p.line(path('M0 14V-16M-3 13L-13-13M3 13L13-13'), 3, '#f08aa6');
    },
  },
  caramel: {
    // 廚師帽淋上焦糖
    hat: (p) => {
      const puff = path('M-80-66C-116-84-104-126-66-122C-60-150-18-154 0-138C18-154 60-150 66-122C104-126 116-84 80-66Z');
      p.shape(puff, '#fffaf0', LINE);
      p.shape(path('M-70-120C-56-150-18-153 0-138C18-153 56-150 70-120C74-98 58-94 54-108C46-122 38-84 28-90C18-96 24-118 10-116C-2-114 4-78-10-78C-24-78-16-112-30-112C-42-112-38-92-52-92C-66-92-62-108-70-120Z'), '#d9822b', LINE - 3);
      p.shine(-32, -134, 26, 9, -0.2);
      p.shape(path('M-94-44L-90-74Q0-98 90-74L94-44Q0-70-94-44Z'), '#fffaf0', LINE);
      p.line(path('M-84-60Q0-84 84-60'), 5, '#f0b468');
    },
    // 焦糖塊
    charm: (p) => {
      p.shape(rect(-19, -17, 38, 34, 9), '#e8983a', 6);
      p.fill(rect(-13, -11, 26, 9, 4), '#ffd08a');
    },
  },
  cotton: {
    // 粉藍雙色棉花糖
    hat: (p) => {
      const puffs = [[-78, -64, 50], [-60, -98, 58], [-20, -120, 62], [28, -118, 60], [64, -94, 56], [80, -62, 48], [-30, -78, 60], [26, -78, 62]] as const;
      puffs.forEach(([x, y, r]) => p.line(ellipse(x, y, r, r), LINE));
      puffs.forEach(([x, y, r], i) => p.fill(ellipse(x, y, r + 1, r + 1), [0, 1, 6].includes(i) ? '#ffc0dd' : [4, 5, 7].includes(i) ? '#b9dcff' : '#e3cdfc'));
      p.line(path('M-66-104Q-54-118-40-108M0-124Q16-136 30-122M56-94Q70-100 74-86M-24-84Q-12-94 0-84'), 5, C.white);
      p.shine(-34, -130, 22, 10, -0.4);
      p.shape(path('M58-122L40-134V-108ZM58-122L78-132V-108Z'), '#ff7fb5', LINE - 2);
      p.shape(ellipse(58, -121, 15, 15), '#ff7fb5', 5);
    },
    // 情書
    charm: (p) => {
      p.shape(rect(-24, -16, 48, 33, 5), '#fffaf4', 6);
      p.line(path('M-21-12L0 4L21-12'), 4, '#e6a3bf');
      p.fill(path('M0 11C-13 2-6-7 0-1C6-7 13 2 0 11Z'), C.pink);
    },
  },
  melon: {
    // 西瓜皮安全帽
    hat: (p) => {
      const cap = path('M-93-50C-104-110-56-146 0-146C56-146 104-110 93-50Z');
      p.shape(cap, '#6fd06a', LINE);
      p.clip(cap, () => [-74, -28, 28, 74].forEach((x) => p.line(path(`M${x * 1.25}-44L${x * 1.02 + 7}-72L${x * 0.95 - 7}-96L${x * 0.6 + 5}-120L${x * 0.2}-148`), 15, '#2f8f4a')));
      p.shine(-54, -112, 34, 13, -0.7);
      p.line(path('M0-142Q0-158 14-162'), 13);
      p.line(path('M0-142Q0-158 14-162'), 6, '#3f9e58');
      const brim = path('M-100-42Q-100-72-84-72Q0-96 84-72Q100-72 100-42Q0-68-100-42Z');
      p.shape(brim, '#ff5d70', LINE);
      p.clip(brim, () => {
        p.line(path('M-104-70Q0-100 104-70'), 9, '#f3ffd9');
        [-72, -44, -15, 15, 44, 72].forEach((x) => p.fill(ellipse(x, -73 + (x * x) / 360, 7, 11, x / 300), '#4a2a35'));
      });
    },
    // 西瓜切片
    charm: (p) => {
      p.shape(path('M-24-12H24Q18 19 0 19Q-18 19-24-12Z'), '#5fc863', 6);
      p.fill(path('M-18-12H18Q13 12 0 12Q-13 12-18-12Z'), '#ff5d70');
      [[-7, -4], [7, -4], [0, 4]].forEach(([x, y]) => p.fill(ellipse(x, y, 4, 6), '#4a2a35'));
    },
  },
  matcha: {
    // 斗笠
    hat: (p) => {
      const cap = path('M-126-46Q-60-86-14-140Q0-154 14-140Q60-86 126-46Q0-82-126-46Z');
      p.shape(cap, '#f0d08c', LINE);
      p.clip(cap, () => {
        [-96, -64, -32, 0, 32, 64, 96].forEach((x) => p.line(path(`M0-150L${x * 1.3}-40`), 4, '#cfa050'));
        p.line(path('M-60-86Q0-108 60-86'), 11, '#6fae45');
        p.line(path('M-24-126Q0-136 24-126'), 5, '#cfa050');
      });
      p.shine(-44, -96, 28, 9, -0.75);
      p.at(62, -88, 0.5, 1, () => p.shape(path('M0 4C-22-4-20-30 2-40C20-28 20-4 0 4Z'), '#8fd05c', LINE - 2));
    },
    // 茶葉
    charm: (p) => [-0.7, 0.7].forEach((r) => p.at(0, 14, r, 1, () => {
      p.shape(path('M0 0C-16-10-14-28 0-36C14-28 16-10 0 0Z'), '#8fd05c', 6);
      p.line(path('M0-4V-24'), 3, '#4f8f34');
    })),
  },
  sakura: {
    // 櫻花花圈
    hat: (p) => {
      p.line(path('M-94-50Q0-124 94-50'), 24);
      p.line(path('M-94-50Q0-124 94-50'), 13, '#7cc46a');
      const flower = (x: number, y: number, s: number, color: string): void => p.at(x, y, x / 200, s, () => {
        const petal = 'M0 2C-24-8-22-36-7-40L0-33L7-40C22-36 24-8 0 2Z';
        for (const pass of [0, 1]) for (let i = 0; i < 5; i++) p.at(0, 0, (i * Math.PI * 2) / 5, 1, () => (pass ? p.fill(path(petal), color) : p.line(path(petal), LINE + 2)));
        for (let i = 0; i < 5; i++) p.at(0, 0, (i * Math.PI * 2) / 5, 1, () => p.line(path('M0-4V-18'), 3, '#e8709c'));
        p.fill(ellipse(0, 0, 13, 13), '#ffe07a');
      });
      flower(-84, -58, 0.72, '#ffd9e8');
      flower(84, -58, 0.72, '#ffd9e8');
      flower(-46, -90, 0.95, '#ffb3d1');
      flower(48, -90, 0.95, '#ffb3d1');
      flower(0, -102, 1.25, '#ffe6f0');
    },
    // 三色糰子
    charm: (p) => {
      p.line(path('M0-26V28'), 5, '#c98540');
      (['#ffb3d1', '#fffaf4', '#a8d878'] as const).forEach((color, i) => p.shape(ellipse(0, -15 + i * 15, 23, 18), color, 5));
    },
  },
  popcorn: {
    // 爆米花紙杯帽
    hat: (p) => {
      const pops = [[-62, -108, 42], [62, -108, 42], [-32, -128, 46], [34, -128, 46], [0, -138, 48], [-14, -112, 44], [22, -110, 44]] as const;
      pops.forEach(([x, y, r]) => p.line(ellipse(x, y, r, r), LINE));
      pops.forEach(([x, y, r], i) => {
        p.fill(ellipse(x, y, r, r), i % 2 ? '#fff3c4' : '#fffdf0');
        p.line(path(`M${x - 11} ${y + 3}Q${x} ${y - 9} ${x + 10} ${y + 2}`), 4, '#efc04c');
      });
      const cup = path('M-98-44L-84-102Q0-122 84-102L98-44Q0-72-98-44Z');
      p.shape(cup, '#fffaf4', LINE);
      p.clip(cup, () => [-78, -39, 0, 39, 78].forEach((x) => p.fill(path(`M${x * 0.86 - 9}-130H${x * 0.86 + 9}L${x * 1.08 + 11}-34H${x * 1.08 - 11}Z`), '#f0483e')));
      p.shape(star(0, -80, 5, 23, 12), C.yellow, LINE - 3);
    },
    // 紅領結
    charm: (p) => {
      p.shape(path('M0 0L-28-15V15ZM0 0L28-15V15Z'), '#fffaf4', 6);
      p.shape(ellipse(0, 0, 18, 20), '#f0483e', 6);
    },
  },
  cocoa: {
    // 可可杯帽：奶油、棉花糖、杯緣
    hat: (p) => {
      p.line(path('M96-104C136-104 134-58 94-60'), 25);
      p.line(path('M96-104C136-104 134-58 94-60'), 11, '#fff0dc');
      p.shape(path('M-74-108C-86-132-52-142-40-132C-28-156 28-156 40-132C54-142 86-132 74-108Z'), '#fffaf4', LINE);
      p.at(-26, -138, -0.25, 1, () => p.shape(rect(-17, -14, 34, 27, 9), '#ffc9da', LINE - 2));
      p.at(24, -136, 0.3, 1, () => p.shape(rect(-17, -14, 34, 27, 9), C.white, LINE - 2));
      const cup = path('M-97-46L-90-110Q0-124 90-110L97-46Q0-74-97-46Z');
      p.shape(cup, '#a5683f', LINE);
      p.clip(cup, () => {
        p.line(path('M-96-108Q0-124 96-108'), 15, '#fff0dc');
        p.line(path('M-104-66L-78-80L-52-72L-26-86L0-78L26-86L52-72L78-80L104-66'), 8, '#fff0dc');
      });
      p.shine(-68, -92, 9, 20, 0.1);
    },
    // 棉花糖
    charm: (p) => {
      p.shape(rect(-20, -17, 40, 34, 11), '#fffaf4', 6);
      p.fill(ellipse(-7, -1, 5, 7), C.ink);
      p.fill(ellipse(7, -1, 5, 7), C.ink);
      p.line(path('M-3 6Q0 9 3 6'), 3);
    },
  },
  star: {
    // 折角巫師帽
    hat: (p) => {
      const cap = path('M-84-54C-74-96-52-136-10-148C24-158 74-152 96-122C70-130 60-122 66-106Q82-80 84-54Z');
      p.shape(cap, '#4a3fae', LINE);
      p.clip(cap, () => {
        p.fill(ellipse(60, -70, 80, 90), '#2f2780', 0.5);
        p.fill(star(-34, -96, 5, 15, 7), C.yellow);
        p.fill(star(10, -124, 5, 11, 5), '#fff3b8');
        p.fill(path('M42-112A17 17 0 1 0 48-84A14 14 0 0 1 42-112Z'), C.yellow);
        [[-50, -72], [-8, -88], [16, -98]].forEach(([x, y]) => p.fill(ellipse(x, y, 6, 6), C.white));
      });
      p.shape(star(97, -118, 5, 21, 10), C.yellow, LINE - 2);
      p.shape(path('M-122-46Q-104-66-84-64Q0-88 84-64Q104-66 122-46Q0-74-122-46Z'), '#6a5fd6', LINE);
      p.line(path('M-82-66Q0-90 82-66'), 6, C.yellow);
    },
    // 星星別針
    charm: (p) => p.shape(star(0, 0, 5, 24, 12), C.yellow, 6),
  },
  rainbow: {
    // 彩虹拱橋，兩端是雲
    hat: (p) => {
      p.line(path('M-86-54C-78-138 78-138 86-54'), 57);
      (['#ff6f8b', '#ffab49', '#ffe15a', '#6fdc9a', '#6fb8ff'] as const).forEach((color, i) => {
        const [x, y] = [104 - i * 9, 160 - i * 12];
        p.line(path(`M${-x}-54C${-x + 8}-${y} ${x - 8}-${y} ${x}-54`), 11, color);
      });
      [-1, 1].forEach((s) => {
        const puffs = [[s * 104, -56, 34], [s * 62, -58, 34], [s * 84, -70, 42]] as const;
        puffs.forEach(([x, y, r]) => p.line(ellipse(x, y, r, r), LINE));
        puffs.forEach(([x, y, r]) => p.fill(ellipse(x, y, r, r), C.white));
      });
      p.shape(star(0, -124, 5, 22, 11), '#fff3b8', LINE - 3);
    },
    // 彩虹糖
    charm: (p) => {
      const heart = path('M0 21C-36-1-18-29 0-11C18-29 36-1 0 21Z');
      p.shape(heart, '#ff8fc0', 6);
      p.clip(heart, () => {
        p.fill(rect(-30, -7, 60, 9), '#ffe15a');
        p.fill(rect(-30, 2, 60, 20), '#7fd0ff');
      });
    },
  },
  strawberry: {
    // 倒扣的草莓帽：籽、葉片帽沿、頂端的蒂
    hat: (p) => {
      const cap = path('M-93-46C-108-108-58-150 0-150C58-150 108-108 93-46Q0-74-93-46Z');
      p.shape(cap, '#ff3f62', LINE);
      p.clip(cap, () => {
        p.fill(ellipse(66, -80, 80, 110), '#d92650', 0.35);
        [[-68, -86], [-36, -114], [-34, -80], [2, -98], [2, -132], [38, -112], [36, -78], [70, -88]].forEach(([x, y]) => p.fill(ellipse(x, y, 9, 14, x / 160), '#ffe08a'));
      });
      p.shine(-52, -112, 32, 14, -0.7);
      p.line(path('M0-146Q0-162 12-170'), 14);
      p.line(path('M0-146Q0-162 12-170'), 6, '#3f9e58');
      p.shape(path('M0-138L-42-128L-24-150L-40-164L-10-158L0-172L10-158L40-164L24-150L42-128Z'), '#5fd07c', LINE - 1);
      p.shape(path('M-97-42L-92-62Q0-88 92-62L97-42L76-50L60-34L44-54L24-40L2-58L-22-40L-42-54L-60-34L-76-50Z'), '#5fd07c', LINE - 1);
    },
    // 草莓花
    charm: (p) => {
      for (const pass of [0, 1]) for (let i = 0; i < 5; i++) p.at(0, 0, (i * Math.PI * 2) / 5, 1, () => (pass ? p.fill(ellipse(0, -13, 17, 18), C.white) : p.shape(ellipse(0, -14, 19, 20), C.white, 6)));
      p.fill(ellipse(0, 0, 15, 15), C.yellow);
    },
  },
  peach: {
    // 水蜜桃帽：葉子、桃子縫線、鮮奶油帽沿
    hat: (p) => {
      const cap = path('M-92-44C-104-116-44-142-4-122C40-144 104-114 92-44Q0-76-92-44Z');
      p.shape(cap, '#ffb199', LINE);
      p.clip(cap, () => {
        p.fill(ellipse(58, -76, 92, 78), '#ff8a94', 0.55);
        p.line(path('M-4-122Q-24-92-10-58'), 6, '#e8707c');
      });
      p.shine(-50, -100, 34, 16, -0.6);
      p.line(path('M-3-122Q-4-138 8-148'), 13);
      p.line(path('M-3-122Q-4-138 8-148'), 6, '#a8623c');
      p.shape(path('M4-134C20-166 56-160 68-140C48-122 22-120 4-134Z'), '#7ed36f', LINE - 1);
      p.line(path('M14-136Q36-146 54-140'), 4, '#4fae52');
      p.shape(path('M-96-42C-104-62-82-70-74-60C-66-80-42-80-36-66C-26-84-2-84 4-68C14-84 38-82 42-66C54-78 74-74 78-58C92-66 104-54 96-42C60-60-56-60-96-42Z'), '#fff8f2', LINE - 1);
    },
    // 小桃花
    charm: (p) => {
      for (let i = 0; i < 5; i++) p.at(0, 0, (i * Math.PI * 2) / 5, 1, () => p.shape(ellipse(0, -14, 17, 20), '#ff8fb0', 6));
      for (let i = 0; i < 5; i++) p.at(0, 0, (i * Math.PI * 2) / 5, 1, () => p.fill(ellipse(0, -13, 15, 18), '#ff8fb0'));
      p.fill(ellipse(0, 0, 13, 13), C.yellow);
    },
  },
};
