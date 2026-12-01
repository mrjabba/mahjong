import { describe, expect, test } from 'vitest';
import { DEFAULT_SAVE, loadSave, openStorage, storeSave } from '../src/logic/save';
import { LEVELS } from '../src/levels/levels';
import { newGame } from '../src/logic/game';
import { seededRng } from '../src/logic/rng';

const fake = (raw?: string) => ({ getItem: () => raw ?? null });
const mem = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
};
const lvl = LEVELS[0];
const freshGame = () => newGame(lvl.id, lvl.positions, seededRng(1));
const withGame = (game: unknown) => fake(JSON.stringify({ ...DEFAULT_SAVE, game }));

describe('save', () => {
  test('empty storage gives defaults', () => {
    expect(loadSave(fake())).toEqual(DEFAULT_SAVE);
    expect(loadSave(fake())).not.toBe(DEFAULT_SAVE);
  });

  test('round trip preserves data', () => {
    const s = mem();
    const data = {
      ...DEFAULT_SAVE,
      unlocked: 1,
      currentLevelId: LEVELS[1].id,
      settings: { tileSet: 'modern' as const, beginnerNumbers: false },
    };
    storeSave(s, data);
    expect(loadSave(s)).toEqual(data);
    const full = { ...DEFAULT_SAVE, game: freshGame() };
    storeSave(s, full);
    expect(loadSave(s)).toEqual(full);
  });

  test('round trip keeps history', () => {
    const g = freshGame();
    const a = g.tiles[0];
    const b = g.tiles.find((u) => u.id !== a.id)!;
    const played = { ...g, tiles: g.tiles.filter((t) => t !== a && t !== b), history: [[a, b]] };
    const s = mem();
    storeSave(s, { ...DEFAULT_SAVE, game: played });
    expect(loadSave(s).game?.history).toEqual([[a, b]]);
  });

  test('loadSave ignores corrupt and mismatched data', () => {
    const bad = { id: 0, pos: { x: 99, y: 99, z: 9 }, face: 'dots-1' };
    const g = { levelId: lvl.id, tiles: [bad], selected: null, history: [], status: 'playing' };
    for (const raw of [
      'not json',
      'null',
      '[]',
      '{"version":99}',
      JSON.stringify({ ...DEFAULT_SAVE, currentLevelId: 'gone' }),
      JSON.stringify({ ...DEFAULT_SAVE, game: g }),
    ])
      expect(() => loadSave(fake(raw))).not.toThrow();
    expect(loadSave(fake(JSON.stringify({ ...DEFAULT_SAVE, currentLevelId: 'gone' }))).currentLevelId).toBe(LEVELS[0].id);
    expect(loadSave(withGame(g)).game).toBeNull();
    expect(loadSave(fake('not json'))).toEqual(DEFAULT_SAVE);
  });

  test('game with bad face, duplicate ids, bad history, or other level is dropped', () => {
    const g = freshGame();
    const t0 = g.tiles[0];
    const variants = [
      { ...g, tiles: [{ ...t0, face: 'nope' }, ...g.tiles.slice(1)] },
      { ...g, tiles: [t0, { ...g.tiles[1], id: t0.id }, ...g.tiles.slice(2)] },
      { ...g, history: [[t0]] },
      { ...g, history: [[{ ...t0, id: 999 }, { ...t0, id: 998 }]] },
      { ...g, levelId: LEVELS[1].id },
    ];
    for (const v of variants) expect(loadSave(withGame(v)).game).toBeNull();
  });

  test('selected not in tiles becomes null; status is recomputed', () => {
    const out = loadSave(withGame({ ...freshGame(), selected: 12345, status: 'won' })).game!;
    expect(out.selected).toBeNull();
    expect(out.status).not.toBe('won');
  });

  test('unlocked is clamped and currentLevelId follows it', () => {
    const at = (o: object) => loadSave(fake(JSON.stringify({ ...DEFAULT_SAVE, ...o })));
    expect(at({ unlocked: 999 }).unlocked).toBe(LEVELS.length - 1);
    expect(at({ unlocked: -5 }).unlocked).toBe(0);
    expect(at({ unlocked: 1.5 }).unlocked).toBe(0);
    expect(at({ unlocked: 0, currentLevelId: LEVELS[2].id }).currentLevelId).toBe(LEVELS[0].id);
  });

  test('settings validated per field', () => {
    const at = (settings: unknown) => loadSave(fake(JSON.stringify({ ...DEFAULT_SAVE, settings }))).settings;
    expect(at({ tileSet: 'modern', beginnerNumbers: 'yes' })).toEqual({ tileSet: 'modern', beginnerNumbers: true });
    expect(at(5)).toEqual(DEFAULT_SAVE.settings);
  });

  test('storeSave swallows quota errors', () => {
    const s = {
      setItem: () => {
        throw new Error('quota');
      },
    };
    expect(() => storeSave(s, DEFAULT_SAVE)).not.toThrow();
  });
});

describe('openStorage', () => {
  test('returns localStorage when available', () => {
    const s = mem() as unknown as Storage;
    expect(openStorage({ localStorage: s })).toBe(s);
  });
  test('returns null when the localStorage getter throws (cookies blocked)', () => {
    const w = {
      get localStorage(): Storage {
        throw new DOMException('denied', 'SecurityError');
      },
    };
    expect(openStorage(w)).toBeNull();
  });
});
