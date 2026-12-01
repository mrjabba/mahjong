import { LEVELS, levelById } from '../levels/levels';
import { hint, newGame, tap, tryShuffle, undo, type Game, type TapResult } from '../logic/game';
import { randomSeed, seededRng } from '../logic/rng';
import { DEFAULT_SAVE, loadSave, openStorage, storeSave, type SaveData } from '../logic/save';
import { animateRemoval, flashBlocked, onTileTap, renderBoard } from '../render/board-view';

const SITE = 'https://cedarparkgames.com/';
const LAST = LEVELS.length - 1;

export const unlockAfterWin = (unlocked: number, levelIdx: number): number =>
  Math.min(Math.max(unlocked, levelIdx + 1), LAST);

export const levelState = (i: number, unlocked: number): 'beaten' | 'current' | 'locked' =>
  i < unlocked ? 'beaten' : i === unlocked ? 'current' : 'locked';

/** Apply a tile tap; a winning match carries its unlock in the same result. */
export function playTap(g: Game, unlocked: number, id: number): { game: Game; result: TapResult; unlocked: number } {
  const { game, result } = tap(g, id);
  const won = result === 'matched' && game.status === 'won';
  const i = Math.max(0, LEVELS.findIndex((l) => l.id === g.levelId));
  return { game, result, unlocked: won ? unlockAfterWin(unlocked, i) : unlocked };
}

export function controls(g: Game): { undo: boolean; hint: boolean; shuffle: boolean } {
  const live = g.status !== 'won';
  return { undo: live && g.history.length > 0, hint: g.status === 'playing', shuffle: live };
}

/** Stuck-panel buttons: shuffle only when a reshuffle can clear the tiles; otherwise undo (or restart) leads. */
export function stuckActions(
  g: Game,
  canShuffle: boolean,
): { shuffle: boolean; undo: boolean; primary: 'shuffle' | 'undo' | 'restart' } {
  const undo = g.history.length > 0;
  return { shuffle: canShuffle, undo, primary: canShuffle ? 'shuffle' : undo ? 'undo' : 'restart' };
}

const icon = (paths: string) =>
  `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const UNDO_ICON = icon('<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>');
const HINT_ICON = icon(
  '<path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0 0 12 2z"/>',
);
const SHUFFLE_ICON = icon(
  '<path d="M16 3h5v5"/><path d="M4 20 21 3"/><path d="M21 16v5h-5"/><path d="M15 15l6 6"/><path d="M4 4l5 5"/>',
);

const dialog = (id: string, body: string) =>
  `<div class="overlay" id="${id}" hidden><div class="panel" role="dialog" aria-modal="true" aria-labelledby="${id}-title">${body}</div></div>`;

const SHELL = `
<div class="app">
  <header class="top">
    <a class="brand" href="${SITE}" aria-label="Cedar Park Games"><img src="./cpg-logo.webp" alt="" width="40" height="40"><span aria-hidden="true">Cedar Park<br>Games</span></a>
    <h1 class="level" id="title"></h1>
    <div class="actions"><button type="button" id="open-levels">Levels</button><button type="button" id="open-settings">Settings</button></div>
  </header>
  <main class="board-wrap"><svg class="board" id="board" xmlns="http://www.w3.org/2000/svg" aria-label="Tiles"></svg></main>
  <nav class="bar" aria-label="Game actions">
    <button type="button" id="undo">${UNDO_ICON}Undo</button>
    <button type="button" id="hint">${HINT_ICON}Hint</button>
    <button type="button" id="shuffle">${SHUFFLE_ICON}Shuffle</button>
  </nav>
