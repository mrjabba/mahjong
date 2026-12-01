import { describe, expect, test } from 'vitest';
import { LEVELS } from '../src/levels/levels';
import { drawOrder } from '../src/render/board-view';
import { CHROME_H_LANDSCAPE, CHROME_H_PORTRAIT, FACE_H, FACE_W, THICK, fit } from '../src/render/fit';

describe('fit', () => {
  test.each(LEVELS)('every level fits 360x640 at >=44px: $id', (l) => {
    expect(fit(l.positions, { w: 360, h: 640 - CHROME_H_PORTRAIT }).tileW).toBeGreaterThanOrEqual(44);
  });

  test.each(LEVELS)('landscape phone shows whole board: $id', (l) => {
    const vp = { w: 640, h: 360 - CHROME_H_LANDSCAPE };
    const f = fit(l.positions, vp);
    const lefts = l.positions.map((p) => f.offsetX + (p.x / 2) * f.tileW - p.z * f.depth);
    const tops = l.positions.map((p) => f.offsetY + (p.y / 2) * f.tileH - p.z * f.depth);
    const thickW = (f.tileW * THICK) / FACE_W; // thickness drawn past the face
    const thickH = (f.tileH * THICK) / FACE_H;
    expect(Math.min(...lefts)).toBeGreaterThanOrEqual(0);
    expect(Math.min(...tops)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...lefts) + f.tileW + thickW).toBeLessThanOrEqual(vp.w + 1e-6);
    expect(Math.max(...tops) + f.tileH + thickH).toBeLessThanOrEqual(vp.h + 1e-6);
  });

  test('desktop caps tile width', () => {
    expect(fit(LEVELS[0].positions, { w: 1440, h: 800 }).tileW).toBeLessThanOrEqual(96);
  });

  test('empty layout does not throw', () => {
    expect(fit([], { w: 360, h: 500 }).tileW).toBe(0);
  });
});

describe('drawOrder', () => {
  const t = (id: number, x: number, y: number, z: number) => ({ id, pos: { x, y, z }, face: 'dots-1' as const });
  test('raised tile stays under a higher layer at dx=+2', () => {
    const order = drawOrder([t(1, 2, 0, 1), t(2, 0, 0, 0)], new Set([2])).map((x) => x.id);
    expect(order).toEqual([2, 1]);
  });
  test('within a row the right neighbour is drawn after the left (its numeral sits over the left side band)', () => {
    const order = drawOrder([t(1, 2, 0, 0), t(2, 0, 0, 0), t(3, 4, 0, 0)], new Set()).map((x) => x.id);
    expect(order).toEqual([2, 1, 3]);
  });
  test('raised tile is drawn after same-layer neighbours', () => {
    const order = drawOrder([t(1, 2, 0, 0), t(2, 0, 0, 0), t(3, 0, 2, 0)], new Set([2])).map((x) => x.id);
    expect(order).toEqual([1, 3, 2]);
  });
});
