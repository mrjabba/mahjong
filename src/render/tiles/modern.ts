import type { FaceId } from '../../logic/tiles';
import { glyph } from '../glyph';
import { C, label, numeral, sparkle } from './art';
import { tileFrame } from './frame';

// Modern set: bold, flat pictures after inspiration/mahjong-sample.png. Art is in face coords 54×74.
// Suit tiles always show the corner number, so suit art keeps clear of the top-left corner (x < 17, y < 19).

const OUT = '#2a2340';
const r1 = (v: number) => Math.round(v * 100) / 100;

/** Places a motif drawn around the origin. */
const at = (x: number, y: number, s: number, body: string, rot = 0) =>
  `<g transform="translate(${x} ${y})${rot ? ` rotate(${rot})` : ''}${s !== 1 ? ` scale(${s})` : ''}">${body}</g>`;

const heart = (c: string) =>
  `<path d="M0 3 C -6 -1 -5 -6 -2.5 -6 C -1 -6 0 -5 0 -4 C 0 -5 1 -6 2.5 -6 C 5 -6 6 -1 0 3 Z" fill="${c}"/>`;

// ---------- Dots: planets ----------
type Tone = [fill: string, shade: string];
const YEL: Tone = ['#f6b736', '#d98a1c'], PUR: Tone = ['#9a5bd8', '#6f3aac'], BLU: Tone = ['#3aa2e6', '#1f74b8'];
const PNK: Tone = ['#ef6aa6', '#c8407e'], GRN: Tone = ['#4cc26a', '#2a9447'], TEA: Tone = ['#2fc4b2', '#1a9384'];
const ORA: Tone = ['#f78f3e', '#cf6418'];

/** Planet of radius 10 at the origin; `ring` adds a tilted ring in that colour. */
const planet = ([fill, shade]: Tone, ring = '') => {
  const arc = (sweep: string) =>
    `<path d="${sweep}" fill="none" stroke="${OUT}" stroke-width="3.6" stroke-linecap="round"/>` +
    `<path d="${sweep}" fill="none" stroke="${ring}" stroke-width="2" stroke-linecap="round"/>`;
  return (
    (ring ? `<g transform="rotate(-18)">${arc('M-16 0 A 16 4.5 0 0 1 16 0')}</g>` : '') +
    `<circle r="10" fill="${fill}" stroke="${OUT}" stroke-width="1.4"/>` +
    `<path d="M7.2 -6.9 A 9.3 9.3 0 0 1 -6.9 7.2 A 12.5 12.5 0 0 0 7.2 -6.9 Z" fill="${shade}"/>` +
    `<circle cx="-3" cy="-1.5" r="2.2" fill="${shade}"/><circle cx="2.5" cy="3" r="1.4" fill="${shade}"/>` +
    `<ellipse cx="-4" cy="-5.5" rx="2.8" ry="1.6" fill="#fff" fill-opacity=".7" transform="rotate(-30 -4 -5.5)"/>` +
    (ring ? `<g transform="rotate(-18)">${arc('M16 0 A 16 4.5 0 0 1 -16 0')}</g>` : '')
  );
};

const earth = () =>
  `<g transform="rotate(-18)"><path d="M-16 0 A 16 4.5 0 0 1 16 0" fill="none" stroke="${OUT}" stroke-width="3.6"/>` +
  `<path d="M-16 0 A 16 4.5 0 0 1 16 0" fill="none" stroke="#f2c14e" stroke-width="2"/></g>` +
  `<circle r="10" fill="#3a9be0" stroke="${OUT}" stroke-width="1.4"/>` +
  `<path d="M-8 -4 C -5 -8 0 -7 -1 -3 C -2 0 -6 1 -8 -1 Z M2 -8 C 6 -8 9 -4 8 0 C 5 1 3 -2 2 -5 Z M-4 3 C 0 2 4 4 3 8 C 0 9 -4 7 -4 3 Z" fill="#4cbf5a"/>` +
  `<ellipse cx="-4" cy="-5.5" rx="2.8" ry="1.6" fill="#fff" fill-opacity=".6" transform="rotate(-30 -4 -5.5)"/>` +
  `<g transform="rotate(-18)"><path d="M16 0 A 16 4.5 0 0 1 -16 0" fill="none" stroke="${OUT}" stroke-width="3.6"/>` +
  `<path d="M16 0 A 16 4.5 0 0 1 -16 0" fill="none" stroke="#f2c14e" stroke-width="2"/></g>`;

