import { language } from '~helpers/stores/language.svelte';

// Created once per language, because the torrent list has a lot of numbers
const count = $derived(new Intl.NumberFormat(language.current.code));
const size = $derived(
  new Intl.NumberFormat(language.current.code, { useGrouping: false })
);
const ratio = $derived(
  new Intl.NumberFormat(language.current.code, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    useGrouping: false,
  })
);
const percentage = $derived(
  new Intl.NumberFormat(language.current.code, {
    style: 'percent',
    maximumFractionDigits: 2,
  })
);

export const formatCount = (value: number): string => count.format(value);

// For the number in front of a unit, such as 1.5 in "1.5 MB"
export const formatSizeValue = (value: number): string => size.format(value);

export const formatRatioValue = (value: number): string => ratio.format(value);

// Expects a value from 0 to 100
export const formatPercentage = (value: number): string =>
  percentage.format(value / 100);
