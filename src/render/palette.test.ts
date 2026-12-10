import { describe, expect, test } from 'vitest';
import { colorDistance, contrastRatio, palette } from './index';

const BLACK = '#000000';
const WHITE = '#FFFFFF';
const GREEN = '#4DFF3A';
const AMBER = '#FFA800';
const VIOLET = '#7A3CFF';

describe('palette', () => {
  test('LOOK_01', () => {
    // The palette in use keeps the minimum distance and contrast.
    const bubbles = palette.bubbles;
    expect(bubbles).toHaveLength(5);
    for (const [i, a] of bubbles.entries()) {
      for (const b of bubbles.slice(i + 1)) {
        expect(colorDistance(a, b), `${a} vs ${b}`).toBeGreaterThanOrEqual(25);
      }
      expect(
        contrastRatio(a, palette.background),
        `${a} vs background`,
      ).toBeGreaterThanOrEqual(3);
    }

    // Reference cases of the two formulas.
    expect(Math.abs(colorDistance(BLACK, WHITE) - 100)).toBeLessThanOrEqual(
      0.1,
    );
    expect(contrastRatio(BLACK, WHITE)).toBeCloseTo(21, 6);
    expect(colorDistance(VIOLET, VIOLET)).toBeCloseTo(0, 6);
    expect(contrastRatio(VIOLET, VIOLET)).toBeCloseTo(1, 6);
    expect(Math.abs(colorDistance(GREEN, AMBER) - 27.5)).toBeLessThanOrEqual(
      0.1,
    );
    expect(
      Math.abs(contrastRatio(VIOLET, palette.background) - 3.6),
    ).toBeLessThanOrEqual(0.05);

    // Both functions are symmetric.
    expect(colorDistance(AMBER, GREEN)).toBeCloseTo(
      colorDistance(GREEN, AMBER),
      9,
    );
    expect(contrastRatio(WHITE, BLACK)).toBeCloseTo(
      contrastRatio(BLACK, WHITE),
      9,
    );
    expect(contrastRatio(palette.background, VIOLET)).toBeCloseTo(
      contrastRatio(VIOLET, palette.background),
      9,
    );
  });
});
