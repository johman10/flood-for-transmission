import { formatRatioValue } from '~helpers/numberHelper.svelte';

// Transmission sends these instead of a ratio, for example when there is
// nothing downloaded yet
const RATIO_NOT_AVAILABLE = -1;
export const RATIO_INFINITE = -2;

export function formatRatio(ratio: number): string {
  if (ratio === RATIO_INFINITE) return '∞';
  if (ratio === RATIO_NOT_AVAILABLE) return '-';
  return formatRatioValue(ratio);
}
