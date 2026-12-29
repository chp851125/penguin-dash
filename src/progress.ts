import { SaveStore } from './core/save';

const browserStorage = (): Storage | null => {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
};

/** 整個遊戲共用的進度 */
export const progress = new SaveStore(browserStorage());
