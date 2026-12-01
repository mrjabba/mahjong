import type { FaceId } from '../../logic/tiles';
import { glyph } from '../glyph';
import { C, numeral } from './art';
import { tileFrame } from './frame';

// Traditional set: classic inks on ivory. Art is in face coords 54×74.

const ORANGE = '#e09a22';
const BRANCH = '#5b3b22';
const r1 = (v: number) => Math.round(v * 100) / 100;

// ---------- Dots ----------
const ring = (x: number, y: number, c: string, r: number) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="${r < 7 ? 2 : 2.4}"/>` +
  `<circle cx="${x}" cy="${y}" r="${r * 0.5}" fill="none" stroke="${c}" stroke-width="1.6"/>` +
  `<circle cx="${x}" cy="${y}" r="${r * 0.18}" fill="${c}"/>`;

/** The big 1-dot: a ring with a petal band, like the classic "pancake". */
const bigDot = () => {
  const petals = Array.from({ length: 12 }, (_, i) => {
    const a = (i * 30 * Math.PI) / 180;
    return `<circle cx="${r1(27 + 10.5 * Math.cos(a))}" cy="${r1(40 + 10.5 * Math.sin(a))}" r="2" fill="${C.green}"/>`;
  }).join('');
  return (
    `<circle cx="27" cy="40" r="16" fill="none" stroke="${C.blue}" stroke-width="2.6"/>` +
    petals +
    `<circle cx="27" cy="40" r="7" fill="none" stroke="${C.red}" stroke-width="2.4"/>` +
    `<circle cx="27" cy="40" r="2.6" fill="${C.red}"/>`
  );
};

type Dot = [x: number, y: number, c: string];
const B = C.blue, G = C.green, R = C.red;
const DOTS: Record<number, { r: number; dots: Dot[] }> = {
  2: { r: 9, dots: [[27, 24, B], [27, 54, G]] },
  3: { r: 8, dots: [[39, 19, B], [27, 39, R], [15, 59, G]] },
  4: { r: 9, dots: [[17, 26, B], [37, 26, G], [17, 52, G], [37, 52, B]] },
  5: { r: 8, dots: [[16, 22, B], [38, 22, G], [27, 39, R], [16, 56, G], [38, 56, B]] },
  6: { r: 7.5, dots: [[17, 17, G], [37, 17, G], [17, 41, R], [37, 41, R], [17, 59, R], [37, 59, R]] },
  7: { r: 6.5, dots: [[40, 13, G], [27, 21, G], [14, 29, G], [17, 45, R], [37, 45, R], [17, 61, R], [37, 61, R]] },
  8: { r: 6.8, dots: [[17, 13, B], [37, 13, B], [17, 29, B], [37, 29, B], [17, 45, B], [37, 45, B], [17, 61, B], [37, 61, B]] },
  9: {
    r: 6.6,
    dots: [[13, 17, B], [27, 17, B], [41, 17, B], [13, 37, R], [27, 37, R], [41, 37, R], [13, 57, G], [27, 57, G], [41, 57, G]],
  },
};
const dots = (n: number) => (n === 1 ? bigDot() : DOTS[n].dots.map(([x, y, c]) => ring(x, y, c, DOTS[n].r)).join(''));

// ---------- Bamboo ----------
const stick = (x: number, y: number, c: string, h: number, tilt = 0) =>
  `<g${tilt ? ` transform="rotate(${tilt} ${x} ${y + h / 2})"` : ''}>` +
  `<rect x="${x - 2.6}" y="${y}" width="5.2" height="${h}" rx="2.6" fill="${c}"/>` +
  `<rect x="${x - 3.4}" y="${y + h / 2 - 1.2}" width="6.8" height="2.4" rx="1.2" fill="${c}"/>` +
  `<line x1="${x}" y1="${y + 3}" x2="${x}" y2="${y + h - 3}" stroke="#fff" stroke-opacity=".55" stroke-width="1"/>` +
  '</g>';

const bird = () =>
  // tail feathers
  `<path d="M21 50 C 17 56 13 60 9 66" fill="none" stroke="${C.red}" stroke-width="2.6" stroke-linecap="round"/>` +
  `<path d="M23 52 C 21 58 20 62 19 68" fill="none" stroke="${C.green}" stroke-width="2.6" stroke-linecap="round"/>` +
  `<path d="M26 52 C 27 58 28 62 30 67" fill="none" stroke="${C.blue}" stroke-width="2.6" stroke-linecap="round"/>` +
  `<circle cx="9" cy="66" r="2" fill="${C.red}"/><circle cx="19" cy="68" r="2" fill="${C.green}"/><circle cx="30" cy="67" r="2" fill="${C.blue}"/>` +
  // body
  `<path d="M20 52 C 13 42 17 29 28 27 C 37 26 42 33 39 42 C 36 51 28 57 20 52 Z" fill="${C.green}"/>` +
  `<path d="M23 39 C 29 35 36 39 34 48 C 29 48 24 44 23 39 Z" fill="${C.blue}"/>` +
  `<path d="M26 42 C 29 41 32 43 31 46" fill="none" stroke="#fff" stroke-width="1" stroke-opacity=".7"/>` +
  // head, crest, beak, eye
  `<circle cx="35" cy="24" r="6" fill="${C.green}"/>` +
  `<path d="M33 18.5 C 31 14 33 10 36 8 C 36 12 37 15 36 18.5 Z" fill="${C.red}"/>` +
  `<path d="M36 18.5 C 37 14 40 12 43 12 C 41 15 40 17 38 19.5 Z" fill="${C.red}"/>` +
  `<path d="M40.5 22 L 47 24.5 L 40.5 26.5 Z" fill="${ORANGE}"/>` +
  `<circle cx="36.5" cy="23" r="2" fill="#fff"/><circle cx="37" cy="23" r="1" fill="${C.navy}"/>`;

const bamboo = (n: number): string => {
  switch (n) {
    case 1: return bird();
    case 2: return stick(27, 20, G, 21) + stick(27, 45, G, 21);
    case 3: return stick(27, 20, G, 21) + stick(18, 45, G, 21) + stick(36, 45, G, 21);
    case 4: return [21, 35].map(x => stick(x, 20, G, 21) + stick(x, 45, G, 21)).join('');
    case 5: return [15, 39].map(x => stick(x, 18, G, 20) + stick(x, 48, G, 20)).join('') + stick(27, 30, R, 20);
    case 6: return [17, 29.5, 42].map((x, i) => stick(x, 20, i === 1 ? R : G, 21) + stick(x, 45, G, 21)).join('');
    case 7: return stick(27, 7, R, 18) + [15, 27, 39].map(x => stick(x, 29, G, 17) + stick(x, 50, G, 17)).join('');
    case 8:
      return (
        stick(11, 14, G, 22) + stick(21, 14, G, 22, 22) + stick(33, 14, G, 22, -22) + stick(43, 14, G, 22) +
        stick(11, 44, G, 22) + stick(21, 44, G, 22, -22) + stick(33, 44, G, 22, 22) + stick(43, 44, G, 22)
      );
    default: return [14, 27, 40].map(x => [8, 29, 50].map(y => stick(x, y, x === 27 ? R : G, 16)).join('')).join('');
  }
};

// ---------- Characters, honours ----------
const chars = (n: number) => glyph('一二三四五六七八九'[n - 1], 20, 5, 24, C.blue) + glyph('萬', 9, 30, 36, C.red);
const big = (ch: string, c: string) => glyph(ch, 6, 15, 42, c);
const whiteDragon = () =>
  `<rect x="10" y="12" width="34" height="50" rx="3" fill="none" stroke="${C.blue}" stroke-width="2.5"/>` +
  `<rect x="14" y="16" width="26" height="42" rx="2" fill="none" stroke="${C.blue}" stroke-width="1.2"/>`;

// ---------- Seasons: leafy wreath + motif, red glyph top right ----------
const wreath = () =>
  `<circle cx="27" cy="42" r="17" fill="none" stroke="${C.green}" stroke-width="2.6"/>` +
  `<path d="M14 30 C 9 26 9 20 12 16 C 16 20 17 25 14 30 Z" fill="${C.green}"/>` +
  `<path d="M15 29 C 18 24 23 22 27 22 C 25 27 20 30 15 29 Z" fill="${C.green}"/>`;
const season = (ch: string, motif: string) => glyph(ch, 37, 4, 13, C.red) + wreath() + motif;

const spring = () =>
  `<path d="M27 54 L 27 36" stroke="${C.green}" stroke-width="2.4" stroke-linecap="round"/>` +
  `<path d="M27 47 C 20 48 16 44 15 38 C 22 37 26 41 27 47 Z" fill="${C.green}"/>` +
  `<path d="M27 43 C 33 43 38 38 39 32 C 32 32 28 36 27 43 Z" fill="${C.green}"/>` +
  `<path d="M27 37 C 23 34 23 29 27 26 C 31 29 31 34 27 37 Z" fill="${C.red}"/>`;

const summer = () =>
  Array.from({ length: 8 }, (_, i) => {
    const a = (i * 45 * Math.PI) / 180;
    const p = (d: number) => `${r1(27 + d * Math.cos(a))} ${r1(42 + d * Math.sin(a))}`;
    return `<path d="M${p(9)} L ${p(13.5)}" stroke="${C.red}" stroke-width="2.4" stroke-linecap="round"/>`;
  }).join('') + `<circle cx="27" cy="42" r="6.5" fill="${C.red}"/>`;

const autumn = () =>
  `<path d="M27 31 C 36 35 38 45 30 53 C 22 51 18 41 27 31 Z" fill="${ORANGE}" transform="rotate(-25 27 42)"/>` +
  `<path d="M27 31 L 28 55" stroke="${C.red}" stroke-width="1.6" stroke-linecap="round" transform="rotate(-25 27 42)"/>` +
  `<path d="M27.4 39 L 32 36 M27.7 45 L 32.5 42 M27.6 42 L 23 39 M27.9 48 L 23.5 45" stroke="${C.red}" stroke-width="1.1" stroke-linecap="round" transform="rotate(-25 27 42)"/>`;

const winter = () => {
  const arm = (a: number) => {
    const r = (d: number) => (a * Math.PI) / 180 + d;
    const ex = r1(27 + 12 * Math.cos(r(0))), ey = r1(42 + 12 * Math.sin(r(0)));
    const mx = 27 + 8 * Math.cos(r(0)), my = 42 + 8 * Math.sin(r(0));
    const v = (s: number) => `${r1(mx + 3.5 * Math.cos(r(s)))} ${r1(my + 3.5 * Math.sin(r(s)))}`;
    return `<path d="M27 42 L ${ex} ${ey} M ${v(2.4)} L ${r1(mx)} ${r1(my)} L ${v(-2.4)}" fill="none" stroke="${C.blue}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
  };
  return [0, 60, 120, 180, 240, 300].map(a => arm(a - 90)).join('') + `<circle cx="27" cy="42" r="2" fill="${C.red}"/>`;
};

