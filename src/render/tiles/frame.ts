// Face art is drawn in face coordinates: x 0–54, y 0–74 (keep art inside 4–50 × 4–70).
// The tile's thickness (darker ivory) and green back edge show 6 units to the lower right.
export function tileFrame(inner: string): string {
  return (
    '<svg class="tile-svg" viewBox="0 0 60 80" xmlns="http://www.w3.org/2000/svg">' +
    '<rect x="5" y="5" width="55" height="75" rx="7" style="fill:var(--tile-edge)"/>' +
    '<rect x="2.5" y="2.5" width="54.5" height="74.5" rx="7" style="fill:var(--tile-side)"/>' +
    '<rect class="tile-face" x="0.5" y="0.5" width="53" height="73" rx="6.5" style="fill:var(--tile-face)"/>' +
    '<rect x="1.6" y="1.6" width="50.8" height="70.8" rx="5.6" fill="none" stroke="#fff" stroke-opacity=".75"/>' +
    inner +
    '</svg>'
  );
}