type Place = [x: number, y: number, tone: Tone];
const DOTS: Record<number, { s: number; at: Place[] }> = {
  4: { s: 0.85, at: [[18, 31, ORA], [37, 31, BLU], [18, 53, PNK], [37, 53, GRN]] },
  6: { s: 0.7, at: [[19, 27, TEA], [36, 27, PNK], [19, 45, ORA], [36, 45, BLU], [19, 63, PUR], [36, 63, GRN]] },
  7: {
    s: 0.62,
    at: [[41, 15, GRN], [30, 22, PNK], [19, 29, TEA], [18, 47, PUR], [37, 47, BLU], [18, 63, ORA], [37, 63, YEL]],
  },
  8: {
    s: 0.58,
    at: [[14, 28, PNK], [27, 28, BLU], [40, 28, ORA], [20.5, 44, GRN], [33.5, 44, PUR], [14, 60, TEA], [27, 60, PNK], [40, 60, BLU]],
  },
  9: {
    s: 0.58,
    at: [[14, 28, PUR], [27, 28, YEL], [40, 28, TEA], [14, 44, BLU], [27, 44, BLU], [40, 44, ORA], [14, 60, PNK], [27, 60, ORA], [40, 60, BLU]],
  },
};
const dots = (n: number) => {
  switch (n) {
    case 1: return at(27, 41, 1.65, planet(YEL));
    case 2: return at(33, 26, 0.85, planet(PNK, '#ef6aa6')) + at(22, 53, 0.85, planet(TEA, '#2fc4b2'));
    case 3: return at(33, 22, 0.95, planet(YEL)) + at(17, 48, 0.95, planet(PUR)) + at(38, 51, 0.95, planet(BLU));
    case 5:
      return (
        at(41, 20, 0.55, planet(PNK)) + at(14, 31, 0.55, planet(YEL)) + at(27, 43, 1, earth()) +
        at(14, 61, 0.55, planet(ORA)) + at(40, 63, 0.55, planet(PUR)) +
        sparkle(29, 22, 2.6, '#f2b632') + sparkle(45, 46, 2.4, '#2fc4b2')
      );
    default: return DOTS[n].at.map(([x, y, t]) => at(x, y, DOTS[n].s, planet(t))).join('');
  }
};

// ---------- Bamboo: sprout, then stalks ----------
const sprout = () =>
  `<path d="M27 46 L 27 24" stroke="#3a8f33" stroke-width="2.8" stroke-linecap="round"/>` +
  `<path d="M27 37 C 18 38 12 32 11 24 C 20 23 26 29 27 37 Z" fill="#5cbc47" stroke="#2f7a2a" stroke-width="1.2"/>` +
  `<path d="M27 32 C 33 28 40 22 43 14 C 34 15 28 22 27 32 Z" fill="#6ccb52" stroke="#2f7a2a" stroke-width="1.2"/>` +
  `<path d="M27 25 C 23 20 23 14 27 10 C 30 14 30 20 27 25 Z" fill="#7fd85e" stroke="#2f7a2a" stroke-width="1.2"/>` +
  `<path d="M16 48 L 38 48 L 35 67 Q 35 68 34 68 L 20 68 Q 19 68 19 67 Z" fill="#c26a3c" stroke="#7a3d1e" stroke-width="1.3"/>` +
  `<rect x="13.5" y="43" width="27" height="7" rx="2.5" fill="#d47c4b" stroke="#7a3d1e" stroke-width="1.3"/>` +
  `<path d="M27 63 C 22 59 22 55 25 55 C 26 55 27 56 27 57 C 27 56 28 55 29 55 C 32 55 32 59 27 63 Z" fill="#f2c14e"/>`;

const LEAF = '#6cc24a', STEM = '#2c7a26';
/** A leaf growing from (x, y) towards `dir` (1 right, -1 left). */
const leaf = (x: number, y: number, dir: number, s = 1) =>
  `<path d="M0 0 C 3 -5 8 -6 11 -7 C 9 -2 5 1 0 0 Z" transform="translate(${x} ${y}) scale(${r1(dir * s)} ${s})" fill="${LEAF}" stroke="${STEM}" stroke-width=".8"/>`;

/** One bamboo stalk from `top` to `bottom`, nodes every ~9 units, optional leaf (-1 left, 1 right). */
const stalk = (x: number, top: number, bottom: number, dir = 0, leafS = 1) => {
  const nodes: number[] = [];
  for (let y = bottom - 9; y > top + 4; y -= 9) nodes.push(y);
  const ly = nodes[nodes.length - 1] ?? (top + bottom) / 2;
  return (
    `<rect x="${x - 2.6}" y="${top}" width="5.2" height="${bottom - top}" rx="2.2" fill="#57b947" stroke="${STEM}"/>` +
    `<path d="M${x - 1} ${top + 2} V ${bottom - 2}" stroke="#a6e27f" stroke-width="1.1"/>` +
    (nodes.length ? `<path d="${nodes.map(y => `M${x - 2.6} ${y} H${x + 2.6}`).join(' ')}" stroke="${STEM}" stroke-width="1.3"/>` : '') +
    (dir ? leaf(x + dir * 2.4, ly, dir, leafS) : '')
  );
};

/** Rows of equal stalks: [xs, top, bottom]; one leaf per row, on alternating outer sides. */
const tiers = (rows: [number[], number, number][]) =>
  rows.map(([xs, t, b], r) =>
    xs.map((x, i) => stalk(x, t, b, r % 2 ? (i === xs.length - 1 ? 1 : 0) : i === 0 ? -1 : 0, 0.65)).join('')).join('');

