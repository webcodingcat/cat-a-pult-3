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
import { createHud } from './hud';
import { fieldLabel } from './label';
import { fitColumn } from './layout';
import { createGameOverOverlay } from './overlay';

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

  const restart = () => {
    if (state.phase !== 'over') return;
    state = createGame(state.rng);
    overlay.hide();
    hud.setStatus('Playing');
  };
  const overlay = createGameOverOverlay(restart);

  const onEvents = (events: GameEvent[]) => {
    renderer.notify(events);
    for (const event of events) {
      if (event.type !== 'gameOver') continue;
      const isNewBest = event.score > best;
      store.save(event.score);
      best = Math.max(best, event.score);
      hud.setBest(best);
      hud.setStatus('Game over');
      overlay.show(event.score, best, isNewBest);
    }
  };

  const emit = (command: Command) => {
    if (command.type === 'restart') return restart();
    if (command.type !== 'aim' && command.type !== 'fire') return;
    const result = applyIntent(state, command);
    state = result.state;
    onEvents(result.events);
    updateLabel();
  };

  let last: number | null = null;
  let acc = 0;
  let attached = false;
  const frame = (now: number) => {
    const dt = last === null ? 0 : Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    acc += dt;
    while (acc >= config.STEP) {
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
