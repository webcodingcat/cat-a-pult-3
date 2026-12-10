import { config } from '../core';

export const POP_SECONDS = 0.2;
export const ROW_SECONDS = 0.15;
const FADE_SECONDS = 0.2;
// Field units per second squared; a fall across the whole field takes under a second.
const GRAVITY = 60;

export type AnimationKind = 'pop' | 'fall';

export interface Look {
  scale: number;
  alpha: number;
  /** Offset down from the start position, in field units. */
  dy: number;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Look of a pop or fall animation `age` seconds after its start at height `y`; null when finished. */
export function animationLook(
  kind: AnimationKind,
  age: number,
  y: number,
  reducedMotion: boolean,
): Look | null {
  if (reducedMotion) {
    return age >= FADE_SECONDS
      ? null
      : { scale: 1, alpha: 1 - age / FADE_SECONDS, dy: 0 };
  }
  if (kind === 'pop') {
    if (age >= POP_SECONDS) return null;
    const p = age / POP_SECONDS;
    return { scale: 1 + 0.5 * p, alpha: 1 - p, dy: 0 };
  }
  const dy = 0.5 * GRAVITY * age * age;
  const now = y + dy;
  if (now > config.FIELD_HEIGHT + 0.5) return null;
  // Fades while passing the cat's area below the death line.
  const alpha =
    1 -
    clamp01(
      (now - config.DEATH_ROW) / (config.FIELD_HEIGHT - config.DEATH_ROW),
    );
  return { scale: 1, alpha, dy };
}

/** Row slide: how far the field is still above its place (field units, 0 when done) and the fade-in of the new row. */
export function rowLook(
  age: number,
  reducedMotion: boolean,
): { slide: number; fade: number } {
  const p = clamp01(age / (reducedMotion ? FADE_SECONDS : ROW_SECONDS));
  return reducedMotion
    ? { slide: 0, fade: p }
    : { slide: (1 - p) * config.ROW_HEIGHT, fade: 1 };
}

export function rowDone(age: number, reducedMotion: boolean): boolean {
  return age >= (reducedMotion ? FADE_SECONDS : ROW_SECONDS);
}
