import { describe, expect, test } from 'vitest';
import type { Bubble, Color, GameState } from './index';
import { field, flyToEnd, makeState, shotInto } from './testing';

const SEEDS = Array.from({ length: 30 }, (_, i) => i + 1);

function bubble(color: Color): Bubble {
  return { color, kind: 'plain' };
}

function colorsOnField(state: GameState): Set<Color> {
  return new Set(
    state.rows.flatMap((cells) => cells.flatMap((c) => (c ? [c.color] : []))),
  );
}

// Shoots a bubble of the given colour into (0, 6) on the given top row, with
// the hand and the generator set; returns the state after the landing.
function landWith(
  top: Record<number, Color>,
  shot: Color,
  hand: Color,
  rng: number,
): GameState {
  const start = makeState({
    rows: field({ 0: top }),
    parity: 0,
    current: bubble(hand),
    next: bubble(hand),
    rng,
  });
  return flyToEnd(shotInto(start, 0, 6, bubble(shot))).state;
}

describe('core', () => {
  test('GRID_10 only colours on the field are dealt', () => {
    for (const rng of SEEDS) {
      // Without a pop: the field holds pink (0) and amber (4) only.
      const kept = landWith({ 0: 0, 1: 4, 2: 0, 3: 4 }, 0, 0, rng);
      expect(colorsOnField(kept)).toEqual(new Set([0, 4]));
      expect([0, 4]).toContain(kept.current.color);
      expect([0, 4]).toContain(kept.next.color);

      // The pop removes the last colour-2 bubbles; the hand held colour 2.
      const vanished = landWith(
        { 0: 1, 1: 3, 2: 1, 3: 3, 4: 2, 5: 2, 7: 1, 8: 3 },
        2,
        2,
        rng,
      );
      expect(colorsOnField(vanished)).toEqual(new Set([1, 3]));
      expect([1, 3]).toContain(vanished.current.color);
      expect([1, 3]).toContain(vanished.next.color);
      expect(vanished.phase).toBe('ready');
    }

    // The pop clears the field: any of the five colours, and play goes on.
    const dealt = new Set<Color>();
    for (const rng of SEEDS) {
      const empty = landWith({ 4: 2, 5: 2 }, 2, 2, rng);
      expect(colorsOnField(empty).size).toBe(0);
      expect(empty.phase).toBe('ready');
      dealt.add(empty.current.color);
      dealt.add(empty.next.color);
    }
    expect(dealt).toEqual(new Set([0, 1, 2, 3, 4]));
  });
});
