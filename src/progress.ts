import { PAIRS } from './core/pairs';
import { isPenguin } from './core/penguins';
import { SaveStore } from './core/save';

const browserStorage = (): Storage | null => {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
};

/** 開發時網址加 ?try=strawberry 可直接試玩某隻企鵝與搭檔；進度只在記憶體，不動存檔 */
const trial = import.meta.env.DEV ? new URLSearchParams(location.search).get('try') : null;

/** 整個遊戲共用的進度 */
export const progress = new SaveStore(trial ? null : browserStorage());

if (isPenguin(trial)) {
  const pet = PAIRS[trial] ?? null;
  progress.update((d) => {
    d.penguins[trial] = 1;
    d.penguin = trial;
    if (pet) d.pets[pet] = 1;
    d.pet = pet;
  });
}
