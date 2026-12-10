import { config, type Intent } from '../core';

export type Command =
  | Intent
  | { type: 'turn'; dir: -1 | 0 | 1 }
  | { type: 'pause' }
  | { type: 'restart' }
  | { type: 'help' };

type ToField = (clientX: number, clientY: number) => { x: number; y: number };

/** Angle from the cannon to a field point, clamped to the aim limits. */
function aimAngle(x: number, y: number): number {
  const angle = Math.atan2(config.CANNON_Y - y, x - config.CANNON_X);
  // Below the cannon the aim holds at the nearer limit.
  if (angle < 0) return x < config.CANNON_X ? config.AIM_MAX : config.AIM_MIN;
  return Math.min(config.AIM_MAX, Math.max(config.AIM_MIN, angle));
}

/** The controls, as lines for the help view. */
export const controls: readonly { keys: string; action: string }[] = [
  { keys: 'Mouse', action: 'Move to aim, click to shoot' },
  { keys: 'Left / Right arrow', action: 'Turn the cannon' },
  { keys: 'Space', action: 'Shoot' },
  { keys: 'P or Escape', action: 'Pause or resume' },
  { keys: 'H', action: 'Help' },
  { keys: 'Enter', action: 'Play again after game over' },
  { keys: 'Touch', action: 'Drag to aim, lift your finger to shoot' },
];

/** Mouse, touch and keyboard input; returns the detach function. */
export function attachInput(
  canvas: HTMLCanvasElement,
  toField: ToField,
  emit: (command: Command) => void,
): () => void {
  const aimAt = (e: PointerEvent | MouseEvent) => {
    const p = toField(e.clientX, e.clientY);
    emit({ type: 'aim', angle: aimAngle(p.x, p.y) });
  };
  // A touch fires on release; the click that follows it is ignored.
  let touched = false;
  const onMove = (e: PointerEvent) => aimAt(e);
  const onDown = (e: PointerEvent) => {
    if (e.pointerType === 'touch') {
      aimAt(e);
    } else {
      touched = false;
    }
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // touch pointers may not support capture; input does not depend on it
    }
  };
  const onUp = (e: PointerEvent) => {
    if (e.pointerType !== 'touch') return;
    touched = true;
    aimAt(e);
    emit({ type: 'fire' });
  };
  const onClick = (e: MouseEvent) => {
    if (touched) {
      touched = false;
      return;
    }
    aimAt(e);
    emit({ type: 'fire' });
  };
  const onContextMenu = (e: Event) => e.preventDefault();

  // Held arrow keys, the last pressed last.
  const held: ('ArrowLeft' | 'ArrowRight')[] = [];
  const emitTurn = () => {
    const last = held.at(-1);
    emit({
      type: 'turn',
      dir: last === 'ArrowLeft' ? 1 : last === 'ArrowRight' ? -1 : 0,
    });
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.repeat) return;
    const key = e.key;
    if (key === 'ArrowLeft' || key === 'ArrowRight') {
      e.preventDefault();
      if (!held.includes(key)) held.push(key);
      emitTurn();
      return;
    }
    if (key === ' ' || key === 'Enter') {
      // Aimed at a button, the key belongs to the button.
      if ((e.target as Element | null)?.closest?.('button')) return;
      e.preventDefault();
      emit({ type: key === ' ' ? 'fire' : 'restart' });
      return;
    }
    const lower = key.toLowerCase();
    if (lower === 'p' || key === 'Escape') {
      e.preventDefault();
      emit({ type: 'pause' });
    } else if (lower === 'h') {
      e.preventDefault();
      emit({ type: 'help' });
    }
  };
  const onKeyUp = (e: KeyboardEvent) => {
    const i = held.indexOf(e.key as 'ArrowLeft');
    if (i < 0) return;
    held.splice(i, 1);
    emitTurn();
  };
  // A key released while the window is away never sends keyup.
  const onBlur = () => {
    if (held.length === 0) return;
    held.length = 0;
    emitTurn();
  };
  globalThis.document?.addEventListener('keydown', onKey);
  globalThis.addEventListener?.('blur', onBlur);
  globalThis.document?.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('click', onClick);
  canvas.addEventListener('contextmenu', onContextMenu);
  return () => {
    globalThis.document?.removeEventListener('keydown', onKey);
    globalThis.removeEventListener?.('blur', onBlur);
    globalThis.document?.removeEventListener('keyup', onKeyUp);
    canvas.removeEventListener('pointermove', onMove);
    canvas.removeEventListener('pointerdown', onDown);
    canvas.removeEventListener('pointerup', onUp);
    canvas.removeEventListener('click', onClick);
    canvas.removeEventListener('contextmenu', onContextMenu);
  };
}
