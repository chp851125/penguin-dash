import { expect, it } from 'vitest';
import { MAPS } from '../src/core/maps';

it('共 10 張地圖，名稱與節奏都不同', () => {
  expect(MAPS).toHaveLength(10);
  expect(new Set(MAPS.map((m) => m.name)).size).toBe(10);
  expect(new Set(MAPS.map((m) => JSON.stringify(m.weights))).size).toBe(10);
});
