import type { Settings } from '../../logic/save';
import type { FaceId } from '../../logic/tiles';
import { modernFace } from './modern';
import { traditionalFace } from './traditional';

/** Full tile SVG for `face` in the chosen tile set (the modern set always shows suit numbers). */
export function faceSvg(face: FaceId, s: Settings): string {
  return s.tileSet === 'modern' ? modernFace(face) : traditionalFace(face, { beginnerNumbers: s.beginnerNumbers });
}
