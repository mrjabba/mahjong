import { describe, expect, test } from 'vitest';
import type { Tile } from '../src/logic/board';
import { hint, newGame, shuffle, statusOf, tap, tryShuffle, undo, type Game } from '../src/logic/game';
import { seededRng } from '../src/logic/rng';
import type { FaceId } from '../src/logic/tiles';

const t = (id: number, face: FaceId, x: number, y: number, z = 0): Tile => ({ id, face, pos: { x, y, z } });
const four = () => [t(1, 'dots-1', 0, 0), t(2, 'dots-1', 0, 2), t(3, 'dots-2', 0, 4), t(4, 'dots-2', 0, 6)];
const gameOf = (tiles: Tile[], selected: number | null = null): Game => ({
  levelId: 'test',
  tiles,
  selected,
  history: [],
  status: statusOf(tiles),
});

describe('game', () => {
  test('tap free tile selects', () => {
    const r = tap(gameOf(four()), 1);
    expect(r.result).toBe('selected');
    expect(r.game.selected).toBe(1);
  });

  test('tap selected tile deselects', () => {
    const r = tap(gameOf(four(), 1), 1);
    expect(r.result).toBe('deselected');
    expect(r.game.selected).toBeNull();
  });

  test('tap blocked tile is blocked and unchanged', () => {
    const g = gameOf([t(1, 'dots-1', 0, 0), t(2, 'dots-1', 0, 0, 1)]);
    const r = tap(g, 1);
    expect(r.result).toBe('blocked');
    expect(r.game).toEqual(g);
  });

  test('tap non-matching free tile moves selection', () => {
    const r = tap(gameOf(four(), 1), 3);
    expect(r.result).toBe('selected');
    expect(r.game.selected).toBe(3);
    expect(r.game.tiles).toHaveLength(4);
  });

  test('matching pair is removed and recorded, input unchanged', () => {
    const g = gameOf(four(), 1);
    const snapshot = structuredClone(g);
    const r = tap(g, 2);
    expect(r.result).toBe('matched');
    expect(r.game.tiles).toHaveLength(2);
    expect(r.game.history).toHaveLength(1);
    expect(r.game.selected).toBeNull();
    expect(g).toEqual(snapshot);
  });

  test('clearing board sets won and further taps ignored', () => {
    const g = gameOf([t(1, 'dots-1', 0, 0), t(2, 'dots-1', 0, 2)], 1);
    const r = tap(g, 2);
    expect(r.game.status).toBe('won');
    expect(tap(r.game, 1).result).toBe('ignored');
  });

  test('no free pair sets stuck', () => {
    // tiles 3 and 4 sit on top and differ; 1 and 2 are covered
    const tiles = [t(1, 'dots-1', 0, 0), t(2, 'dots-2', 0, 2), t(3, 'dots-2', 0, 0, 1), t(4, 'dots-1', 0, 2, 1)];
    expect(statusOf(tiles)).toBe('stuck');
  });

  test('undo restores last pair', () => {
    const r = tap(gameOf(four(), 1), 2);
    const u = undo(r.game);
    expect(u.tiles).toHaveLength(4);
    expect(u.history).toHaveLength(0);
    expect(u.status).toBe('playing');
  });

  test('undo after a win returns to playing', () => {
    const g = tap(gameOf([t(1, 'dots-1', 0, 0), t(2, 'dots-1', 0, 2)], 1), 2).game;
    expect(undo(g).status).toBe('playing');
  });

  test('undo with empty history is a no-op', () => {
    const g = gameOf(four());
    expect(undo(g)).toEqual(g);
  });

  test('shuffle clears history and selection, keeps ids', () => {
    const g = tap(gameOf(four(), 1), 2).game;
    const s = shuffle({ ...g, selected: 3 }, seededRng(1));
    expect(s.history).toEqual([]);
    expect(s.selected).toBeNull();
    expect(s.tiles.map((x) => x.id).sort()).toEqual([3, 4]);
  });

  test('undo after shuffle is a no-op', () => {
    const s = shuffle(tap(gameOf(four(), 1), 2).game, seededRng(1));
    expect(undo(s)).toEqual(s);
  });

  test('hint returns a free matching pair', () => {
    const h = hint(gameOf(four()));
    expect(h).not.toBeNull();
    expect(new Set(h)).toEqual(new Set([1, 2]));
  });

  test('newGame deals all level positions', () => {
    const positions = [0, 2, 4, 6].map((y) => ({ x: 0, y, z: 0 }));
    const g = newGame('lvl', positions, seededRng(3));
    expect(g.tiles).toHaveLength(4);
    expect(g.status).toBe('playing');
    expect(g.levelId).toBe('lvl');
  });
});

describe('tryShuffle', () => {
  test('returns a reshuffled game when possible', () => {
    const g = tryShuffle(gameOf(four()), seededRng(1));
    expect(g?.tiles).toHaveLength(4);
  });
  test('returns null when no reshuffle can clear the tiles (two stacked tiles)', () => {
    expect(tryShuffle(gameOf([t(1, 'dots-1', 0, 0), t(2, 'dots-1', 0, 0, 1)]), seededRng(1))).toBeNull();
  });
});
