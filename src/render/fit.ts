import type { Position } from '../logic/board';

/** Header + button bar heights the UI reserves around the board (measured from styles.css in Chrome, rounded up). */
export const CHROME_H_PORTRAIT = 174; // 98px header + 76px bar at 360x640
export const CHROME_H_LANDSCAPE = 54; // header only: the landscape bar is a column beside the board

// Tile art is 60x80 units: a 54x74 face plus 6 units of thickness to the lower right.
// Tiles step by face size; each layer shifts up-left by one thickness.
export const FACE_W = 54;
export const FACE_H = 74;
export const THICK = 6;
const MARGIN = 8;
const MAX_TILE_W = 96;

export function fit(positions: readonly Position[], viewport: { w: number; h: number }) {
  if (positions.length === 0) return { tileW: 0, tileH: 0, depth: 0, offsetX: 0, offsetY: 0 };
  const xs = positions.map((p) => p.x);
  const ys = positions.map((p) => p.y);
  const maxZ = Math.max(...positions.map((p) => p.z));
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  // Extent in art units: the left/top edge shifts by maxZ layers, right/bottom include thickness.
  const w1 = ((Math.max(...xs) - minX) / 2) * FACE_W + FACE_W + THICK + maxZ * THICK;
  const h1 = ((Math.max(...ys) - minY) / 2) * FACE_H + FACE_H + THICK + maxZ * THICK;
  const u = Math.min((viewport.w - 2 * MARGIN) / w1, (viewport.h - 2 * MARGIN) / h1, MAX_TILE_W / FACE_W);
  const tileW = FACE_W * u;
  const tileH = FACE_H * u;
  const depth = THICK * u;
  return {
    tileW,
    tileH,
    depth,
    offsetX: (viewport.w - w1 * u) / 2 + maxZ * depth - (minX / 2) * tileW,
    offsetY: (viewport.h - h1 * u) / 2 + maxZ * depth - (minY / 2) * tileH,
  };
}