// ---------- Flowers: a plant drawn large, blue glyph top left ----------
const flower = (ch: string, plant: string) => glyph(ch, 4, 4, 13, C.blue) + plant;

const blossom = (x: number, y: number, s: number) =>
  [0, 72, 144, 216, 288].map(d => {
    const a = ((d - 90) * Math.PI) / 180;
    return `<circle cx="${r1(x + s * Math.cos(a))}" cy="${r1(y + s * Math.sin(a))}" r="${r1(s * 0.85)}" fill="${C.red}"/>`;
  }).join('') + `<circle cx="${x}" cy="${y}" r="${r1(s * 0.55)}" fill="${ORANGE}"/>`;

const plum = () =>
  `<path d="M10 66 C 18 56 22 48 24 38 C 26 28 32 22 44 16 M24 44 C 30 44 36 48 42 54 M22 52 C 17 48 13 42 12 34" fill="none" stroke="${BRANCH}" stroke-width="2.6" stroke-linecap="round"/>` +
  blossom(37, 21, 4.2) + blossom(40, 52, 4.2) + blossom(14, 35, 3.6) + blossom(26, 31, 3);

const orchid = () =>
  `<path d="M27 66 C 20 56 12 52 6 52 M27 66 C 34 54 42 50 48 50 M27 66 C 24 56 22 50 22 44" fill="none" stroke="${C.green}" stroke-width="2.2" stroke-linecap="round"/>` +
  `<path d="M27 40 C 20 36 18 26 22 18 C 28 22 30 32 27 40 Z" fill="none" stroke="${C.red}" stroke-width="2" stroke-linejoin="round"/>` +
  `<path d="M27 40 C 18 40 12 34 11 26 C 19 26 25 32 27 40 Z" fill="none" stroke="${C.red}" stroke-width="2" stroke-linejoin="round"/>` +
  `<path d="M27 40 C 36 40 42 34 43 26 C 35 26 29 32 27 40 Z" fill="none" stroke="${C.red}" stroke-width="2" stroke-linejoin="round"/>` +
  `<path d="M27 40 C 24 44 24 48 27 50 C 30 48 30 44 27 40 Z" fill="${C.red}"/>`;

