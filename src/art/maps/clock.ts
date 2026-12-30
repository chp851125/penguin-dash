import { ellipse, path, rect, star, type Pen } from '../Pen';
import { diver, walker } from './enemies';
import { eyes, floater, flyer, form, hanging, sky, standing, theme, wings } from './kit';

const cog = (p: Pen, x: number, y: number, r: number, c: string, hub = '#fff0cf'): void => { p.fill(star(x, y, 10, r, r * 0.78), c); p.fill(ellipse(x, y, r * 0.9, r * 0.9), hub); };
const dial = (p: Pen, x: number, y: number, r: number): void => { p.fill(ellipse(x, y, r * 2, r * 2), '#fffaf0'); p.line(ellipse(x, y, r * 1.8, r * 1.8), 4, '#c98a4a'); p.line(path(`M${x} ${y - r * 0.6}V${y}L${x + r * 0.45} ${y + r * 0.2}`), 5, '#8a5f4a'); };
const belfry = (wall: string, roof: string) => (p: Pen): void => { p.fill(path('M-46 6L-38-150H38L46 6Z'), wall); p.fill(path('M-52-146L0-214L52-146Z'), roof); dial(p, 0, -108, 28); [-34, -66].forEach((y) => p.fill(rect(-10, y, 20, 22, 8), roof)); };
const works = (p: Pen): void => { cog(p, -40, -44, 56, '#e0aa68'); cog(p, 36, -84, 48, '#c98f5c'); cog(p, 58, -20, 32, '#eec48a'); };
const pipes = (p: Pen): void => { p.line(path('M-30 6V-84Q-30-104-8-104H34V-136'), 18, '#d9986a'); [-20, -64].forEach((y) => p.fill(rect(-44, y, 28, 10, 3), '#a86f4a')); p.fill(ellipse(34, -152, 36, 26), '#fff3e4', 0.8); };
const bolt = (p: Pen): void => { p.fill(rect(-9, -34, 18, 38, 3), '#b8a08a'); p.fill(rect(-20, -48, 40, 18, 5), '#d4bca0'); };
const ring = (p: Pen, y: number, d: number, c: string): void => { p.shape(star(0, y, 9, d / 2, d * 0.39), c, 8); p.shape(ellipse(0, y, d * 0.66, d * 0.66), '#fff3d4', 5); };

