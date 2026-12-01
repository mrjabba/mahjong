import { describe, expect, test } from 'vitest';
import { freeIds, type Position, type Tile } from '../src/logic/board';
import { deal, reshuffle } from '../src/logic/deal';
import { seededRng } from '../src/logic/rng';
import { fullSet, matches } from '../src/logic/tiles';

const pyramid: Position[] = [];
for (const x of [0, 2, 4, 6]) for (const y of [0, 2, 4, 6]) pyramid.push({ x, y, z: 0 });
for (const x of [2, 4]) for (const y of [2, 4]) pyramid.push({ x, y, z: 1 });

function replay(tiles: readonly Tile[], solution: [number, number][]) {
  let rem = [...tiles];
  for (const [a, b] of solution) {
    const free = freeIds(rem);
    expect(free).toContain(a);
    expect(free).toContain(b);
    const fa = rem.find((t) => t.id === a)!.face;
    const fb = rem.find((t) => t.id === b)!.face;
    expect(matches(fa, fb)).toBe(true);
    rem = rem.filter((t) => t.id !== a && t.id !== b);
  }
  expect(rem).toEqual([]);
}

describe('deal', () => {
  test('is solvable via its solution', () => {
    const d = deal(pyramid, seededRng(1));
    expect(d.tiles).toHaveLength(20);
    replay(d.tiles, d.solution);
  });
  test('is deterministic per seed', () =>
    expect(deal(pyramid, seededRng(7)).tiles).toEqual(deal(pyramid, seededRng(7)).tiles));
  test('of 144 positions uses the full set exactly', () => {
    const grid: Position[] = [];
    for (let x = 0; x < 24; x += 2) for (let y = 0; y < 24; y += 2) grid.push({ x, y, z: 0 });
    const d = deal(grid, seededRng(5));
    expect(d.tiles.map((t) => t.face).sort()).toEqual(fullSet().sort());
    replay(d.tiles, d.solution);
  });
  test('odd position count throws', () =>
    expect(() => deal(pyramid.slice(1), seededRng(1))).toThrow('cannot deal layout'));
});

describe('reshuffle', () => {
  test('keeps ids and positions and is solvable', () => {
    const d = deal(pyramid, seededRng(2));
    const gone = new Set(d.solution.slice(0, 2).flat());
    const rest = d.tiles.filter((t) => !gone.has(t.id));
    const r = reshuffle(rest, seededRng(9));
    expect(r.tiles.map((t) => [t.id, t.pos])).toEqual(rest.map((t) => [t.id, t.pos]));
    replay(r.tiles, r.solution);
  });
  test('pairs mixed seasons', () => {
    const tiles: Tile[] = [
      { id: 0, pos: { x: 0, y: 0, z: 0 }, face: 'season-spring' },
      { id: 1, pos: { x: 4, y: 0, z: 0 }, face: 'season-winter' },
    ];
    const r = reshuffle(tiles, seededRng(3));
    replay(r.tiles, r.solution);
  });
  test('odd class count throws', () => {
    const tiles: Tile[] = [
      { id: 0, pos: { x: 0, y: 0, z: 0 }, face: 'dots-1' },
      { id: 1, pos: { x: 4, y: 0, z: 0 }, face: 'dots-2' },
    ];
    expect(() => reshuffle(tiles, seededRng(1))).toThrow('cannot deal layout');
  });
  test('unsolvable layout throws after retries', () => {
    const tiles: Tile[] = [
      { id: 0, pos: { x: 0, y: 0, z: 0 }, face: 'dots-1' },
      { id: 1, pos: { x: 0, y: 0, z: 1 }, face: 'dots-1' },
      { id: 2, pos: { x: 0, y: 0, z: 2 }, face: 'dots-1' },
      { id: 3, pos: { x: 0, y: 0, z: 3 }, face: 'dots-1' },
    ];
    expect(() => reshuffle(tiles, seededRng(1))).toThrow('cannot deal layout');
  });
});
