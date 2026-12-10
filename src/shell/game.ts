import {
  applyIntent,
  config,
  createGame,
  type GameEvent,
  type GameState,
  step,
} from '../core';
import { attachInput, type Command } from '../input';
import { createRenderer } from '../render';
import { createBestStore } from '../storage';
import { createHelp } from './help';
import { createHud } from './hud';
import { fieldLabel } from './label';
import { fitColumn } from './layout';
import { createGameOverOverlay, createPanel } from './overlay';
import {
  initialScreen,
  nextScreen,
  type Screen,
  type ScreenAction,
  statusOf,
  type View,
} from './views';

const MAX_FRAME = 0.25;

function seedFromUrl(): number {
  const raw = new URLSearchParams(location.search).get('seed');
  if (raw !== null && /^-?\d+$/.test(raw)) return Number(raw);
  return Date.now();
}

export function startGame(canvas: HTMLCanvasElement): void {
  const renderer = createRenderer(canvas);
  let state: GameState = createGame(seedFromUrl());
  canvas.setAttribute('role', 'img');
  const store = createBestStore();
  let best = store.load();
  const hud = createHud(best);

  const updateLabel = () => {
    const label = fieldLabel(state);
    if (canvas.getAttribute('aria-label') !== label) {
      canvas.setAttribute('aria-label', label);
    }
  };

  const column = document.getElementById('column');
  const main = document.getElementById('app');
  const resize = () => {
    if (!column || !main) return;
    const pad = getComputedStyle(main);
    const availWidth =
      main.clientWidth -
      Number.parseFloat(pad.paddingLeft) -
      Number.parseFloat(pad.paddingRight);
    const availHeight =
      main.clientHeight -
      Number.parseFloat(pad.paddingTop) -
      Number.parseFloat(pad.paddingBottom);
    const fit = fitColumn(availWidth, availHeight);
    column.style.width = `${fit.width}px`;
    column.style.height = `${fit.height}px`;
    // The canvas is as wide as the column in field proportions; the HUD
    // row above takes the rest.
    const height = (fit.width * config.FIELD_HEIGHT) / config.FIELD_WIDTH;
    canvas.style.width = `${fit.width}px`;
    canvas.style.height = `${height}px`;
    renderer.resize(fit.width, height, window.devicePixelRatio || 1);
  };
  resize();
  if (main) new ResizeObserver(resize).observe(main);

  let screen: Screen = initialScreen;
  let turn: -1 | 0 | 1 = 0;
  const startPanel = createPanel('start-overlay');
  const pausePanel = createPanel('pause-overlay');
  const helpPanel = createHelp(() => go('close'));
  const overPanel = createGameOverOverlay(() => go('restart'));
  let shown: View | null = null;

  // Moves to the next screen and shows what belongs to it.
  const go = (action: ScreenAction) => {
    screen = nextScreen(screen, action);
    hud.setStatus(statusOf(screen));
    if (screen.view === shown) return;
    const before = shown;
    shown = screen.view;
    if (before === 'over' && screen.view === 'round') {
      state = createGame(state.rng);
      renderer.reset?.();
    }
    startPanel.hide();
    pausePanel.hide();
    overPanel.hide();
    helpPanel.hide();
    if (screen.view === 'help') helpPanel.show();
    else if (screen.view === 'start') startPanel.show();
    else if (screen.view === 'paused') pausePanel.show();
    else if (screen.view === 'over') {
      overPanel.show(state.score, best, newBest);
    } else if (screen.view === 'round') {
      // Space must fire, not press the button that was focused.
      (document.activeElement as HTMLElement | null)?.blur();
    }
  };
  let newBest = false;
  go('close'); // shows the start view

  const onEvents = (events: GameEvent[]) => {
    renderer.notify(events);
    for (const event of events) {
      if (event.type !== 'gameOver') continue;
      newBest = event.score > best;
      store.save(event.score);
      best = Math.max(best, event.score);
      hud.setBest(best);
      go('gameOver');
    }
  };

  const emit = (command: Command) => {
    if (command.type === 'pause') return go('pause');
    if (command.type === 'help') return go('help');
    if (command.type === 'restart') return go('restart');
    // A key release must be seen in any view, or the aim keeps turning.
    if (command.type === 'turn') {
      turn = command.dir;
      return;
    }
    if (screen.view !== 'round') return;
    if (command.type !== 'aim' && command.type !== 'fire') return;
    const result = applyIntent(state, command);
    state = result.state;
    onEvents(result.events);
    updateLabel();
  };

  document.getElementById('play')?.addEventListener('click', () => go('play'));
  document
    .getElementById('resume')
    ?.addEventListener('click', () => go('resume'));
  document
    .getElementById('pause-button')
    ?.addEventListener('click', () => go('pause'));
  for (const id of ['start-help', 'pause-help', 'help-button']) {
    document.getElementById(id)?.addEventListener('click', () => go('help'));
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') go('hidden');
  });
  window.addEventListener('pagehide', () => go('hidden'));

  let last: number | null = null;
  let acc = 0;
  let attached = false;
  const frame = (now: number) => {
    if (screen.view !== 'round') {
      // The clock restarts on resume: no catch-up.
      last = null;
      acc = 0;
    }
    const dt = last === null ? 0 : Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    acc += dt;
    while (acc >= config.STEP && screen.view === 'round') {
      if (turn !== 0) {
        const angle = state.aim + turn * config.TURN_RATE * config.STEP;
        state = applyIntent(state, { type: 'aim', angle }).state;
      }
      const result = step(state, config.STEP);
      state = result.state;
      onEvents(result.events);
      acc -= config.STEP;
    }
    updateLabel();
    hud.update(state);
    renderer.draw(state, now / 1000);
    if (!attached) {
      attached = true;
      attachInput(
        canvas,
        (x, y) => {
          const r = canvas.getBoundingClientRect();
          return {
            x: ((x - r.left) / r.width) * config.FIELD_WIDTH,
            y: ((y - r.top) / r.height) * config.FIELD_HEIGHT,
          };
        },
        emit,
      );
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
