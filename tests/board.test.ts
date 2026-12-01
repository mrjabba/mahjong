import { test, expect } from 'vitest';
import { isFree, freeIds, findPair, type Tile } from '../src/logic/board';
import type { FaceId } from '../src/logic/tiles';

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
test('findPair returns free matching pair', () => expect(findPair([t(1,0,0,0,'dots-1'),t(2,4,0,0,'dots-1')])).toEqual([1,2]));
test('findPair ignores blocked match', () => expect(findPair([t(1,0,0,0,'dots-1'),t(2,2,0,0,'dots-1'),t(3,4,0,0,'dots-2')])).toBeNull());
