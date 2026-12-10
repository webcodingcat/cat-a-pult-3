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

/** Mouse aiming and firing, Enter to restart; returns the detach function. */
export function attachInput(
  canvas: HTMLCanvasElement,
  toField: ToField,
  emit: (command: Command) => void,
): () => void {
  const aimAt = (e: PointerEvent | MouseEvent) => {
    const p = toField(e.clientX, e.clientY);
    emit({ type: 'aim', angle: aimAngle(p.x, p.y) });
  };
  const onMove = (e: PointerEvent) => aimAt(e);
  const onDown = (e: PointerEvent) => {
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // touch pointers may not support capture; input does not depend on it
    }
  };
  // A touch fires on release; the click that follows it is ignored.
  let touched = false;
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
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'Enter' || e.repeat) return;
    e.preventDefault();
    emit({ type: 'restart' });
  };
  globalThis.document?.addEventListener('keydown', onKey);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('click', onClick);
  return () => {
    globalThis.document?.removeEventListener('keydown', onKey);
    canvas.removeEventListener('pointermove', onMove);
    canvas.removeEventListener('pointerdown', onDown);
    canvas.removeEventListener('pointerup', onUp);
    canvas.removeEventListener('click', onClick);
  };
}
