import { expect, test } from 'vitest';
import { LEVELS, levelById, type Level } from '../src/levels/levels';
import { deal } from '../src/logic/deal';
import { seededRng } from '../src/logic/rng';

const span = (vs: number[]) => Math.max(...vs) + 2 - Math.min(...vs);

test('12 to 15 levels with unique ids', () => {
  expect(LEVELS.length).toBeGreaterThanOrEqual(12);
  expect(LEVELS.length).toBeLessThanOrEqual(15);
  expect(new Set(LEVELS.map((l) => l.id)).size).toBe(LEVELS.length);
  for (const l of LEVELS) expect(levelById(l.id)).toBe(l);
  expect(levelById('nope')).toBeUndefined();
});

test.each(LEVELS)('$id: even tile count, ≤144', (l: Level) => {
  expect(l.positions.length % 2).toBe(0);
  expect(l.positions.length).toBeLessThanOrEqual(144);
});

test.each(LEVELS)('$id: fits 7 wide x 8 tall', (l: Level) => {
  expect(span(l.positions.map((p) => p.x))).toBeLessThanOrEqual(14);
  expect(span(l.positions.map((p) => p.y))).toBeLessThanOrEqual(16);
});

test.each(LEVELS)('$id: no same-layer overlap', (l: Level) => {
  const ps = l.positions;
  for (let i = 0; i < ps.length; i++)
    for (let j = i + 1; j < ps.length; j++) {
      const [a, b] = [ps[i], ps[j]];
      const overlap = a.z === b.z && Math.abs(a.x - b.x) < 2 && Math.abs(a.y - b.y) < 2;
      expect(overlap, `${i} and ${j} overlap`).toBe(false);
    }
});

test.each(LEVELS)('$id: upper tiles are supported', (l: Level) => {
  for (const p of l.positions.filter((q) => q.z > 0)) {
    const below = l.positions.some(
      (q) => q.z === p.z - 1 && Math.abs(q.x - p.x) < 2 && Math.abs(q.y - p.y) < 2,
    );
    expect(below, JSON.stringify(p)).toBe(true);
  }
});

test.each(LEVELS)('$id: deals with 5 seeds', (l: Level) => {
  for (const s of [1, 2, 3, 4, 5]) expect(() => deal(l.positions, seededRng(s))).not.toThrow();
});

test('sizes grow: last level has more tiles than first', () => {
  expect(LEVELS[LEVELS.length - 1].positions.length).toBeGreaterThan(LEVELS[0].positions.length);
});
