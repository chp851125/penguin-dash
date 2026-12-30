import { expect, it } from 'vitest';
import { buildStats } from '../src/core/loadout';
import { MAPS } from '../src/core/maps';
import { PENGUIN_IDS } from '../src/core/penguins';
import { Sim } from '../src/core/sim';
import { Bot } from './bot';

/** 每隻企鵝帶搭檔跑完一場。分成數個測試檔平行執行 */
export const checkBalance = (part: number, parts: number): void => it.each(PENGUIN_IDS.filter((_, i) => i % parts === part))('%s 和搭檔跑完一場，分數在合理範圍', (id) => {
  const sim = new Sim({ map: MAPS[2], seed: 11, stats: buildStats({ penguin: id, pet: id }) });
  const bot = new Bot();
  while (!sim.over && sim.time < 180) {
    const input = bot.next(sim);
    // 飛行時跟著點心高度上下
    const snack = sim.items.find((i) => i.x > sim.x + 60);
    sim.advance(1 / 60, { ...input, held: Boolean(snack && sim.skills.flying && snack.h > sim.body.h + 45) });
  }
  expect(sim.over).toBe(true);
  expect(sim.total).toBeGreaterThan(4000);
  expect(sim.total).toBeLessThan(26000);
}, 40000);