const bamboo = (n: number) => {
  switch (n) {
    case 1: return sprout();
    case 2: return stalk(21, 22, 66, -1) + stalk(33, 14, 66, 1);
    case 3: return stalk(15, 30, 66, -1) + stalk(27, 17, 66) + stalk(39, 23, 66, 1);
    case 4: return stalk(13, 31, 66, -1, 0.8) + stalk(23, 21, 66) + stalk(33, 15, 66) + stalk(43, 26, 66, 1, 0.8);
    case 5:
      return stalk(11, 34, 66, -1, 0.7) + stalk(19, 25, 66) + stalk(27, 18, 66) + stalk(35, 22, 66) + stalk(43, 29, 66, 1, 0.7);
    case 6: return tiers([[[15, 27, 39], 21, 42], [[15, 27, 39], 46, 67]]);
    case 7: return tiers([[[15, 27, 39], 21, 42], [[12, 22, 32, 42], 46, 67]]);
    case 8: return tiers([[[12, 22, 32, 42], 21, 42], [[12, 22, 32, 42], 46, 67]]);
    default: return tiers([[[15, 27, 39], 20, 34], [[15, 27, 39], 37, 51], [[15, 27, 39], 54, 68]]);
  }
};

// ---------- Characters: gadgets, coffee, noodles ----------
const laptop = () =>
  `<rect x="11" y="27" width="32" height="25" rx="2.5" fill="#2e3a55" stroke="${OUT}" stroke-width="1.3"/>` +
  `<rect x="13.5" y="29.5" width="27" height="20" rx="1" fill="#4fb3f0"/>` +
  `<path d="M13.5 41 L 25 29.5 H 31 L 13.5 47 Z" fill="#fff" fill-opacity=".25"/>` +
  at(27, 40.5, 0.95, heart('#fff')) +
  `<path d="M8 53 H46 L50 60 Q50 62 48 62 H6 Q4 62 4 60 Z" fill="#3b4a66" stroke="${OUT}" stroke-width="1.3" stroke-linejoin="round"/>` +
  `<rect x="22" y="57" width="10" height="2.4" rx="1" fill="#6b7a99"/>` +
  at(38, 19, 0.6, heart('#ef6aa6')) + at(45, 22, 0.45, heart('#3aa2e6'));

const phone =
  `<rect x="-7.5" y="-12.5" width="15" height="25" rx="3" fill="#f4f6fa" stroke="${OUT}" stroke-width="1.2"/>` +
  `<rect x="-5.5" y="-9.5" width="11" height="17.5" rx="1" fill="#5ab8f0"/>` +
  `<path d="M-5.5 -1 L 1.5 -9.5 H 5.5 L -5.5 4 Z" fill="#fff" fill-opacity=".35"/>` +
  `<circle cy="10.3" r="1.1" fill="#9aa6b8"/>`;

const book = (x: number, y: number, w: number, h: number, cover: string, rot = 0) =>
  `<g${rot ? ` transform="rotate(${rot} ${x + w / 2} ${y + h / 2})"` : ''}>` +
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${cover}" stroke="${OUT}" stroke-width="1.1"/>` +
  `<rect x="${x + 6}" y="${y + 2.2}" width="${w - 7.5}" height="${h - 4.4}" fill="#fdf3dc"/>` +
  `<path d="M${x + 7} ${r1(y + h / 2)} H${x + w - 3}" stroke="#d9c9a5" stroke-width=".7"/>` +
  `<rect x="${x + 2}" y="${y + 1.5}" width="2" height="${h - 3}" fill="#fff" fill-opacity=".35"/></g>`;
const books = () =>
  book(8, 51, 38, 12, '#d8463a') + book(11, 39.5, 33, 11.5, '#f2b632', 3) + book(9, 27, 35, 12.5, '#3aa2e6', -4) +
  `<path d="M36 26 V 33 L 38 31 L 40 33 V 26 Z" fill="#d8463a" transform="rotate(-4 27 33)"/>`;

const controller =
  `<path d="M-8 -5.5 H8 C 11.5 -5.5 12.5 0 12.5 3 C 12.5 7.5 9 8.5 7 6 L 4.5 3 H -4.5 L -7 6 C -9 8.5 -12.5 7.5 -12.5 3 C -12.5 0 -11.5 -5.5 -8 -5.5 Z" fill="#3a3f52" stroke="${OUT}" stroke-width="1"/>` +
  `<path d="M-9.5 -0.5 H -4.5 M-7 -3 V 2" stroke="#fff" stroke-width="1.5"/>` +
  `<circle cx="6" cy="-2.6" r="1.2" fill="#f2c14e"/><circle cx="8.4" cy="-0.4" r="1.2" fill="#e0382f"/>` +
  `<circle cx="6" cy="1.8" r="1.2" fill="#4cc26a"/><circle cx="3.6" cy="-0.4" r="1.2" fill="#3aa2e6"/>`;

