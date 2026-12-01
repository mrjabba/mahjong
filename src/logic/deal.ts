import { freeIds, type Position, type Tile } from './board';
import { fullSet, matchClass, type FaceId } from './tiles';
import type { Rng } from './rng';

type Result = { tiles: Tile[]; solution: [number, number][] };
type Placed = Pick<Tile, 'id' | 'pos'>;
type Pair = [FaceId, FaceId];

const MAX_ATTEMPTS = 500;

function shuffle<T>(arr: T[], rng: Rng): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function pairByClass(faces: FaceId[], rng: Rng): Pair[] {
  const groups = new Map<string, FaceId[]>();
  for (const f of faces) {
    const k = matchClass(f);
    groups.set(k, [...(groups.get(k) ?? []), f]);
  }
  const pairs: Pair[] = [];
  for (const g of groups.values()) {
    shuffle(g, rng);
    for (let i = 0; i + 1 < g.length; i += 2) pairs.push([g[i], g[i + 1]]);
  }
  return pairs;
}

function assign(placed: readonly Placed[], pairs: Pair[], rng: Rng): Result {
  if (pairs.length * 2 !== placed.length) throw new Error('cannot deal layout');
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const order = shuffle([...pairs], rng);
    let remaining = [...placed];
    const faceOf = new Map<number, FaceId>();
    const solution: [number, number][] = [];
    let ok = true;
    for (const [fa, fb] of order) {
      const free = freeIds(remaining);
      if (free.length < 2) {
        ok = false;
        break;
      }
      const i = Math.floor(rng() * free.length);
      let j = Math.floor(rng() * (free.length - 1));
      if (j >= i) j++;
      const a = free[i];
      const b = free[j];
      faceOf.set(a, fa);
      faceOf.set(b, fb);
      solution.push([a, b]);
      remaining = remaining.filter((t) => t.id !== a && t.id !== b);
    }
    if (ok) {
      const tiles = placed.map((t) => ({ id: t.id, pos: t.pos, face: faceOf.get(t.id)! }));
      return { tiles, solution };
    }
  }
  throw new Error('cannot deal layout');
}

export function deal(positions: readonly Position[], rng: Rng): Result {
  if (positions.length % 2 !== 0) throw new Error('cannot deal layout');
  const pairs = shuffle(pairByClass(fullSet(), rng), rng).slice(0, positions.length / 2);
  if (pairs.length * 2 !== positions.length) throw new Error('cannot deal layout');
  return assign(
    positions.map((pos, id) => ({ id, pos })),
    pairs,
    rng,
  );
}

export function reshuffle(tiles: readonly Tile[], rng: Rng): Result {
  const pairs = pairByClass(
    tiles.map((t) => t.face),
    rng,
  );
  return assign(
    tiles.map((t) => ({ id: t.id, pos: t.pos })),
    pairs,
    rng,
  );
}