/** 24 齒輪鐘塔 */
export const clockArt = theme({
  sky: sky('#f0b880', '#fff0d0', (p) => { cog(p, 180, 150, 90, '#f7cf9c', '#f3bd84'); cog(p, 790, 100, 70, '#f7cf9c', '#f3bd84'); }),
  clouds: ['#fff8ea', '#fbe0bc'],
  hills: ['#e8b888', '#d49e70'],
  far: [belfry('#f0c89a', '#d9946a'), works], mid: [works, belfry('#e8b080', '#a8705a')], near: [belfry('#dca078', '#7fa8a0'), pipes], road: [bolt, (p) => cog(p, 0, -24, 28, '#d9a04a')],
  ground: { top: '#d9b088', shade: '#f5d8b0', base: '#9a6c50', spot: '#835a42', bands: ['#7fb0a8', '#6a4634'], deep: '#8a6048', edge: 'brick' },
  pit: ['#7a5644', '#40291f'],
  platform: ['#b87c50', '#f0cc94', '#7f5236'],
  looks: {
    low: [
      // 鬧鐘
      standing(80, 74, (p) => { [-17, 17].forEach((x) => { p.shape(ellipse(x, -56, 24, 20, x / 40), '#ffc94a', 6); p.line(path(`M${x}-6L${x * 1.4} 2`), 9); }); p.shape(ellipse(0, -29, 58, 58), '#5fb0a8'); p.shape(ellipse(0, -29, 42, 42), '#fffaf0', 4); p.face(0, -30, 0.75, 'mad'); }),
      standing(78, 66, (p) => { ring(p, -32, 68, '#d99a44'); p.face(0, -32, 0.8, 'mad'); }),
      // 彈簧
      standing(68, 68, (p) => { for (const [w, c] of [[13, '#2c2f63'], [6, '#a8b0c8']] as const) p.line(path('M-20-2H20L-20-12H20L-20-22H20'), w, c); p.shape(rect(-28, -62, 56, 36, 12), '#e8806a', 7); p.face(0, -44, 0.85, 'mad'); }),
    ],
    tall: [
      // 沙漏
      standing(74, 156, (p) => { form(p, 'M-24-134H24Q26-94 6-74Q26-54 24-10H-24Q-26-54-6-74Q-26-94-24-134Z', '#e4f6fa', 7); p.fill(path('M-18-110H18Q14-90 0-78Q-14-90-18-110ZM-20-14Q-10-44 0-46Q10-44 20-14Z'), '#ffce5a'); [-146, -12].forEach((y) => p.shape(rect(-34, y, 68, 14, 5), '#b87c50', 7)); p.face(0, -32, 0.75, 'mad'); }),
      // 老爺鐘
      standing(72, 160, (p) => { p.shape(rect(-26, -118, 52, 120, 6), '#b8744c', 8); form(p, 'M-32-114Q-30-150 0-152Q30-150 32-114Z', '#d08c5c', 7); p.shape(ellipse(0, -112, 46, 46), '#fffaf0', 5); p.shape(rect(-14, -76, 28, 64, 6), '#7f4e38', 4); p.line(path('M0-74V-34'), 4, '#ffc94a'); p.fill(ellipse(0, -30, 17, 17), '#ffc94a'); p.face(0, -112, 0.78, 'mad'); }),
    ],
    hang: [
      // 鐘擺
      hanging('#d9a04a', 48, (p) => { p.shape(ellipse(0, 2, 90, 90), '#ffc94a', 9); p.shape(ellipse(0, 2, 68, 68), '#ffe39a', 4); p.face(0, 2, 1.15, 'mad'); }),
      hanging('#a8866a', 48, (p) => { ring(p, 0, 94, '#5fa8a0'); p.face(0, 0, 1.05, 'mad'); }),
    ],
    bob: [
      // 懷錶
      flyer((p) => { wings('#fff0cf')(p); p.shape(rect(-6, -62, 12, 12, 4), '#8a94b8', 5); p.shape(ellipse(0, -27, 52, 52), '#8a94b8', 7); p.fill(ellipse(0, -27, 38, 38), '#fffaf0'); p.face(0, -28, 0.72, 'mad'); }),
      floater('#e8906a', (p) => p.shape(star(0, -26, 9, 38, 30), '#b8a08a', 6)),
    ],
    // 砝碼
    drop: [standing(70, 74, (p) => { p.line(ellipse(0, -58, 24, 22), 13); p.line(ellipse(0, -58, 24, 22), 6, '#d9a04a'); form(p, 'M-18-50H18L30 0H-30Z', '#d9a04a', 8); p.face(0, -21, 0.85, 'mad'); })],
    // 發條鼠
    walk: [walker('#8a94b0', (p) => { p.line(path('M24-26H38M38-36V-16'), 8, '#ffc94a'); [-16, 10].forEach((x) => p.shape(ellipse(x, -50, 24, 24), '#c4ccdc', 6)); p.shape(ellipse(0, -25, 56, 46), '#aeb8cc', 7); p.fill(ellipse(-30, -22, 10, 9), '#ff8f8f'); p.face(-6, -27, 0.78, 'mad'); })],
    // 咕咕鳥
    fly: [diver((p) => { [-1, 1].forEach((s) => form(p, `M${s * 12}-34Q${s * 32}-60 ${s * 50}-42Q${s * 40}-22 ${s * 14}-16Z`, '#5fa8a0', 6)); p.shape(ellipse(0, -26, 48, 46), '#8fd0c4', 7); form(p, 'M-6-48Q-4-64 6-62Q4-54 10-48Z', '#e8806a', 4); form(p, 'M-16-22L-38-16L-16-9Z', '#ffc23d', 5); p.face(-3, -29, 0.75, 'mad'); })],
  },
  treats: [
    (p) => { p.shape(ellipse(0, 0, 38, 38), '#ffd76a'); p.fill(ellipse(0, 0, 27, 27), '#fffaf0'); eyes(p, 0, 5); p.line(path('M0-11V-6'), 3); },
    (p) => { p.shape(star(0, 0, 8, 21, 16), '#e8a868', 6); eyes(p, 0, 5); },
    (p) => { p.shape(rect(-19, -12, 38, 26, 6), '#8a5a44'); p.fill(rect(-13, -7, 11, 7, 2), '#b07c60'); p.fill(rect(2, -7, 11, 7, 2), '#b07c60'); eyes(p, 7); },
    (p) => { form(p, 'M-16-10H16L11 19H-11Z', '#8fd0c4'); p.fill(ellipse(0, -9, 28, 8), '#fff3dc'); eyes(p, 5, 5); },
    (p) => { p.line(path('M0 0V20M0 12H8M0 19H9'), 9); p.line(path('M0 0V20M0 12H8M0 19H9'), 4, '#ffc94a'); p.shape(ellipse(0, -8, 28, 26), '#ffc94a'); eyes(p, -8, 5); },
  ],
  big: (p) => { p.shape(ellipse(0, 28, 78, 15), '#fffaf0', 6); p.shape(rect(-33, -4, 66, 32, 9), '#a86a4a', 7); p.fill(path('M-33 2V-2Q-32-6-26-6H26Q32-6 33-2V4Q22 14 14 4Q4 14-6 4Q-18 14-33 2Z'), '#fff3dc'); p.shape(ellipse(0, -20, 34, 34), '#ffd76a', 5); p.fill(ellipse(0, -20, 24, 24), '#fffaf0'); p.line(path('M0-28V-20L6-17'), 3.5); p.face(0, 17, 0.7); },
  motes: [(p) => p.fill(star(0, 0, 8, 9, 6), '#e0a860'), (p) => p.fill(ellipse(0, 0, 6, 6), '#fff0c4'), (p) => p.fill(star(0, 0, 7, 7, 4.5), '#8fc4bc')],
});
