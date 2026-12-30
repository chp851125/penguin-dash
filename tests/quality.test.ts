import { expect, test } from 'vitest';
import { mapById } from '../src/core/maps';
import { Quality } from '../src/core/quality';
import { Sim } from '../src/core/sim';

const run = (q: Quality, ms: (scale: number) => number, frames = 1000): void => {
  for (let i = 0; i < frames; i++) q.feed(ms(q.scale));
};

test('跑得順就維持原畫質，偶爾卡一下不算', () => {
  const q = new Quality();
  for (let i = 0; i < 1000; i++) q.feed(i % 50 ? 16.7 : 300);
  expect(q.scale).toBe(1);
});

test('畫素太多才慢的裝置會降低解析度', () => {
  const q = new Quality();
  run(q, (scale) => Math.max(16.7, 30 * scale * scale));
  expect(q.scale).toBe(0.75);
});

test('降了也沒用（省電模式鎖 30 幀）就恢復原畫質', () => {
  const q = new Quality();
  run(q, () => 33.3);
  expect(q.scale).toBe(1);
});

test('任何更新率下，畫面每幀捲動的距離都一樣', () => {
  for (const hz of [60, 90, 120, 144]) {
    const sim = new Sim({ map: mapById('cupcake') });
    const moves: number[] = [];
    for (let i = 0, last = 0; i < hz; i++) {
      sim.advance(1 / hz, { jump: false, slide: false });
      if (i > 5) moves.push(sim.viewX - last);
      last = sim.viewX;
    }
    expect(Math.max(...moves) - Math.min(...moves)).toBeLessThan(0.1);
  }
});
