import { expect, test } from 'vitest';
import {
  formatCount,
  formatPercentage,
  formatRatioValue,
  formatSizeValue,
} from '~helpers/numberHelper.svelte';

test('only counts have a separator for thousands', () => {
  expect(formatCount(12345)).toBe('12,345');
  expect(formatSizeValue(1023)).toBe('1023');
  expect(formatRatioValue(1234)).toBe('1234.00');
});

test.each([
  [0, '0%'],
  [57, '57%'],
  [45.678, '45.68%'],
  [99.999, '100%'],
  [100, '100%'],
])('formats the percentage %d as %s', (value, text) => {
  expect(formatPercentage(value)).toBe(text);
});
