import type { Bubble, GameEvent, GameState } from '../core';
import { cellCenter, config } from '../core';
import {
  type AnimationKind,
  animationLook,
  rowDone,
  rowLook,
} from './animations';
import { drawCat } from './cat';
import { palette } from './palette';
import { createSprites } from './sprites';

export interface Renderer {
  resize(cssWidth: number, cssHeight: number, dpr: number): void;
  notify(events: GameEvent[]): void;
  draw(state: GameState, now: number): void;
  /** Drops all running animations (a new round). */
  reset?(): void;
}

export function createRenderer(canvas: HTMLCanvasElement): Renderer {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas is not available');
  // Field units to device pixels.
  let scale = 1;

  const sprites = createSprites();
  const disc = (x: number, y: number, bubble: Bubble) =>
    sprites.draw(ctx, bubble.color, x, y);
  // The bubbles, and the border with the death line, change rarely; they are
  // painted into layers again only when the rows or the canvas size change.
  // Only the bubble layer slides when a row is added.
  const layer = new OffscreenCanvas(1, 1);
  const layerCtx = layer.getContext('2d');
  const frame = new OffscreenCanvas(1, 1);
  const frameCtx = frame.getContext('2d');
  // Background, bubbles and frame in one: drawn alone while nothing slides.
  const still = new OffscreenCanvas(1, 1);
  const stillCtx = still.getContext('2d');
  let layerRows: GameState['rows'] | null = null;
  let layerParity = -1;

  const paintField = (
    g: OffscreenCanvasRenderingContext2D,
    state: GameState,
  ) => {
    g.clearRect(0, 0, config.FIELD_WIDTH, config.FIELD_HEIGHT);
    state.rows.forEach((row, r) => {
      row.forEach((cell, c) => {
        if (!cell) return;
        const p = cellCenter(state, r, c);
        sprites.draw(g, cell.color, p.x, p.y);
      });
    });
  };

  const paintFrame = (g: OffscreenCanvasRenderingContext2D) => {
    // Field border: a wide faint stroke under a thin one gives the glow (no blur).
    g.save();
    g.strokeStyle = '#A0A0C8';
    for (const [w, alpha] of [
      [0.3, 0.08],
      [0.15, 0.12],
      [0.05, 0.5],
    ] as const) {
      g.globalAlpha = alpha;
      g.lineWidth = w;
      g.strokeRect(0, 0, config.FIELD_WIDTH, config.FIELD_HEIGHT);
    }
    g.restore();

    // Death line: dashed pink at the top of DEATH_ROW.
    g.save();
    g.strokeStyle = palette.danger;
    g.lineWidth = 0.06;
    g.setLineDash([0.3, 0.2]);
    g.beginPath();
    const lineY = config.DEATH_ROW * config.ROW_HEIGHT;
    g.moveTo(0, lineY);
    g.lineTo(config.FIELD_WIDTH, lineY);
    g.stroke();
    g.restore();
  };

  // Animations start at the next draw, which knows the clock.
  interface Running {
    kind: AnimationKind;
    x: number;
    y: number;
    color: number;
    start: number | null;
  }
  let running: Running[] = [];
  let rowStart: number | null | undefined; // undefined: no row animation
  // Parity of the field as the events see it: the last drawn state plus rows added since.
  let parity = 0;

  const media =
    typeof matchMedia === 'function'
      ? matchMedia('(prefers-reduced-motion: reduce)')
      : null;
  let reduced = media?.matches ?? false;
  media?.addEventListener?.('change', (e) => {
    reduced = e.matches;
  });

  return {
    reset() {
      running = [];
      rowStart = undefined;
    },
    resize(cssWidth, _cssHeight, dpr) {
      canvas.width = Math.round(cssWidth * dpr);
      canvas.height = Math.round(
        (cssWidth * dpr * config.FIELD_HEIGHT) / config.FIELD_WIDTH,
      );
      scale = canvas.width / config.FIELD_WIDTH;
      sprites.rebuild(scale);
      layer.width = canvas.width;
      layer.height = canvas.height;
      frame.width = canvas.width;
      frame.height = canvas.height;
      still.width = canvas.width;
      still.height = canvas.height;
      layerRows = null;
    },
    notify(events) {
      for (const event of events) {
        if (event.type === 'rowAdded') {
          parity = parity === 0 ? 1 : 0;
          // Every cell moves down one row; the slide in draw() carries them.
          for (const a of running) a.y += config.ROW_HEIGHT;
          rowStart = null;
        } else if (event.type === 'popped' || event.type === 'fell') {
          const kind = event.type === 'popped' ? 'pop' : 'fall';
          for (const cell of event.cells) {
            const p = cellCenter({ parity } as GameState, cell.row, cell.col);
            running.push({
              kind,
              x: p.x,
              y: p.y,
              color: cell.bubble.color,
              start: null,
            });
          }
        }
      }
    },
    draw(state, now) {
      parity = state.parity;
      for (const a of running) a.start ??= now;
      if (rowStart === null) rowStart = now;
      let slide = 0;
      let fade = 1;
      if (rowStart !== undefined) {
        const age = now - rowStart;
        if (rowDone(age, reduced)) rowStart = undefined;
        else ({ slide, fade } = rowLook(age, reduced));
      }
      if (
        layerCtx &&
        (layerRows !== state.rows || layerParity !== state.parity)
      ) {
        layerCtx.setTransform(scale, 0, 0, scale, 0, 0);
        paintField(layerCtx, state);
        if (frameCtx) {
          frameCtx.setTransform(scale, 0, 0, scale, 0, 0);
          paintFrame(frameCtx);
        }
        if (stillCtx) {
          stillCtx.fillStyle = palette.background;
          stillCtx.fillRect(0, 0, still.width, still.height);
          stillCtx.drawImage(layer, 0, 0);
          stillCtx.drawImage(frame, 0, 0);
        }
        layerRows = state.rows;
        layerParity = state.parity;
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (slide === 0 && fade === 1 && stillCtx) {
        ctx.drawImage(still, 0, 0);
      } else {
        ctx.fillStyle = palette.background;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        // The bubbles sit one row up and slide down into place.
        ctx.drawImage(layer, 0, -slide * scale);
        ctx.drawImage(frame, 0, 0);
      }
      if (fade < 1) {
        // Reduced motion: the new top row fades in.
        ctx.globalAlpha = 1 - fade;
        ctx.fillStyle = palette.background;
        ctx.fillRect(0, 0, canvas.width, config.ROW_HEIGHT * scale);
        ctx.globalAlpha = 1;
      }
      ctx.setTransform(scale, 0, 0, scale, 0, -slide * scale);

      running = running.filter((a) => {
        const age = now - (a.start ?? now);
        const look = animationLook(a.kind, age, a.y, reduced);
        if (!look) return false;
        sprites.draw(ctx, a.color, a.x, a.y + look.dy, look.scale, look.alpha);
        return true;
      });
      ctx.setTransform(scale, 0, 0, scale, 0, 0);

      if (state.shot) disc(state.shot.x, state.shot.y, state.shot.bubble);

      drawCat(ctx, state, (x, y, color) => sprites.draw(ctx, color, x, y));
    },
  };
}
