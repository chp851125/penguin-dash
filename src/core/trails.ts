import type { ItemKind } from './items';
import type { Step } from './route';

/**
 * 食物沿著路線的排法。每一種都看得出要往哪裡走，但長得不一樣；一段換一種，同一張地圖才不會從頭到尾都是同一條線。
 * 主要的一排（點心）一定吃得到；多疊的幾排是小糖豆，站著跑過去就碰得到。
 */
export type TrailId = 'line' | 'band' | 'beads' | 'dashes' | 'coins' | 'crown' | 'rainbow' | 'zigzag' | 'gems' | 'columns' | 'pairs' | 'steps';

export interface Point { x: number; h: number; move: Step['move'] }
export interface Crumb { kind: ItemKind; x: number; h: number }

/** 第二排、第三排比第一排高多少：企鵝的頭還碰得到 */
const ROW = 32;
const cycle = (codes: string, n: number): string => codes[n % codes.length];
const KIND: Record<string, ItemKind> = { o: 'jelly', c: 'coin', B: 'bigJelly' };

/** 每一跳的最高點 */
function peaks(points: readonly Point[]): Set<number> {
  const found = new Set<number>();
  for (let i = 0; i < points.length; i++) {
    if (points[i].move !== 'air') continue;
    let top = i;
    for (; i < points.length && points[i].move === 'air'; i++) if (points[i].h > points[top].h) top = i;
    found.add(top);
  }
  return found;
}

/** count：這一趟到目前鋪過幾顆，讓節奏接得下去 */
export function layTrail(id: TrailId, points: readonly Point[], count: number): Crumb[] {
  const list: Crumb[] = [];
  const top = id === 'crown' ? peaks(points) : null;
  points.forEach(({ x, h, move }, i) => {
    const n = count + i;
    const add = (kind: ItemKind, up = 0): void => { list.push({ kind, x, h: h + up }); };
    const over = (rows: number): void => { if (move !== 'slide') for (let r = 1; r <= rows; r++) add('bean', r * ROW); };
    const on = (codes: string): void => { const code = cycle(codes, n); if (code !== '.') add(KIND[code]); };
    switch (id) {
      case 'line': return on('ooocooocooocoooBooocooc');
      case 'band': on('ooooooc'); return over(1);
      case 'beads': return on('ccoooo');
      case 'dashes': return on(move === 'air' ? 'oooc' : 'ooooc..');
      case 'coins': return on('cccccooooooooo');
      case 'crown':
        if (top!.has(i)) return add('bigJelly');
        return add(top!.has(i - 1) || top!.has(i + 1) ? 'coin' : n % 9 ? 'jelly' : 'coin');
      case 'rainbow': on('oooooc'); return move === 'air' ? over(2) : undefined;
      // 上下起伏；跳起來和蹲著時照原本的高度
      case 'zigzag': return add(n % 6 ? 'jelly' : 'coin', move === 'run' ? [0, 18, 36, 18][n % 4] : 0);
      case 'gems': return on('ooBooooo');
      case 'columns':
        if (move !== 'run') return on('oooc');
        if (n % 3) return undefined;
        add('coin');
        return over(2);
      case 'pairs': on('ooooooooc'); return n % 2 ? over(1) : undefined;
      case 'steps': return add(n % 5 === 4 ? 'coin' : 'jelly', move === 'run' ? (n % 5) * 11 : 0);
    }
  });
  return list;
}