const headphones = () =>
  `<path d="M12 46 C 10 20 44 20 42 46" fill="none" stroke="${OUT}" stroke-width="5" stroke-linecap="round"/>` +
  `<path d="M12 46 C 10 20 44 20 42 46" fill="none" stroke="#ef6aa6" stroke-width="2.6" stroke-linecap="round"/>` +
  `<rect x="6" y="40" width="10" height="19" rx="4.5" fill="#ef6aa6" stroke="${OUT}" stroke-width="1.2"/>` +
  `<rect x="13" y="42.5" width="5" height="14" rx="2.2" fill="#3a3f52" stroke="${OUT}"/>` +
  `<rect x="38" y="40" width="10" height="19" rx="4.5" fill="#ef6aa6" stroke="${OUT}" stroke-width="1.2"/>` +
  `<rect x="36" y="42.5" width="5" height="14" rx="2.2" fill="#3a3f52" stroke="${OUT}"/>` +
  `<path d="M8.5 44 V 55 M45.5 44 V 55" stroke="#fff" stroke-opacity=".5" stroke-width="1.2" stroke-linecap="round"/>` +
  sparkle(45, 20, 2.6, '#ef6aa6') + sparkle(27, 52, 2.4, '#3aa2e6') + sparkle(20, 64, 2, '#f2b632');

const cup =
  `<path d="M-5.4 -4.8 H5.4 L4.1 8 Q4 8.8 3.3 8.8 H-3.3 Q-4 8.8 -4.1 8 Z" fill="#fbf3e6" stroke="${OUT}" stroke-width=".9"/>` +
  `<path d="M-5 -0.8 H5 L4.5 4.6 H-4.5 Z" fill="#a8693d"/>` +
  `<circle cy="1.9" r="1.6" fill="#fbf3e6"/>` +
  `<rect x="-6.3" y="-7.6" width="12.6" height="3.4" rx="1.5" fill="#5a3a26" stroke="${OUT}" stroke-width=".9"/>` +
  `<rect x="-4.4" y="-9.4" width="8.8" height="2.2" rx="1" fill="#6e4a32"/>`;

const bowl =
  `<path d="M1 -3 L 5 -9 M3 -3 L 7 -8.5" stroke="#7a4a22" stroke-width="1.1" stroke-linecap="round"/>` +
  `<ellipse cy="-2.6" rx="5.8" ry="2.2" fill="#f4c443" stroke="#b07d14" stroke-width=".6"/>` +
  `<path d="M-6.6 -2.6 L 6.6 -2.6 Q 6 5 0 5 Q -6 5 -6.6 -2.6 Z" fill="#d8402f" stroke="#8c241a" stroke-width=".9"/>` +
  `<path d="M-5.6 0 L 5.6 0" stroke="#fbe6c4" stroke-width="1.2"/>`;

const grid = (body: string, s: number, pts: number[][]) => pts.map(([x, y]) => at(x, y, s, body)).join('');

const chars = (n: number) => {
  switch (n) {
    case 1: return laptop();
    case 2: return at(34, 30, 1, phone, -32) + at(21, 52, 1, phone, -32);
    case 3: return books();
    case 4: return grid(controller, 0.82, [[17, 33], [38, 33], [17, 53], [38, 53]]) + sparkle(30, 18, 2.2, '#ef6aa6') + sparkle(44, 20, 1.8, '#f2b632');
    case 5: return headphones();
    case 6: return grid(cup, 0.9, [[20, 27], [36, 27], [20, 45], [36, 45], [20, 62], [36, 62]]);
    case 7: return grid(cup, 0.85, [[21, 27], [36, 27], [12, 45], [27, 45], [42, 45], [21, 62], [36, 62]]);
    case 8: return grid(bowl, 1, [[29, 21], [43, 21], [13, 38], [27, 38], [41, 38], [13, 55], [27, 55], [41, 55]]);
    default: return grid(bowl, 1, [[13, 27], [27, 27], [41, 27], [13, 43], [27, 43], [41, 43], [13, 59], [27, 59], [41, 59]]);
  }
};

// ---------- Winds: animals ----------
type Animal = { body: string; line: string; ears: 'cat' | 'round'; earIn: string; face: string; scarf: [string, string]; tail?: string; extra?: string };
const SCARF_BLUE: [string, string] = ['#3a8fd6', '#2f77b8'];
const closedEyes = (c: string) =>
  `<path d="M20.5 29.5 Q 22.5 27 24.5 29.5 M29.5 29.5 Q 31.5 27 33.5 29.5" fill="none" stroke="${c}" stroke-width="1.4" stroke-linecap="round"/>`;

