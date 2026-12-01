import { expect, test } from 'vitest';
import { onTileTap } from '../src/render/board-view';

type Ev = { target: { closest: () => { dataset: { id: string } } | null }; button: number; isPrimary: boolean };
const setup = () => {
  const ls = new Map<string, (e: Ev) => void>();
  const root = { addEventListener: (k: string, fn: (e: Ev) => void) => void ls.set(k, fn) } as unknown as SVGSVGElement;
  const got: number[] = [];
  onTileTap(root, (id) => got.push(id));
  const fire = (k: string, id: number | null, button = 0, isPrimary = true) =>
    ls.get(k)?.({ target: { closest: () => (id === null ? null : { dataset: { id: String(id) } }) }, button, isPrimary });
  return { fire, got };
};

test('tap fires when the primary pointer goes down and up on the same tile', () => {
  const { fire, got } = setup();
  fire('pointerdown', 3);
  fire('pointerup', 3);
  expect(got).toEqual([3]);
});

test('drag ending on another tile does not fire', () => {
  const { fire, got } = setup();
  fire('pointerdown', 3);
  fire('pointerup', 4);
  fire('pointerup', 4);
  expect(got).toEqual([]);
});

test('right-click and non-primary pointers do not fire', () => {
  const { fire, got } = setup();
  fire('pointerdown', 3, 2);
  fire('pointerup', 3, 2);
  fire('pointerdown', 3, 0, false);
  fire('pointerup', 3, 0, false);
  expect(got).toEqual([]);
});
