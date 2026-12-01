import { expect, test } from 'vitest';
import { tileFrame } from '../src/render/tiles/frame';

test('tileFrame wraps inner art in a 60x80 tile with a face to outline', () => {
  const s = tileFrame('<circle id="art"/>');
  expect(s).toMatch(/^<svg [^>]*viewBox="0 0 60 80"/);
  expect(s).toContain('class="tile-face"');
  expect(s).toContain('<circle id="art"/>');
  expect(s.indexOf('tile-face')).toBeLessThan(s.indexOf('id="art"'));
  expect(s.endsWith('</svg>')).toBe(true);
});
