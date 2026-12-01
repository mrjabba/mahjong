import { describe, expect, test } from 'vitest';
import { LEVELS } from '../src/levels/levels';
import { CHROME_H_LANDSCAPE, CHROME_H_PORTRAIT, fit } from '../src/render/fit';

describe('fit', () => {
  test.each(LEVELS)('every level fits 360x640 at >=44px: $id', (l) => {
    expect(fit(l.positions, { w: 360, h: 640 - CHROME_H_PORTRAIT }).tileW).toBeGreaterThanOrEqual(44);
  });

  test.each(LEVELS)('landscape phone shows whole board: $id', (l) => {
    const vp = { w: 640, h: 360 - CHROME_H_LANDSCAPE };
    const f = fit(l.positions, vp);
    const lefts = l.positions.map((p) => f.offsetX + (p.x / 2) * f.tileW - p.z * f.depth);
    const tops = l.positions.map((p) => f.offsetY + (p.y / 2) * f.tileH - p.z * f.depth);
    const thickW = (f.tileW * 6) / 54; // thickness drawn past the face
    const thickH = (f.tileH * 6) / 74;
    expect(Math.min(...lefts)).toBeGreaterThanOrEqual(0);
    expect(Math.min(...tops)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...lefts) + f.tileW + thickW).toBeLessThanOrEqual(vp.w + 1e-6);
    expect(Math.max(...tops) + f.tileH + thickH).toBeLessThanOrEqual(vp.h + 1e-6);
  });

  test('desktop caps tile width', () => {
    expect(fit(LEVELS[0].positions, { w: 1440, h: 800 }).tileW).toBeLessThanOrEqual(96);
  });
});
