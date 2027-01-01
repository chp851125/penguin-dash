import { expect, it } from 'vitest';
import { advise } from '../src/core/advice';

it('依最常犯的失誤推薦寶物，已經帶著的換下一件，沒什麼失誤就不說', () => {
  const none = { high: 0, low: 0, foe: 0, pit: 0 };
  expect(advise({ ...none, low: 1 }, [])).toBe('');
  expect(advise({ ...none, high: 3, low: 1 }, [])).toContain('工程帽');
  expect(advise({ ...none, high: 3, low: 1 }, ['hardhat'])).toContain('泡泡手環');
  expect(advise({ ...none, low: 2, pit: 1 }, [])).toContain('小雨傘');
});