const animal = (a: Animal) => {
  const st = a.line ? ` stroke="${a.line}" stroke-width="1.1"` : '';
  const ears =
    a.ears === 'cat'
      ? `<path d="M17 26 L 16 13 L 25 21 Z M37 26 L 38 13 L 29 21 Z" fill="${a.body}"${st} stroke-linejoin="round"/>` +
        `<path d="M18.5 23 L 18 16.5 L 22.5 20.5 Z M35.5 23 L 36 16.5 L 31.5 20.5 Z" fill="${a.earIn}"/>`
      : `<circle cx="18" cy="20" r="4.8" fill="${a.earIn}"/><circle cx="36" cy="20" r="4.8" fill="${a.earIn}"/>`;
  return (
    '<g transform="translate(4 5.5) scale(.85)">' +
    (a.tail ?? '') +
    `<ellipse cx="27" cy="50" rx="12.5" ry="10.5" fill="${a.body}"${st}/>` +
    ears +
    `<circle cx="27" cy="29" r="11" fill="${a.body}"${st}/>` +
    a.face +
    `<path d="M15.5 39 Q 27 44 38.5 39 L 38.5 43 Q 27 48 15.5 43 Z" fill="${a.scarf[0]}"/>` +
    `<path d="M31 43 L 34 52 L 29 51 Z" fill="${a.scarf[1]}"/>` +
    (a.extra ?? '') +
    '</g>'
  );
};

const ORANGE = '#e8913f', CREAM = '#fff4e2';
const shiba = () =>
  animal({
    body: ORANGE, line: '#9a531f', ears: 'cat', earIn: CREAM, scarf: SCARF_BLUE,
    tail: `<path d="M37 53 C 47 52 49 42 43 39 C 39 38 38 42 41 43" fill="none" stroke="#9a531f" stroke-width="5.4" stroke-linecap="round"/>` +
      `<path d="M37 53 C 47 52 49 42 43 39 C 39 38 38 42 41 43" fill="none" stroke="${ORANGE}" stroke-width="3.4" stroke-linecap="round"/>`,
    face: `<ellipse cx="27" cy="33.5" rx="7.5" ry="5" fill="${CREAM}"/>` + closedEyes('#3a2416') +
      `<ellipse cx="27" cy="31.6" rx="1.6" ry="1.1" fill="#3a2416"/>` +
      `<path d="M25 33.6 Q 27 35.4 29 33.6" fill="none" stroke="#3a2416" stroke-width=".9"/>` +
      `<ellipse cx="19.5" cy="33" rx="1.8" ry="1.1" fill="#f3a2a8" fill-opacity=".8"/><ellipse cx="34.5" cy="33" rx="1.8" ry="1.1" fill="#f3a2a8" fill-opacity=".8"/>`,
    extra: `<ellipse cx="27" cy="53" rx="6.5" ry="5.5" fill="${CREAM}"/>` +
      `<ellipse cx="21" cy="60" rx="4" ry="2.3" fill="${CREAM}" stroke="#9a531f" stroke-width=".9"/><ellipse cx="33" cy="60" rx="4" ry="2.3" fill="${CREAM}" stroke="#9a531f" stroke-width=".9"/>`,
  });

const blackCat = () =>
  animal({
    body: '#2a2a35', line: '', ears: 'cat', earIn: '#e89aa8', scarf: SCARF_BLUE,
    tail: `<path d="M38 57 C 46 55 48 46 44 41" fill="none" stroke="#22222c" stroke-width="4" stroke-linecap="round"/>`,
    face: `<ellipse cx="22.5" cy="29" rx="2.6" ry="3" fill="#f2d04a"/><ellipse cx="31.5" cy="29" rx="2.6" ry="3" fill="#f2d04a"/>` +
      `<ellipse cx="22.8" cy="29.3" rx="1" ry="2.1" fill="#111"/><ellipse cx="31.2" cy="29.3" rx="1" ry="2.1" fill="#111"/>` +
      `<path d="M25.8 33 L 28.2 33 L 27 34.5 Z" fill="#e89aa8"/>`,
    extra: `<ellipse cx="21" cy="60" rx="4" ry="2.3" fill="#33333f"/><ellipse cx="33" cy="60" rx="4" ry="2.3" fill="#33333f"/>`,
  });

const WHITE = '#fdfdff', GREYLINE = '#8d97ab';
const whiteCat = () =>
  animal({
    body: WHITE, line: GREYLINE, ears: 'cat', earIn: '#f4a9b8', scarf: SCARF_BLUE,
    tail: `<path d="M38 57 C 46 55 48 46 44 41" fill="none" stroke="${GREYLINE}" stroke-width="5.6" stroke-linecap="round"/>` +
      `<path d="M38 57 C 46 55 48 46 44 41" fill="none" stroke="${WHITE}" stroke-width="3.6" stroke-linecap="round"/>`,
    face: closedEyes('#3b3f55') + `<path d="M25.8 32.6 L 28.2 32.6 L 27 34 Z" fill="#ef8a9c"/>` +
      `<path d="M14 31 L 19 31.6 M14 34 L 19 33.2 M40 31 L 35 31.6 M40 34 L 35 33.2" stroke="${GREYLINE}" stroke-width=".7"/>` +
      `<ellipse cx="19.5" cy="33.5" rx="1.8" ry="1.1" fill="#f6b3c0"/><ellipse cx="34.5" cy="33.5" rx="1.8" ry="1.1" fill="#f6b3c0"/>`,
    extra: `<ellipse cx="21" cy="60" rx="4" ry="2.3" fill="${WHITE}" stroke="${GREYLINE}" stroke-width=".9"/><ellipse cx="33" cy="60" rx="4" ry="2.3" fill="${WHITE}" stroke="${GREYLINE}" stroke-width=".9"/>`,
  });

