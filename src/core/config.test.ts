import { expect, test } from 'vitest';
import { COLS } from './config';

test('the field has ten columns', () => {
  expect(COLS).toBe(10);
});
