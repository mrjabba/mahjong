import { expect, test } from 'vitest';
import { ALL_FACES } from '../src/logic/tiles';
import { traditionalFace } from '../src/render/tiles/traditional';

test.each(ALL_FACES)('traditional %s renders svg', f => expect(traditionalFace(f, {beginnerNumbers:false})).toMatch(/^<svg[\s\S]*<\/svg>$/));
test('all traditional faces are distinct', () => expect(new Set(ALL_FACES.map(f => traditionalFace(f,{beginnerNumbers:false}))).size).toBe(42));
test('beginner numbers add corner numeral to suit tiles only', () => {
  expect(traditionalFace('dots-7',{beginnerNumbers:true})).toContain('data-corner="7"');
  expect(traditionalFace('wind-east',{beginnerNumbers:true})).not.toContain('data-corner');
});