const chrysanthemum = () =>
  `<path d="M27 66 L 27 50" stroke="${C.green}" stroke-width="2.4" stroke-linecap="round"/>` +
  `<path d="M27 60 C 20 60 15 56 14 51 C 20 50 25 54 27 60 Z M27 58 C 34 58 39 54 40 49 C 34 48 29 52 27 58 Z" fill="${C.green}"/>` +
  Array.from({ length: 16 }, (_, i) =>
    `<ellipse cx="27" cy="22" rx="2.4" ry="7" fill="${ORANGE}" stroke="${C.red}" stroke-width=".8" transform="rotate(${i * 22.5} 27 32)"/>`,
  ).join('') +
  `<circle cx="27" cy="32" r="5" fill="${C.red}"/>`;

const bambooPlant = () => {
  const culm = (x: number, top: number) =>
    `<rect x="${x - 2.8}" y="${top}" width="5.6" height="${66 - top}" rx="2" fill="${C.green}"/>` +
    [top + 12, top + 26, top + 40].filter(y => y < 64).map(y =>
      `<rect x="${x - 3.6}" y="${y}" width="7.2" height="2" rx="1" fill="${C.green}"/><rect x="${x - 2.8}" y="${y + 2}" width="5.6" height="1" fill="#fff" fill-opacity=".5"/>`,
    ).join('');
  const leaf = (x: number, y: number, a: number) =>
    `<path d="M${x} ${y} C ${x + 4} ${y - 3} ${x + 10} ${y - 3} ${x + 15} ${y} C ${x + 10} ${y + 2} ${x + 4} ${y + 2} ${x} ${y} Z" fill="${C.green}" transform="rotate(${a} ${x} ${y})"/>`;
  return culm(20, 20) + culm(34, 12) + leaf(36, 22, -30) + leaf(36, 30, 10) + leaf(18, 28, 200) + leaf(18, 36, 160);
};

