import { test, expect } from 'vitest';
import { isFree, freeIds, findPair, type Tile } from '../src/logic/board';
import type { FaceId } from '../src/logic/tiles';
import { levelById } from '../src/levels/levels';

const t = (id: number, x: number, y: number, z: number, face = 'dots-1'): Tile => ({
  id,
  pos: { x, y, z },
  face: face as FaceId,
});

test('lone tile is free', () => expect(isFree([t(1,0,0,0)], 1)).toBe(true));
test('middle of a row of three is blocked', () => expect(isFree([t(1,0,0,0),t(2,2,0,0),t(3,4,0,0)], 2)).toBe(false));
test('row ends are free', () => expect(freeIds([t(1,0,0,0),t(2,2,0,0),t(3,4,0,0)]).sort()).toEqual([1,3]));
test('half-offset neighbour blocks side', () => expect(isFree([t(1,0,0,0),t(2,2,1,0),t(3,-2,-1,0)], 1)).toBe(false));
test('tile covered by half-overlapping tile above', () => expect(isFree([t(1,0,0,0),t(2,1,1,1)], 1)).toBe(false));
test('tile above with no overlap does not cover', () => expect(isFree([t(1,0,0,0),t(2,2,0,1)], 1)).toBe(true));
test('tile covered two layers up with nothing at z+1 is not free', () => expect(isFree([t(1,0,0,0),t(2,1,1,2)], 1)).toBe(false));
test('bridge deck (z=3) covers the corner tiles under it', () => {
  const bridge = levelById('bridge')!.positions.map((pos, id) => ({ id, pos }));
  const idAt = (x: number, y: number, z: number) => bridge.find((p) => p.pos.x === x && p.pos.y === y && p.pos.z === z)!.id;
  for (const [x, y, z] of [[2,0,0],[10,0,0],[0,0,1],[12,0,1]]) expect(isFree(bridge, idAt(x, y, z)), `${x},${y},${z}`).toBe(false);
});
test('findPair returns free matching pair', () => expect(findPair([t(1,0,0,0,'dots-1'),t(2,4,0,0,'dots-1')])).toEqual([1,2]));
test('findPair ignores blocked match', () => expect(findPair([t(1,0,0,0,'dots-1'),t(2,2,0,0,'dots-1'),t(3,4,0,0,'dots-2')])).toBeNull());
