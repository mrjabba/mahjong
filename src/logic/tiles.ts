export type Suit = 'dots' | 'bamboo' | 'characters';

export type FaceId =
  | `${Suit}-${1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9}`
  | `wind-${'east' | 'south' | 'west' | 'north'}`
  | `dragon-${'red' | 'green' | 'white'}`
  | `season-${'spring' | 'summer' | 'autumn' | 'winter'}`
  | `flower-${'plum' | 'orchid' | 'chrysanthemum' | 'bamboo'}`;

const SUITS: Suit[] = ['dots', 'bamboo', 'characters'];
const NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

export const ALL_FACES: readonly FaceId[] = [
  ...SUITS.flatMap(s => NUMBERS.map(n => `${s}-${n}` as const)),
  'wind-east', 'wind-south', 'wind-west', 'wind-north',
  'dragon-red', 'dragon-green', 'dragon-white',
  'season-spring', 'season-summer', 'season-autumn', 'season-winter',
  'flower-plum', 'flower-orchid', 'flower-chrysanthemum', 'flower-bamboo',
];

export function fullSet(): FaceId[] {
  return ALL_FACES.flatMap(f =>
    f.startsWith('season-') || f.startsWith('flower-') ? [f] : [f, f, f, f],
  );
}

export function matchClass(f: FaceId): string {
  if (f.startsWith('season-')) return 'season';
  if (f.startsWith('flower-')) return 'flower';
  return f;
}

export function matches(a: FaceId, b: FaceId): boolean {
  return matchClass(a) === matchClass(b);
}
