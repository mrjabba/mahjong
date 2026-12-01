import { describe, expect, test } from 'vitest';
import { LEVELS } from '../src/levels/levels';
import type { Tile } from '../src/logic/board';
import { statusOf, type Game } from '../src/logic/game';
import { controls, levelState, playTap, stuckActions, unlockAfterWin } from '../src/ui/app';

const t = (id: number, x: number): Tile => ({ id, face: 'dots-1', pos: { x, y: 0, z: 0 } });
const gameOf = (tiles: Tile[], history: Tile[][] = []): Game => ({
  levelId: 'pond',
  tiles,
  selected: null,
  history,
  status: statusOf(tiles),
});

describe('app helpers', () => {
  test('winning a level unlocks the next, never past the last, never backwards', () => {
    expect(unlockAfterWin(0, 0)).toBe(1);
    expect(unlockAfterWin(5, 2)).toBe(5);
    expect(unlockAfterWin(LEVELS.length - 1, LEVELS.length - 1)).toBe(LEVELS.length - 1);
  });

  test('level states: beaten below unlocked, current at it, locked above', () => {
    expect(levelState(0, 2)).toBe('beaten');
    expect(levelState(2, 2)).toBe('current');
    expect(levelState(3, 2)).toBe('locked');
  });

  test('controls: fresh game allows hint and shuffle, not undo', () => {
    expect(controls(gameOf([t(1, 0), t(2, 4)]))).toEqual({ undo: false, hint: true, shuffle: true });
  });

  test('controls: undo enabled with history', () => {
    expect(controls(gameOf([t(1, 0), t(2, 4)], [[t(3, 8), t(4, 12)]])).undo).toBe(true);
  });

  test('controls: all disabled once won', () => {
    expect(controls(gameOf([], [[t(1, 0), t(2, 4)]]))).toEqual({ undo: false, hint: false, shuffle: false });
  });

  test('controls: stuck game has no hint but can shuffle and undo', () => {
    const top: Tile = { id: 2, face: 'dots-1', pos: { x: 0, y: 0, z: 1 } };
    const stuck = gameOf([t(1, 0), top], [[t(3, 8), t(4, 12)]]);
    expect(stuck.status).toBe('stuck');
    expect(controls(stuck)).toEqual({ undo: true, hint: false, shuffle: true });
  });

  test('stuckActions: shuffle is primary when a reshuffle is possible', () => {
    expect(stuckActions(gameOf([t(1, 0)], [[t(3, 8), t(4, 12)]]), true)).toEqual({ shuffle: true, undo: true, primary: 'shuffle' });
  });

  test('stuckActions: no shuffle when impossible; undo primary with history, else restart', () => {
    expect(stuckActions(gameOf([t(1, 0)], [[t(3, 8), t(4, 12)]]), false)).toEqual({ shuffle: false, undo: true, primary: 'undo' });
    expect(stuckActions(gameOf([t(1, 0)]), false)).toEqual({ shuffle: false, undo: false, primary: 'restart' });
  });

  test('playTap: winning match returns the won game and the unlock together', () => {
    const g = { ...gameOf([t(1, 0), t(2, 4)]), selected: 1 };
    const r = playTap(g, 0, 2);
    expect(r.result).toBe('matched');
    expect(r.game.status).toBe('won');
    expect(r.unlocked).toBe(1);
  });

  test('playTap: non-winning tap leaves unlocked alone', () => {
    const r = playTap(gameOf([t(1, 0), t(2, 4), t(3, 8), t(4, 12)]), 3, 1);
    expect(r.result).toBe('selected');
    expect(r.unlocked).toBe(3);
  });
});