</div>
${dialog(
  'won',
  `<h2 id="won-title">Level complete</h2><p id="won-final" hidden>You've finished every level!</p>
  <button type="button" class="primary" id="won-next">Next level</button>
  <a href="${SITE}">More games from Cedar Park Games</a>`,
)}
${dialog(
  'stuck',
  `<h2 id="stuck-title">No moves left</h2>
  <p id="stuck-msg" hidden>These tiles can't be untangled by shuffling. Undo or restart the level.</p>
  <button type="button" class="primary" id="stuck-shuffle">Shuffle</button>
  <button type="button" id="stuck-undo">Undo</button>
  <button type="button" id="stuck-restart">Restart level</button>`,
)}
${dialog(
  'levels',
  `<h2 id="levels-title">Levels</h2><div class="level-grid" id="level-grid"></div>
  <button type="button" id="levels-restart">Restart level</button>
  <button type="button" class="primary" id="levels-close">Close</button>`,
)}
${dialog(
  'settings',
  `<h2 id="settings-title">Settings</h2>
  <fieldset><legend>Tile set</legend>
    <label><input type="radio" name="tileset" value="traditional"> Traditional</label>
    <label><input type="radio" name="tileset" value="modern"> Modern</label>
  </fieldset>
  <label class="toggle"><input type="checkbox" role="switch" id="beginner"> Beginner numbers</label>
  <button type="button" class="primary" id="settings-close">Done</button>`,
)}`;

const rng = () => seededRng(randomSeed());
const levelIndex = (id: string) => Math.max(0, LEVELS.findIndex((l) => l.id === id));
const freshGame = (id: string) => newGame(id, (levelById(id) ?? LEVELS[0]).positions, rng());

function boot(store: Storage | null): { save: SaveData; game: Game } {
  try {
    // No storage (e.g. cookies blocked): an empty store loads the defaults.
    const save = loadSave(store ?? { getItem: () => null });
    return { save, game: save.game ?? freshGame(save.currentLevelId) };
  } catch {
    const save: SaveData = { ...DEFAULT_SAVE, settings: { ...DEFAULT_SAVE.settings } };
    return { save, game: freshGame(LEVELS[0].id) };
  }
}

export function mountApp(root: HTMLElement): void {
  root.innerHTML = SHELL;
  const $ = <T extends Element = HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
  const app = $('.app');
  const board = $<SVGSVGElement>('#board');
  const buttons = { undo: $<HTMLButtonElement>('#undo'), hint: $<HTMLButtonElement>('#hint'), shuffle: $<HTMLButtonElement>('#shuffle') };

  const store = openStorage(window);
  let { save, game } = boot(store);
  let hintPair: [number, number] | null = null;
  let busy = false;
  let openPanel: HTMLElement | null = null;
  let returnFocus: HTMLElement | null = null;
  /** Cached reshuffle of the current game: undefined = not tried yet, null = impossible. */
  let reshuffled: Game | null | undefined;
  const reshuffleOf = () => (reshuffled === undefined ? (reshuffled = tryShuffle(game, rng())) : reshuffled);

  const persist = () => {
    save.game = game;
    if (store) storeSave(store, save);
  };

  function draw() {
    const i = levelIndex(game.levelId);
    $('#title').innerHTML = `Level ${i + 1} <span>·</span> ${LEVELS[i].name}`;
    renderBoard(board, game.tiles, LEVELS[i].positions, save.settings, { selected: game.selected, hint: hintPair });
    const c = controls(game);
    for (const k of ['undo', 'hint', 'shuffle'] as const) {
      buttons[k].disabled = !c[k];
      buttons[k].setAttribute('aria-disabled', String(!c[k]));
    }
  }

  function show(id: string) {
    if (openPanel) openPanel.hidden = true;
    else returnFocus = document.activeElement as HTMLElement | null;
    openPanel = $(`#${id}`);
    openPanel.hidden = false;
    app.inert = true;
    openPanel.querySelector<HTMLElement>('.primary')?.focus();
  }

  function hide() {
    if (!openPanel) return;
    openPanel.hidden = true;
    openPanel = null;
    app.inert = false;
    returnFocus?.focus();
    returnFocus = null;
  }

  /** Show the end-of-game panel that matches the game status (if any). */
  function showStatus() {
    if (game.status === 'won') {
      const final = levelIndex(game.levelId) === LAST;
      $('#won-final').hidden = !final;
      $('#won-next').textContent = final ? 'Play again' : 'Next level';
      show('won');
    } else if (game.status === 'stuck') showStuck();
  }

  function showStuck() {
    const a = stuckActions(game, reshuffleOf() !== null);
    $('#stuck-msg').hidden = a.shuffle;
    for (const k of ['shuffle', 'undo', 'restart'] as const) {
      const b = $(`#stuck-${k}`);
      b.hidden = k !== 'restart' && !a[k];
      b.classList.toggle('primary', a.primary === k);
    }
    show('stuck');
  }

  /** Replace the game and persist it (no redraw). */
  function setGame(next: Game) {
    game = next;
    hintPair = null;
    reshuffled = undefined;
    persist();
  }

  /** Redraw and surface won/stuck. */
  function present() {
    draw();
    showStatus();
  }

  function commit(next: Game) {
    setGame(next);
    present();
  }

  /** Wrap a state-changing handler so it does nothing while a removal animation runs. */
  const guard = (fn: () => void) => () => {
    if (!busy) fn();
  };

  function startLevel(id: string) {
    save.currentLevelId = id;
    hide();
    commit(freshGame(id));
  }

  function doShuffle() {
    const next = reshuffleOf();
    if (!next) return showStuck(); // never restart silently: offer undo/restart instead
    hide();
    try {
      commit(next);
    } catch {
      // Unexpected failure (e.g. a tampered save that passed validation): restart rather than leave a blank board.
      startLevel(game.levelId);
    }
  }

  onTileTap(board, async (id) => {
    if (busy || openPanel) return;
    const prev = game;
    const r = playTap(game, save.unlocked, id);
    if (r.result === 'ignored') return;
    if (r.result === 'blocked') {
      if (hintPair) {
        hintPair = null;
        draw();
      }
      flashBlocked(board, id);
      return;
    }
    if (r.result !== 'matched') return commit(r.game);
    // Commit the match (and any unlock) first; the fade is purely cosmetic.
    save.unlocked = r.unlocked;
    setGame(r.game);
    busy = true;
    try {
      await animateRemoval(board, [prev.selected!, id]);
    } catch {
      // animation failure is harmless: just redraw
    } finally {
      busy = false;
    }
    present();
  });

  const doUndo = () => {
    hide();
    commit(undo(game));
  };
  buttons.undo.addEventListener('click', guard(doUndo));
  buttons.hint.addEventListener(
    'click',
    guard(() => {
      hintPair = hint(game);
      draw();
    }),
  );
  buttons.shuffle.addEventListener('click', guard(doShuffle));
  $('#stuck-shuffle').addEventListener('click', guard(doShuffle));
  $('#stuck-undo').addEventListener('click', guard(doUndo));
  $('#stuck-restart').addEventListener('click', guard(() => startLevel(game.levelId)));
  $('#won-next').addEventListener(
    'click',
    guard(() => {
      const i = levelIndex(game.levelId);
      startLevel(LEVELS[i === LAST ? 0 : i + 1].id);
    }),
  );

  // Levels
  const grid = $('#level-grid');
  $('#open-levels').addEventListener('click', guard(() => {
    grid.innerHTML = LEVELS.map((l, i) => {
      const st = levelState(i, save.unlocked);
      const locked = st === 'locked';
      const playing = l.id === game.levelId ? ' aria-current="true"' : '';
      return `<button type="button" class="lv is-${st}" data-id="${l.id}" aria-label="Level ${i + 1}, ${l.name}${locked ? ', locked' : ''}"${playing}${locked ? ' disabled aria-disabled="true"' : ''}>${i + 1}</button>`;
    }).join('');
    show('levels');
  }));
  grid.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('button.lv');
    if (!b || b.disabled || busy) return;
    const id = b.dataset.id!;
    if (id === game.levelId && game.status !== 'won') hide();
    else startLevel(id);
  });
  $('#levels-restart').addEventListener('click', guard(() => startLevel(game.levelId)));
  $('#levels-close').addEventListener('click', hide);

  // Settings
  const beginner = $<HTMLInputElement>('#beginner');
  const syncSettings = () => {
    for (const r of root.querySelectorAll<HTMLInputElement>('input[name="tileset"]')) r.checked = r.value === save.settings.tileSet;
    const modern = save.settings.tileSet === 'modern';
    beginner.checked = modern || save.settings.beginnerNumbers;
    beginner.disabled = modern;
  };
  $('#open-settings').addEventListener('click', () => {
    syncSettings();
    show('settings');
  });
  $('#settings').addEventListener('change', (e) => {
    const input = e.target as HTMLInputElement;
    if (input.name === 'tileset') save.settings.tileSet = input.value === 'modern' ? 'modern' : 'traditional';
    else if (input === beginner) save.settings.beginnerNumbers = beginner.checked;
    syncSettings();
    persist();
    draw();
  });
  $('#settings-close').addEventListener('click', hide);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && openPanel && (openPanel.id === 'levels' || openPanel.id === 'settings')) hide();
  });

  let frame = 0;
  const redraw = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(draw);
  };
  window.addEventListener('resize', redraw);
  window.addEventListener('orientationchange', redraw);

  persist();
  draw();
  showStatus();
}
