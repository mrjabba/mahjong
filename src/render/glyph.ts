import { GLYPHS } from './glyphs';

/** SVG <path> for `char` in a size×size em box whose top-left is (x, y). */
export function glyph(char: string, x: number, y: number, size: number, fill: string): string {
  const g = GLYPHS[char];
  if (!g) throw new Error(`No glyph for "${char}"`);
  const s = size / 1000;
  return `<path d="${g.d}" transform="translate(${x} ${y}) scale(${s})" fill="${fill}"/>`;
}