const INK = '#23232e';
const pandaFace =
  `<ellipse cx="22" cy="29" rx="3.2" ry="4.2" fill="${INK}" transform="rotate(25 22 29)"/>` +
  `<ellipse cx="32" cy="29" rx="3.2" ry="4.2" fill="${INK}" transform="rotate(-25 32 29)"/>` +
  `<circle cx="22.6" cy="28.4" r="1.1" fill="#fff"/><circle cx="31.4" cy="28.4" r="1.1" fill="#fff"/>` +
  `<ellipse cx="27" cy="33.2" rx="1.7" ry="1.1" fill="${INK}"/>` +
  `<path d="M25.2 35 Q 27 36.6 28.8 35" fill="none" stroke="${INK}" stroke-width=".9"/>`;
const panda = () =>
  animal({
    body: INK, line: '', ears: 'round', earIn: INK, scarf: ['#8a2a40', '#6c1f31'],
    face: `<circle cx="27" cy="29" r="11" fill="${WHITE}" stroke="${INK}" stroke-width="1"/>` + pandaFace,
    extra: `<ellipse cx="27" cy="53" rx="6.5" ry="5.5" fill="${WHITE}"/>` +
      `<ellipse cx="21" cy="60" rx="4" ry="2.3" fill="#33333f"/><ellipse cx="33" cy="60" rx="4" ry="2.3" fill="#33333f"/>`,
  });

// ---------- Dragons: gems ----------
type Gem = [base: string, line: string, dark: string, light: string, spark: string];
const GEMS: Record<string, [string, string, Gem, string]> = {
  red: ['中', C.red, ['#e0382f', '#7d1510', '#b52219', '#ff7a68', '#e0382f'], 'RED'],
  green: ['發', C.green, ['#3db54a', '#145a22', '#23893a', '#8ee38a', '#3db54a'], 'GREEN'],
  white: ['白', C.navy, ['#d6ecfa', '#4d7aa6', '#a9cbe6', '#f6fcff', '#7fb6e0'], 'WHITE'],
};
const gem = ([base, line, dark, light, spark]: Gem) =>
  `<path d="M28 15 L 39 28 L 37 52 L 28 61 L 19 52 L 17 28 Z" fill="${base}" stroke="${line}" stroke-width="1.4" stroke-linejoin="round"/>` +
  `<path d="M28 15 L 17 28 L 19 52 L 28 61 L 24 50 L 23 29 Z" fill="${dark}"/>` +
  `<path d="M28 20 L 33 29 L 32 50 L 28 55 Z" fill="${light}"/>` +
  `<path d="M24 27 L 26 23" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-opacity=".85"/>` +
  sparkle(12, 36, 3.5, spark) + sparkle(44, 47, 3, '#f2b632') + sparkle(42, 18, 2.4, spark);

// ---------- Seasons and flowers ----------
/** Five-petal blossom of radius r. */
const blossom = (x: number, y: number, r: number, petal: string, mid: string) =>
  at(x, y, r / 10,
    [0, 72, 144, 216, 288].map(a => {
      const t = ((a - 90) * Math.PI) / 180;
      return `<circle cx="${r1(6 * Math.cos(t))}" cy="${r1(6 * Math.sin(t))}" r="5" fill="${petal}" stroke="#c94f7c" stroke-width=".8"/>`;
    }).join('') + `<circle r="3" fill="${mid}"/>`);

const BRANCH = '#6b4428';
const smallLeaf = (x: number, y: number, rot: number) =>
  at(x, y, 1, `<path d="M0 0 C 2 -3 6 -3 8 -1 C 6 2 2 2 0 0 Z" fill="${LEAF}" stroke="${STEM}" stroke-width=".7"/>`, rot);

const cherry = () =>
  `<path d="M10 62 C 18 52 24 46 31 40 C 37 35 41 29 44 20 M24 47 C 20 40 18 34 19 24" fill="none" stroke="${BRANCH}" stroke-width="2.6" stroke-linecap="round"/>` +
  smallLeaf(31, 40, 20) + smallLeaf(19, 32, -150) + smallLeaf(40, 30, -60) +
  blossom(19, 23, 7, '#f9b6cf', '#e2557f') + blossom(33, 35, 6.5, '#f9b6cf', '#e2557f') + blossom(44, 19, 6, '#f9b6cf', '#e2557f') +
  blossom(14, 50, 6, '#f9b6cf', '#e2557f') + blossom(38, 50, 5.5, '#f9b6cf', '#e2557f');

