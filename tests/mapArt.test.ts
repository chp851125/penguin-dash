import { expect, it } from 'vitest';
import { MAP_ART } from '../src/art/maps';
import { MAPS } from '../src/core/maps';
import { OBSTACLE_BOX, type ObstacleKind } from '../src/core/obstacles';

it('每張地圖都有全部障礙的造型、專屬食物與飄落物', () => {
  for (const { id } of MAPS) {
    const art = MAP_ART[id];
    for (const kind of Object.keys(OBSTACLE_BOX) as ObstacleKind[]) expect(art.looks[kind]?.length, `${id} ${kind}`).toBeGreaterThan(0);
    expect(Object.values(art.looks).flat().length, id).toBeGreaterThanOrEqual(16);
    expect(art.treats?.length, id).toBeGreaterThanOrEqual(5);
    expect(art.bigTreat && art.ambient?.length, id).toBeTruthy();
  }
});
