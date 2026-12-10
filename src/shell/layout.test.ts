import { describe, expect, test } from 'vitest';
import { fitColumn } from './layout';

// Rounding to whole pixels is allowed.
const PX = 1;

describe('layout', () => {
  describe('UI_03', () => {
    test.each([
      {
        name: 'tall phone',
        availWidth: 390,
        availHeight: 844,
        width: 390,
        height: 693.33,
      },
      {
        name: 'short phone',
        availWidth: 360,
        availHeight: 560,
        width: 315,
        height: 560,
      },
      {
        name: 'wide desktop',
        availWidth: 1280,
        availHeight: 720,
        width: 405,
        height: 720,
      },
      {
        name: 'large desktop',
        availWidth: 2560,
        availHeight: 1440,
        width: 480,
        height: 853.33,
      },
    ])('$name', ({ availWidth, availHeight, width, height }) => {
      const column = fitColumn(availWidth, availHeight);

      expect(Math.abs(column.width - width)).toBeLessThanOrEqual(PX);
      expect(Math.abs(column.height - height)).toBeLessThanOrEqual(PX);
      expect(column.width / column.height).toBeCloseTo(9 / 16, 2);
      expect(column.width).toBeLessThanOrEqual(availWidth);
      expect(column.height).toBeLessThanOrEqual(availHeight);
      expect(column.width).toBeLessThanOrEqual(480);
    });
  });
});
