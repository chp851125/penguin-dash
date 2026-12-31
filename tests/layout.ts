import type { Sim } from '../src/core/sim';

/** 只看障礙配置、不需要點心路線時，省下大半計算 */
export function skipRoutes(sim: Sim): Sim {
  const prepare = sim['prepare'].bind(sim);
  sim['prepare'] = () => {
    prepare(0);
    if (sim['plan']) sim['plan'].routes ??= [[]];
  };
  return sim;
}

/** 不死、什麼都不按地跑一段，記下經過的所有障礙與斷層位置 */
export function layout(sim: Sim, meters: number, onStep: (sim: Sim) => void = () => {}): string[] {
  const seen = new Set<string>();
  skipRoutes(sim);
  while (sim.x < meters * 10) {
    sim.hp = 100;
    // 不受傷也不掉坑，才能一路看完配置
    sim.grace = 1;
    if (sim.over) throw new Error('不該結束');
    onStep(sim);
    sim.advance(1 / 60, { jump: false, slide: false });
    sim.obstacles.forEach((o) => seen.add(`${o.kind}@${o.x.toFixed(3)}`));
    sim.pits.forEach((p) => seen.add(`pit@${p.x.toFixed(3)}`));
  }
  return [...seen];
}
