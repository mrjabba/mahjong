import { freeIds, type Position, type Tile } from '../logic/board';
import type { Settings } from '../logic/save';
import type { FaceId } from '../logic/tiles';
import { CHROME_H_PORTRAIT, FACE_H, FACE_W, THICK, fit } from './fit';
import { faceSvg } from './tiles';

const SVG_NS = 'http://www.w3.org/2000/svg';
const LIFT = 6;

const cap = (w: string) => w[0].toUpperCase() + w.slice(1);

function faceLabel(face: FaceId): string {
  const [kind, name] = face.split('-');
  if (kind === 'dots' || kind === 'bamboo' || kind === 'characters') return `${name} of ${cap(kind)}`;
  if (kind === 'wind') return `${cap(name)} Wind`;
  if (kind === 'dragon') return `${cap(name)} Dragon`;
  return cap(name);
}

/** Paint order: z ascending; within a layer raised (selected/hinted) tiles last, then y ascending, x ascending (each tile covers its left neighbour's side band). */
export function drawOrder(tiles: readonly Tile[], raised: ReadonlySet<number>): Tile[] {
  return [...tiles].sort(
    (a, b) =>
      a.pos.z - b.pos.z ||
      +raised.has(a.id) - +raised.has(b.id) ||
      a.pos.y - b.pos.y ||
      a.pos.x - b.pos.x,
  );
}

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function renderBoard(
  root: SVGSVGElement,
  tiles: readonly Tile[],
  layout: readonly Position[],
  s: Settings,
  view: { selected: number | null; hint: [number, number] | null },
): void {
  const vp = {
    w: root.clientWidth || 360,
    h: root.clientHeight || 640 - CHROME_H_PORTRAIT,
  };
  // Fit the level's full layout so tiles stay put as pairs are removed.
  const f = fit(layout, vp);
  const free = new Set(freeIds(tiles));
  const sx = f.tileW / FACE_W; // art units -> px
  const raised = new Set<number>(view.hint ?? []);
  if (view.selected !== null) raised.add(view.selected);
  const sorted = drawOrder(tiles, raised);
  const html = sorted
    .map((t) => {
      const isFreeTile = free.has(t.id);
      const selected = view.selected === t.id;
      const hinted = view.hint?.includes(t.id) ?? false;
      const px = f.offsetX + (t.pos.x / 2) * f.tileW - t.pos.z * f.depth;
      const py = f.offsetY + (t.pos.y / 2) * f.tileH - t.pos.z * f.depth - (selected ? LIFT : 0);
      const cls = ['tile', isFreeTile ? '' : 'is-blocked', selected ? 'is-selected' : '', hinted ? 'is-hint' : '']
        .filter(Boolean)
        .join(' ');
      const label = faceLabel(t.face) + (isFreeTile ? '' : ', blocked');
      const art = faceSvg(t.face, s).replace('<svg ', `<svg width="${60 * sx}" height="${80 * sx}" `);
      return (
        `<g class="${cls}" data-id="${t.id}" role="button" aria-label="${label}"` +
        `${isFreeTile ? ' tabindex="0"' : ''} aria-pressed="${selected}" transform="translate(${px} ${py})">${art}</g>`
      );
    })
    .join('');
  root.setAttribute('viewBox', `0 0 ${vp.w} ${vp.h}`);
  const active = document.activeElement;
  const focusId = active && root.contains(active) ? (active.closest<SVGGElement>('.tile')?.dataset.id ?? null) : null;
  const hadFocus = active !== null && root.contains(active);
  root.innerHTML = html;
  if (hadFocus) {
    const next =
      (focusId !== null && root.querySelector<SVGGElement>(`.tile[data-id="${focusId}"][tabindex]`)) ||
      root.querySelector<SVGGElement>('.tile[tabindex]');
    next?.focus();
  }
}

/** Delegated pointer listeners plus Enter/Space for keyboard users. A tap is a primary press and release on the same tile. */
export function onTileTap(root: SVGSVGElement, cb: (id: number) => void): void {
  const idOf = (e: Event) => {
    const g = (e.target as Element).closest<SVGGElement>('.tile');
    return g ? Number(g.dataset.id) : null;
  };
  const primary = (e: PointerEvent) => e.isPrimary && e.button === 0;
  let downId: number | null = null;
  root.addEventListener('pointerdown', (e) => {
    downId = primary(e) ? idOf(e) : null;
  });
  root.addEventListener('pointerup', (e) => {
    const id = idOf(e);
    const hit = primary(e) && id !== null && id === downId;
    downId = null;
    if (hit) cb(id);
  });
  root.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const id = idOf(e);
    if (id === null) return;
    e.preventDefault();
    cb(id);
  });
}

const tileEl = (root: SVGSVGElement, id: number) => root.querySelector<SVGGElement>(`.tile[data-id="${id}"]`);

/** 200ms shake for a tapped blocked tile (none under reduced motion). */
export function flashBlocked(root: SVGSVGElement, id: number): void {
  const el = tileEl(root, id);
  if (!el || reducedMotion()) return;
  el.classList.add('is-shake');
  setTimeout(() => el.classList.remove('is-shake'), 200);
}

/** Fade matched tiles out (~200ms); resolves immediately under reduced motion. */
export async function animateRemoval(root: SVGSVGElement, ids: readonly number[]): Promise<void> {
  if (reducedMotion()) return;
  const anims = ids.flatMap((id) => {
    const el = tileEl(root, id);
    return el ? [el.animate({ opacity: [1, 0] }, { duration: 200, fill: 'forwards' }).finished] : [];
  });
  await Promise.all(anims);
}
