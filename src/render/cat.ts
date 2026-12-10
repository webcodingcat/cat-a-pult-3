import type { GameState } from '../core';
import { config } from '../core';
import { palette } from './palette';

const OUTLINE = '#F2F2FF';
const GLOW = '#00D9FF';
// The head follows the aim by this share of its deviation from straight up, at most 30 degrees.
const HEAD_SHARE = 0.35;
const HEAD_MAX = (30 * Math.PI) / 180;
// Distance from the arm's pivot (the paws) to the cup.
const ARM = 0.8;
const AIM_LINE = 3;

type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

/** Fills a path in the background colour and outlines it, with a cyan glow of stacked strokes (no blur). */
function shape(g: Ctx, path: () => void, fill = true) {
  g.beginPath();
  path();
  if (fill) {
    g.fillStyle = palette.background;
    g.fill();
  }
  g.strokeStyle = GLOW;
  g.globalAlpha = 0.15;
  g.lineWidth = 0.2;
  g.stroke();
  g.globalAlpha = 0.3;
  g.lineWidth = 0.1;
  g.stroke();
  g.globalAlpha = 1;
  g.strokeStyle = OUTLINE;
  g.lineWidth = 0.05;
  g.stroke();
}

function drawHead(g: Ctx, x: number, y: number, turn: number) {
  g.save();
  g.translate(x, y);
  g.rotate(turn);
  g.lineJoin = 'round';
  // Ears, then the head over their roots.
  shape(g, () => {
    g.moveTo(-0.5, -0.1);
    g.lineTo(-0.45, -0.72);
    g.lineTo(-0.1, -0.4);
    g.moveTo(0.5, -0.1);
    g.lineTo(0.45, -0.72);
    g.lineTo(0.1, -0.4);
  });
  shape(g, () => g.ellipse(0, 0, 0.5, 0.42, 0, 0, Math.PI * 2));
  // Eyes.
  g.fillStyle = GLOW;
  for (const ex of [-0.19, 0.19]) {
    g.beginPath();
    g.ellipse(ex, -0.05, 0.06, 0.09, 0, 0, Math.PI * 2);
    g.fill();
  }
  // Whiskers.
  g.strokeStyle = OUTLINE;
  g.lineWidth = 0.03;
  g.beginPath();
  for (const s of [-1, 1]) {
    for (const dy of [0.1, 0.2]) {
      g.moveTo(s * 0.2, 0.12);
      g.lineTo(s * 0.75, dy + 0.05);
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
  const turn = Math.max(
    -HEAD_MAX,
    Math.min(HEAD_MAX, (state.aim - Math.PI / 2) * -HEAD_SHARE),
  );

  g.save();
  // Body, head, then the arm held by two paws.
  shape(g, () => g.ellipse(cx, cy + 0.9, 0.65, 0.55, 0, 0, Math.PI * 2));
  drawHead(g, cx, cy + 0.5, turn);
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
  for (const o of [-0.12, 0.12]) {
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
