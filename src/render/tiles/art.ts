// Drawing helpers shared by the traditional and modern tile sets (face coords 54×74).

/** Ink colours; these match the --ink-* tokens in styles.css. */
export const C = { red: '#c22e25', blue: '#1c4c8f', green: '#217a3a', navy: '#1b2748' };

/** Corner number for beginners: bold navy, with a face-coloured halo so it stays legible over art. */
export const numeral = (n: number) =>
  `<text data-corner="${n}" x="4.5" y="18" style="font:700 17px var(--font-ui);fill:${C.navy};` +
  `stroke:var(--tile-face);stroke-width:3;stroke-linejoin:round;paint-order:stroke">${n}</text>`;

/** Short word along the bottom of the face. `fit` squeezes a long word to that width. */
export const label = (s: string, size = 8.5, fit = 0) =>
  `<text x="27" y="69" text-anchor="middle"${fit ? ` textLength="${fit}" lengthAdjust="spacingAndGlyphs"` : ''} ` +
  `style="font:700 ${size}px var(--font-ui);letter-spacing:.06em;fill:${C.navy}">${s}</text>`;

/** Four-pointed star centred on (x, y). */
export const sparkle = (x: number, y: number, s: number, c: string) =>
  `<path d="M${x} ${y - s} Q ${x} ${y} ${x + s} ${y} Q ${x} ${y} ${x} ${y + s} Q ${x} ${y} ${x - s} ${y} Q ${x} ${y} ${x} ${y - s} Z" fill="${c}"/>`;
