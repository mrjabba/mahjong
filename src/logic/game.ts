import { findPair, isFree, type Position, type Tile } from './board';
import { deal, reshuffle } from './deal';
import type { Rng } from './rng';
import { matches } from './tiles';

export type Status = 'playing' | 'won' | 'stuck';
export type Game = {
  levelId: string;
  tiles: Tile[];
  selected: number | null;
  history: Tile[][];
  status: Status;
};
export type TapResult = 'selected' | 'deselected' | 'matched' | 'blocked' | 'ignored';

export function statusOf(tiles: readonly Tile[]): Status {
  if (tiles.length === 0) return 'won';
  return findPair(tiles) === null ? 'stuck' : 'playing';
}

export function newGame(levelId: string, positions: readonly Position[], rng: Rng): Game {
  const { tiles } = deal(positions, rng);
  return { levelId, tiles, selected: null, history: [], status: statusOf(tiles) };
}

export function tap(g: Game, id: number): { game: Game; result: TapResult } {
  if (g.status === 'won') return { game: g, result: 'ignored' };
  const tile = g.tiles.find((x) => x.id === id);
  if (!tile) return { game: g, result: 'ignored' };
  if (!isFree(g.tiles, id)) return { game: g, result: 'blocked' };
  if (g.selected === id) return { game: { ...g, selected: null }, result: 'deselected' };
  const sel = g.selected === null ? undefined : g.tiles.find((x) => x.id === g.selected);
  if (!sel || !matches(sel.face, tile.face)) {
    return { game: { ...g, selected: id }, result: 'selected' };
  }
  const tiles = g.tiles.filter((x) => x.id !== id && x.id !== sel.id);
  return {
    game: { ...g, tiles, selected: null, history: [...g.history, [sel, tile]], status: statusOf(tiles) },
    result: 'matched',
  };
}

export function undo(g: Game): Game {
  if (g.history.length === 0) return g;
  const tiles = [...g.tiles, ...g.history[g.history.length - 1]];
  return { ...g, tiles, selected: null, history: g.history.slice(0, -1), status: statusOf(tiles) };
}

export function hint(g: Game): [number, number] | null {
  return findPair(g.tiles);
}

export function shuffle(g: Game, rng: Rng): Game {
  if (g.tiles.length === 0) return g;
  const { tiles } = reshuffle(g.tiles, rng);
  return { ...g, tiles, selected: null, history: [], status: statusOf(tiles) };
}

/** Like shuffle, but null when no arrangement of the remaining tiles can be cleared. */
export function tryShuffle(g: Game, rng: Rng): Game | null {
  try {
    return shuffle(g, rng);
  } catch {
    return null;
  }
}
