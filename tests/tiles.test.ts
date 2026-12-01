import { test, expect } from 'vitest';
import { ALL_FACES, fullSet, matches } from '../src/logic/tiles';

test('full set has 144 tiles', () => expect(fullSet()).toHaveLength(144));
test('42 distinct faces', () => expect(new Set(ALL_FACES).size).toBe(42));
test('suit face appears 4 times', () => expect(fullSet().filter(f => f === 'dots-5')).toHaveLength(4));
test('season appears once', () => expect(fullSet().filter(f => f === 'season-spring')).toHaveLength(1));
test('identical faces match', () => expect(matches('wind-east', 'wind-east')).toBe(true));
test('different faces do not match', () => expect(matches('dots-1', 'dots-2')).toBe(false));
test('any two seasons match', () => expect(matches('season-spring', 'season-winter')).toBe(true));
test('any two flowers match', () => expect(matches('flower-plum', 'flower-bamboo')).toBe(true));
test('season does not match flower', () => expect(matches('season-spring', 'flower-plum')).toBe(false));
test('bamboo suit does not match bamboo flower', () => expect(matches('bamboo-1', 'flower-bamboo')).toBe(false));