// ---------- Assembly ----------
const SEASONS: Record<string, [string, () => string]> = {
  spring: ['春', spring], summer: ['夏', summer], autumn: ['秋', autumn], winter: ['冬', winter],
};
const FLOWERS: Record<string, [string, () => string]> = {
  plum: ['梅', plum], orchid: ['蘭', orchid], chrysanthemum: ['菊', chrysanthemum], bamboo: ['竹', bambooPlant],
};

/** Faces whose art reaches the top-left corner; shrunk toward the lower right when the corner number shows. */
const CROWDED = new Set(['dots-4', 'dots-5', 'dots-6', 'dots-7', 'dots-8', 'dots-9', 'bamboo-5', 'bamboo-8', 'bamboo-9']);

function art(face: FaceId): string {
  const [kind, val] = face.split('-');
  const n = Number(val);
  switch (kind) {
    case 'dots': return dots(n);
    case 'bamboo': return bamboo(n);
    case 'characters': return chars(n);
    case 'wind': return big({ east: '東', south: '南', west: '西', north: '北' }[val]!, C.blue);
    case 'dragon': return val === 'white' ? whiteDragon() : val === 'red' ? big('中', C.red) : big('發', C.green);
    case 'season': {
      const [ch, motif] = SEASONS[val];
      return season(ch, motif());
    }
    default: {
      const [ch, plant] = FLOWERS[val];
      return flower(ch, plant());
    }
  }
}

export function traditionalFace(face: FaceId, opts: { beginnerNumbers: boolean }): string {
  const inner = art(face);
  const suit = /^(dots|bamboo|characters)-/.test(face);
  if (!suit || !opts.beginnerNumbers) return tileFrame(inner);
  const n = Number(face.split('-')[1]);
  const body = CROWDED.has(face) ? `<g transform="translate(7 9.8) scale(.86)">${inner}</g>` : inner;
  return tileFrame(body + numeral(n));
}
