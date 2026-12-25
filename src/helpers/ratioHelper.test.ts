import { expect, test } from 'vitest';
import { formatRatio } from '~helpers/ratioHelper';

test.each([
  [0, '0.00'],
  [1.234, '1.23'],
  [12, '12.00'],
  // Not available
  [-1, '-'],
  // Infinite
  [-2, '∞'],
])('formats %d as %s', (ratio, text) => {
  expect(formatRatio(ratio)).toBe(text);
});
