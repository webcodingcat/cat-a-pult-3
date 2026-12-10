import type { Color } from './types';

/** mulberry32 on a uint32 state; value is in [0, 1). */
export function nextRandom(rng: number): { value: number; rng: number } {
  const state = (rng + 0x6d2b79f5) >>> 0;
  let t = state;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return { value: ((t ^ (t >>> 14)) >>> 0) / 4294967296, rng: state };
}

export function randomColor(rng: number): { color: Color; rng: number } {
  const r = nextRandom(rng);
  return { color: Math.floor(r.value * 5) as Color, rng: r.rng };
}