const sunflower = () => {
  const petals = Array.from({ length: 14 }, (_, i) =>
    `<ellipse cy="-9.5" rx="2.8" ry="5.2" fill="#f6c21c" stroke="#c98a0c" stroke-width=".7" transform="rotate(${r1(i * (360 / 14))})"/>`).join('');
  return (
    `<path d="M27 44 V 64" stroke="#3a8f33" stroke-width="2.8" stroke-linecap="round"/>` +
    leaf(27, 56, 1, 1.3) + leaf(27, 52, -1, 1.2) +
    at(27, 30, 1, petals + `<circle r="7" fill="#7a4a22" stroke="#4a2a12"/>` +
      `<path d="M-3 -3 h.1 M0 -4 h.1 M3 -3 h.1 M-4 0 h.1 M0 0 h.1 M4 0 h.1 M-3 3 h.1 M0 4 h.1 M3 3 h.1" stroke="#4a2a12" stroke-width="1.4" stroke-linecap="round"/>`)
  );
};

const maple = () =>
  at(5, 13, 1.1,
    `<path d="M20 2 L23 9 L27 7 L26 15 L33 10 L32 14 L38 14 L34 20 L37 22 L28 27 L29 30 L21 28 L21 37 L19 37 L19 28 L11 30 L12 27 L3 22 L6 20 L2 14 L8 14 L7 10 L14 15 L13 7 L17 9 Z" fill="#e8572a" stroke="#a8321a" stroke-width="1.1" stroke-linejoin="round"/>` +
    `<path d="M20 2 L23 9 L27 7 L26 15 L33 10 L32 14 L38 14 L34 20 L37 22 L28 27 L29 30 L21 28 Z" fill="#f07a3a"/>` +
    `<path d="M20 30 V 6 M20 27 L 33 14 M20 27 L 7 14 M20 28 L 31 24 M20 28 L 9 24" fill="none" stroke="#a8321a" stroke-width=".9" stroke-linecap="round"/>`);

const snowman = () =>
  `<path d="M15 47 L 7 41 M10 43 L 8 46 M39 47 L 47 41 M44 43 L 46 46" stroke="#7a4a22" stroke-width="1.4" stroke-linecap="round"/>` +
  `<circle cx="27" cy="51" r="12" fill="#fff" stroke="#8aa3bb" stroke-width="1.3"/>` +
  `<circle cx="27" cy="31" r="9" fill="#fff" stroke="#8aa3bb" stroke-width="1.3"/>` +
  `<path d="M17.5 28 Q 17.5 16 27 16 Q 36.5 16 36.5 28 Z" fill="#3d7cc9" stroke="#24518c" stroke-width="1"/>` +
  `<rect x="16.5" y="25.5" width="21" height="4.5" rx="2" fill="#5b97de" stroke="#24518c" stroke-width="1"/>` +
  `<circle cx="27" cy="15" r="3" fill="#e9f1fb" stroke="#24518c" stroke-width="1"/>` +
  `<circle cx="23.8" cy="33" r="1.1" fill="${C.navy}"/><circle cx="30.2" cy="33" r="1.1" fill="${C.navy}"/>` +
  `<path d="M27 35 L 33 36.2 L 27 37.2 Z" fill="#f08a24"/>` +
  `<path d="M18.5 39.5 Q 27 43.5 35.5 39.5 L 35.5 43 Q 27 47 18.5 43 Z" fill="#d8402f"/>` +
  `<path d="M31 43 L 33.5 50 L 29.5 49.5 Z" fill="#b8321f"/>` +
  `<circle cx="27" cy="50" r="1.2" fill="${C.navy}"/><circle cx="27" cy="55" r="1.2" fill="${C.navy}"/>`;

const plum = () =>
  `<path d="M22 64 C 23 56 27 50 25 42 C 23 34 28 25 36 16 M25 42 C 31 40 37 40 42 36 M24 52 C 19 48 14 44 12 38" fill="none" stroke="#4a2e1c" stroke-width="2.6" stroke-linecap="round"/>` +
  blossom(35, 17, 6.5, '#ef86ae', '#f2c14e') + blossom(42, 35, 6, '#ef86ae', '#f2c14e') + blossom(13, 37, 6, '#ef86ae', '#f2c14e') +
  blossom(26, 30, 5, '#ef86ae', '#f2c14e') +
  `<circle cx="20" cy="47" r="2.3" fill="#e2557f"/><circle cx="31" cy="49" r="2" fill="#e2557f"/><circle cx="44" cy="25" r="2" fill="#e2557f"/>`;

const violet = (x: number, y: number, s: number) =>
  at(x, y, s,
    `<ellipse cx="-4" cy="-4.5" rx="4.2" ry="5" fill="#7a45c0" stroke="#4e2585" stroke-width=".8" transform="rotate(-25 -4 -4.5)"/>` +
    `<ellipse cx="4" cy="-4.5" rx="4.2" ry="5" fill="#7a45c0" stroke="#4e2585" stroke-width=".8" transform="rotate(25 4 -4.5)"/>` +
    `<ellipse cx="-5.5" cy="2" rx="4.2" ry="3.8" fill="#a86ee6" stroke="#4e2585" stroke-width=".8"/>` +
    `<ellipse cx="5.5" cy="2" rx="4.2" ry="3.8" fill="#a86ee6" stroke="#4e2585" stroke-width=".8"/>` +
    `<ellipse cy="5.5" rx="4.4" ry="4" fill="#a86ee6" stroke="#4e2585" stroke-width=".8"/>` +
    `<circle cy="1" r="1.8" fill="#f2c14e"/>`);
