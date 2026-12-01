import { LEVELS, levelById } from '../levels/levels';
import type { Tile } from './board';
import { statusOf, type Game } from './game';
import { ALL_FACES, type FaceId } from './tiles';

export type Settings = { tileSet: 'traditional' | 'modern'; beginnerNumbers: boolean };
export type SaveData = {
  version: 1;
  unlocked: number;
  currentLevelId: string;
  settings: Settings;
  game: Game | null;
};

const KEY = 'open-mahjong:v1';

export const DEFAULT_SAVE: SaveData = {
  version: 1,
  unlocked: 0,
  currentLevelId: LEVELS[0].id,
  settings: { tileSet: 'traditional', beginnerNumbers: true },
  game: null,
};

function defaults(): SaveData {
  return { ...DEFAULT_SAVE, settings: { ...DEFAULT_SAVE.settings } };
}

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);

function parseGame(raw: unknown, levelId: string): Game | null {
  if (!isObj(raw) || raw.levelId !== levelId) return null;
  const level = levelById(levelId);
  if (!level || !Array.isArray(raw.tiles) || !Array.isArray(raw.history)) return null;
  const ids = new Set<number>();
  const spots = new Set<string>();
  const valid = new Set(level.positions.map((p) => `${p.x},${p.y},${p.z}`));
  const faces: readonly unknown[] = ALL_FACES;
  const tile = (t: unknown): Tile | null => {
    if (!isObj(t) || typeof t.id !== 'number' || !isObj(t.pos) || !faces.includes(t.face)) return null;
    const { x, y, z } = t.pos;
    if (typeof x !== 'number' || typeof y !== 'number' || typeof z !== 'number') return null;
    const key = `${x},${y},${z}`;
    if (!valid.has(key) || ids.has(t.id) || spots.has(key)) return null;
    ids.add(t.id);
    spots.add(key);
    return { id: t.id, pos: { x: x as number, y: y as number, z: z as number }, face: t.face as FaceId };
  };
  const tiles: Tile[] = [];
  for (const t of raw.tiles) {
    const ok = tile(t);
    if (!ok) return null;
    tiles.push(ok);
  }
  const history: Tile[][] = [];
  for (const entry of raw.history) {
    if (!Array.isArray(entry) || entry.length !== 2) return null;
    const pair = entry.map(tile);
    if (pair.some((t) => t === null)) return null;
    history.push(pair as Tile[]);
  }
  const selected = tiles.some((t) => t.id === raw.selected) ? (raw.selected as number) : null;
  return { levelId, tiles, selected, history, status: statusOf(tiles) };
}

/** window.localStorage, or null when the getter throws (e.g. cookies blocked). */
export function openStorage(w: { readonly localStorage: Storage }): Storage | null {
  try {
    return w.localStorage;
  } catch {
    return null;
  }
}

export function loadSave(storage: Pick<Storage, 'getItem'>): SaveData {
  let raw: unknown;
  try {
    const text = storage.getItem(KEY);
    if (text === null) return defaults();
    raw = JSON.parse(text);
  } catch {
    return defaults();
  }
  if (!isObj(raw) || raw.version !== 1) return defaults();

  const out = defaults();
  const u = raw.unlocked;
  out.unlocked = typeof u === 'number' && Number.isInteger(u) ? Math.min(Math.max(u, 0), LEVELS.length - 1) : 0;

  const idx = LEVELS.findIndex((l) => l.id === raw.currentLevelId);
  out.currentLevelId = LEVELS[idx < 0 ? 0 : Math.min(idx, out.unlocked)].id;

  if (isObj(raw.settings)) {
    const s = raw.settings;
    if (s.tileSet === 'traditional' || s.tileSet === 'modern') out.settings.tileSet = s.tileSet;
    if (typeof s.beginnerNumbers === 'boolean') out.settings.beginnerNumbers = s.beginnerNumbers;
  }

  out.game = parseGame(raw.game, out.currentLevelId);
  return out;
}

export function storeSave(storage: Pick<Storage, 'setItem'>, data: SaveData): void {
  try {
    storage.setItem(KEY, JSON.stringify(data));
  } catch {
    // quota or disabled storage: saving is best-effort
  }
}
