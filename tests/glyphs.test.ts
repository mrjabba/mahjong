import { describe, expect, test } from 'vitest';
import { GLYPHS } from '../src/render/glyphs';
import { glyph } from '../src/render/glyph';

const CHARS = '一二三四五六七八九萬東南西北中發白春夏秋冬梅蘭菊竹';

describe('glyphs', () => {
  test('every character has a non-empty path', () => {
    for (const c of CHARS) {
      expect(GLYPHS[c]?.d.length, c).toBeGreaterThan(0);
      expect(GLYPHS[c].w).toBeGreaterThan(0);
    }
  });
  test('glyph() emits a transformed path', () => {
    const s = glyph('中', 5, 6, 40, '#c00');
    expect(s).toContain('<path');
    expect(s).toContain('fill="#c00"');
    expect(s).toContain('translate(5 6) scale(0.04)');
  });
  test('unknown char throws', () => {
    expect(() => glyph('Z', 0, 0, 40, '#000')).toThrow();
  });
});
