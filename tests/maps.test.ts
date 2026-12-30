import { expect, it } from 'vitest';
import { MAPS } from '../src/core/maps';

it('共 16 張地圖，名稱與節奏都不同', () => {
  expect(MAPS).toHaveLength(16);
  expect(new Set(MAPS.map((m) => m.name)).size).toBe(16);
  expect(new Set(MAPS.map((m) => JSON.stringify(m.weights))).size).toBe(16);
});
