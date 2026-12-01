import { matches, type FaceId } from './tiles';

export type Position = { x: number; y: number; z: number };
export type Tile = { id: number; pos: Position; face: FaceId };
type Placed = Pick<Tile, 'id' | 'pos'>;

export function isFree(tiles: readonly Placed[], id: number): boolean {
  const self = tiles.find((t) => t.id === id);
  if (!self) return false;
  const { x, y, z } = self.pos;
  let left = false;
  let right = false;
  for (const o of tiles) {
    if (o.id === id) continue;
    const dy = Math.abs(o.pos.y - y);
    if (o.pos.z === z + 1 && Math.abs(o.pos.x - x) < 2 && dy < 2) return false;
    if (o.pos.z === z && dy < 2) {
      if (o.pos.x === x - 2) left = true;
      else if (o.pos.x === x + 2) right = true;
    }
  }
  return !(left && right);
}

export function freeIds(tiles: readonly Placed[]): number[] {
  return tiles.filter((t) => isFree(tiles, t.id)).map((t) => t.id);
}

export function findPair(tiles: readonly Tile[]): [number, number] | null {
  const free = new Set(freeIds(tiles));
  const f = tiles.filter((t) => free.has(t.id));
  for (let i = 0; i < f.length; i++)
    for (let j = i + 1; j < f.length; j++)
      if (matches(f[i].face, f[j].face)) return [f[i].id, f[j].id];
  return null;
}
