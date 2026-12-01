import { expect, test } from 'vitest';
import { ALL_FACES } from '../src/logic/tiles';
import { faceSvg } from '../src/render/tiles/index';
import { modernFace } from '../src/render/tiles/modern';
import { traditionalFace } from '../src/render/tiles/traditional';

test.each(ALL_FACES)('traditional %s renders svg', f => expect(traditionalFace(f, {beginnerNumbers:false})).toMatch(/^<svg[\s\S]*<\/svg>$/));
test('all traditional faces are distinct', () => expect(new Set(ALL_FACES.map(f => traditionalFace(f,{beginnerNumbers:false}))).size).toBe(42));
test('beginner numbers add corner numeral to suit tiles only', () => {
  expect(traditionalFace('dots-7',{beginnerNumbers:true})).toContain('data-corner="7"');
  expect(traditionalFace('wind-east',{beginnerNumbers:true})).not.toContain('data-corner');
});

test.each(ALL_FACES)('modern %s renders svg', f => expect(modernFace(f)).toMatch(/^<svg[\s\S]*<\/svg>$/));
test('all modern faces are distinct', () => expect(new Set(ALL_FACES.map(f => modernFace(f))).size).toBe(42));
test('modern suit tiles always carry their corner numeral; honours never do', () => {
  for (const f of ALL_FACES) {
    const m = /^(dots|bamboo|characters)-(\d)$/.exec(f);
    if (m) expect(modernFace(f)).toContain(`data-corner="${m[2]}"`);
    else expect(modernFace(f)).not.toContain('data-corner');
  }
});
test('faceSvg dispatches on tileSet', () => {
  expect(faceSvg('dots-3', { tileSet: 'modern', beginnerNumbers: false })).toBe(modernFace('dots-3'));
  expect(faceSvg('dots-3', { tileSet: 'traditional', beginnerNumbers: false })).toBe(traditionalFace('dots-3', { beginnerNumbers: false }));
  expect(faceSvg('dots-3', { tileSet: 'traditional', beginnerNumbers: true })).toBe(traditionalFace('dots-3', { beginnerNumbers: true }));
});
