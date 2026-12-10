import type { GameState } from '../core';
import { config } from '../core';
import { palette } from './palette';

const OUTLINE = '#F2F2FF';
const GLOW = '#00D9FF';
// The head follows the aim by this share of its deviation from straight up;
// aim is limited to 10..170 degrees, so the turn stays under 30 degrees.
const HEAD_SHARE = 0.35;
// Distance from the arm's pivot (the paws) to the cup.
const ARM = 0.75;
// The field ends 1 below the cannon and the cup bubble reaches 0.5 below it,
// so the head is small and sits in the strip under the bubble.
const HEAD_SCALE = 0.5;
const HEAD_Y = 0.76;
const AIM_LINE = 3;

type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

/** Fills a path in the background colour and outlines it, with a cyan glow of stacked strokes (no blur). */
function shape(g: Ctx, path: () => void, fill = true, k = 1) {
  g.beginPath();
  path();
  if (fill) {
    g.fillStyle = palette.background;
    g.fill();
  }
  g.strokeStyle = GLOW;
  g.globalAlpha = 0.15;
  g.lineWidth = 0.2 * k;
  g.stroke();
  g.globalAlpha = 0.3;
  g.lineWidth = 0.1 * k;
  g.stroke();
  g.globalAlpha = 1;
  g.strokeStyle = OUTLINE;
  g.lineWidth = 0.05 * k;
  g.stroke();
}

function drawHead(g: Ctx, x: number, y: number, turn: number) {
  g.save();
  g.translate(x, y);
  g.scale(HEAD_SCALE, HEAD_SCALE);
  g.rotate(turn);
  g.lineJoin = 'round';
  // A wide, flat head with its ears at the outer corners, clear of the cup.
  const k = 1 / HEAD_SCALE;
  shape(
    g,
    () => {
      for (const s of [-1, 1]) {
        g.moveTo(s * 1.05, -0.1);
        g.lineTo(s * 0.95, -0.85);
        g.lineTo(s * 0.5, -0.35);
      }
    },
    true,
    k,
  );
  shape(g, () => g.ellipse(0, 0, 1.1, 0.46, 0, 0, Math.PI * 2), true, k);
  // Eyes.
  g.fillStyle = GLOW;
  for (const ex of [-0.45, 0.45]) {
    g.beginPath();
    g.ellipse(ex, -0.04, 0.1, 0.14, 0, 0, Math.PI * 2);
    g.fill();
  }
  // Whiskers.
  g.strokeStyle = OUTLINE;
  g.lineWidth = 0.03 / HEAD_SCALE;
  g.beginPath();
  for (const s of [-1, 1]) {
    for (const dy of [0.1, 0.2]) {
      g.moveTo(s * 0.9, 0.1);
      g.lineTo(s * 1.45, dy + 0.05);
    }
  }
  g.stroke();
  g.restore();
}

/** The cat catapult at the cannon spot; the current bubble sits in the cup while ready. */
export function drawCat(
  g: Ctx,
  state: GameState,
  drawBubble: (x: number, y: number, color: number) => void,
) {
  const { CANNON_X: cx, CANNON_Y: cy } = config;
  const dx = Math.cos(state.aim);
  const dy = -Math.sin(state.aim);
  const px = cx - dx * ARM;
  const py = cy - dy * ARM;
  const turn = (state.aim - Math.PI / 2) * -HEAD_SHARE;

  g.save();
  // Head, then the arm held by two paws.
  drawHead(g, cx, cy + HEAD_Y, turn);
  g.lineCap = 'round';
  shape(
    g,
    () => {
      g.moveTo(px, py);
      g.lineTo(cx, cy);
    },
    false,
  );
  // Cup: a half circle open towards the aim.
  const a = -state.aim;
  shape(
    g,
    () => g.arc(cx, cy, 0.5, a + Math.PI / 2, a + (3 * Math.PI) / 2),
    false,
  );
  for (const o of [-0.6, 0.6]) {
    shape(g, () =>
      g.ellipse(px - dy * o, py + dx * o, 0.12, 0.1, 0, 0, Math.PI * 2),
    );
  }
  g.restore();

  if (state.phase !== 'ready') return;
  drawBubble(cx, cy, state.current.color);

  // Aiming line: dots from the cup edge, three diameters long.
  g.save();
  g.strokeStyle = GLOW;
  g.lineCap = 'round';
  g.lineWidth = 0.1;
  g.setLineDash([0, 0.3]);
  g.beginPath();
  g.moveTo(cx + dx * 0.7, cy + dy * 0.7);
  g.lineTo(cx + dx * (0.7 + AIM_LINE), cy + dy * (0.7 + AIM_LINE));
  g.stroke();
  g.restore();
}