const orchid = () =>
  `<path d="M27 64 C 27 52 24 40 22 30 M27 52 C 31 48 35 44 37 40" fill="none" stroke="#3a8f33" stroke-width="2" stroke-linecap="round"/>` +
  `<path d="M27 64 C 20 58 14 54 8 52 C 16 51 23 55 27 64 Z M27 64 C 33 56 40 53 47 54 C 40 57 32 60 27 64 Z" fill="${LEAF}" stroke="${STEM}" stroke-width=".8"/>` +
  violet(22, 27, 1.05) + violet(38, 39, 0.8) + `<circle cx="31" cy="20" r="2.2" fill="#7a45c0"/>`;

const mum = (x: number, y: number, s: number) =>
  at(x, y, s,
    Array.from({ length: 16 }, (_, i) =>
      `<ellipse cy="-7.5" rx="1.9" ry="4.4" fill="#f2a93b" stroke="#c8761a" stroke-width=".6" transform="rotate(${i * 22.5})"/>`).join('') +
    Array.from({ length: 10 }, (_, i) =>
      `<ellipse cy="-4.2" rx="1.8" ry="3.2" fill="#ffcf4d" stroke="#d99a22" stroke-width=".5" transform="rotate(${i * 36 + 18})"/>`).join('') +
    `<circle r="2.4" fill="#e08a1c"/>`);
const chrysanthemum = () =>
  `<path d="M24 40 C 25 50 26 56 27 64 M37 48 C 33 54 30 58 27 64" fill="none" stroke="#3a8f33" stroke-width="2.2" stroke-linecap="round"/>` +
  smallLeaf(25, 52, -160) + smallLeaf(26, 58, -20) + smallLeaf(33, 53, -70) +
  mum(23, 28, 1.25) + mum(39, 45, 0.8);

const bambooPanda = () =>
  stalk(17, 22, 64, -1, 0.8) + stalk(26, 17, 64, 1, 0.8) +
  // panda hugging the second stalk
  `<ellipse cx="35" cy="55" rx="8" ry="7" fill="${INK}"/><ellipse cx="35" cy="56" rx="4.8" ry="4.6" fill="${WHITE}"/>` +
  `<circle cx="30" cy="38" r="3.2" fill="${INK}"/><circle cx="40" cy="38" r="3.2" fill="${INK}"/>` +
  `<circle cx="35" cy="44" r="7.5" fill="${WHITE}" stroke="${INK}" stroke-width="1"/>` +
  `<g transform="translate(16.64 24.28) scale(.68)">${pandaFace}</g>` +
  `<path d="M28.5 50 C 25 50 24 53 26 54 M41 50 C 44 51 44 54 41 55" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;

// ---------- Assembly ----------
const ANIMALS: Record<string, [string, () => string, string]> = {
  east: ['東', shiba, 'EAST'], south: ['南', blackCat, 'SOUTH'], west: ['西', whiteCat, 'WEST'], north: ['北', panda, 'NORTH'],
};
const SEASONS: Record<string, [string, () => string]> = {
  spring: ['春', cherry], summer: ['夏', sunflower], autumn: ['秋', maple], winter: ['冬', snowman],
};
const FLOWERS: Record<string, [string, () => string]> = {
  plum: ['梅', plum], orchid: ['蘭', orchid], chrysanthemum: ['菊', chrysanthemum], bamboo: ['竹', bambooPanda],
};

const corner = (ch: string, c: string) => glyph(ch, 4, 4, 16, c);
const scene = (ch: string, art: string, word: string) =>
  corner(ch, C.navy) + '<g transform="translate(4 5.5) scale(.85)">' + art + '</g>' +
  (word.length > 8 ? label(word, 7, 46) : label(word));

function art(face: FaceId): string {
  const [kind, val] = face.split('-');
  const n = Number(val);
  switch (kind) {
    case 'dots': return dots(n) + numeral(n);
    case 'bamboo': return bamboo(n) + numeral(n);
    case 'characters': return chars(n) + numeral(n);
    case 'wind': {
      const [ch, draw, word] = ANIMALS[val];
      return corner(ch, C.navy) + draw() + label(word);
    }
    case 'dragon': {
      const [ch, ink, g, word] = GEMS[val];
      return corner(ch, ink) + gem(g) + label(word);
    }
    case 'season': {
      const [ch, draw] = SEASONS[val];
      return scene(ch, draw(), val.toUpperCase());
    }
    default: {
      const [ch, draw] = FLOWERS[val];
      return scene(ch, draw(), val.toUpperCase());
    }
  }
}

/** Full tile SVG for a modern face. Suit tiles always carry their corner number. */
export function modernFace(face: FaceId): string {
  return tileFrame(art(face));
}
