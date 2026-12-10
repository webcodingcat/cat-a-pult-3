import type { Bubble, GameEvent, GameState } from '../core';
import { cellCenter, config } from '../core';
import { palette } from './palette';
import { createSprites } from './sprites';

export interface Renderer {
  resize(cssWidth: number, cssHeight: number, dpr: number): void;
  notify(events: GameEvent[]): void;
  draw(state: GameState, now: number): void;
}

export function createRenderer(canvas: HTMLCanvasElement): Renderer {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas is not available');
  // Field units to device pixels.
  let scale = 1;

  const sprites = createSprites();
  const disc = (x: number, y: number, bubble: Bubble) =>
    sprites.draw(ctx, bubble.color, x, y);
  // Background, bubbles, border and death line change rarely; they are
  // painted into a layer again only when the rows or the canvas size change.
  const layer = new OffscreenCanvas(1, 1);
  const layerCtx = layer.getContext('2d');
  let layerRows: GameState['rows'] | null = null;
  let layerParity = -1;

  const paintField = (
    g: OffscreenCanvasRenderingContext2D,
    state: GameState,
  ) => {
    g.fillStyle = palette.background;
    g.fillRect(0, 0, config.FIELD_WIDTH, config.FIELD_HEIGHT);
    state.rows.forEach((row, r) => {
      row.forEach((cell, c) => {
        if (!cell) return;
        const p = cellCenter(state, r, c);
        sprites.draw(g, cell.color, p.x, p.y);
      });
    });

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

  return {
    resize(cssWidth, _cssHeight, dpr) {
      canvas.width = Math.round(cssWidth * dpr);
      canvas.height = Math.round(
        (cssWidth * dpr * config.FIELD_HEIGHT) / config.FIELD_WIDTH,
      );
      scale = canvas.width / config.FIELD_WIDTH;
      sprites.rebuild(scale);
      layer.width = canvas.width;
      layer.height = canvas.height;
      layerRows = null;
    },
    notify() {},
    draw(state) {
      if (
        layerCtx &&
        (layerRows !== state.rows || layerParity !== state.parity)
      ) {
        layerCtx.setTransform(scale, 0, 0, scale, 0, 0);
        paintField(layerCtx, state);
        layerRows = state.rows;
        layerParity = state.parity;
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(layer, 0, 0);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);

      if (state.shot) disc(state.shot.x, state.shot.y, state.shot.bubble);

      // Cannon: a barrel along the aim and the current bubble at its base.
      const { CANNON_X: cx, CANNON_Y: cy } = config;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-state.aim);
      ctx.fillStyle = '#A0A0C8';
      ctx.fillRect(0, -0.15, 1.1, 0.3);
      ctx.restore();
      if (state.phase === 'ready') disc(cx, cy, state.current);
    },
  };
}
