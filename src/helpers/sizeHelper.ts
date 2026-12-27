import { formatSizeValue } from '~helpers/numberHelper.svelte';
import type { SessionUnits } from '~types/transmission';

const SIZES = ['B', 'kB', 'MB', 'GB', 'TB', 'PB', 'EB'] as const;
const DEFAULT_PER_SIZE = 1024;

export type SizeUnit = (typeof SIZES)[number];
export type SpeedUnit = `${SizeUnit}/s`;

// The value is formatted for the language of the interface
export type Size = { value: string; size: SizeUnit };
export type Speed = { value: string; size: SpeedUnit };

const roundSize = (value: number): number =>
  value < 100
    ? Math.round((value + Number.EPSILON) * 10) / 10
    : Math.round(value);

const convert = (value: number, perSize: number, startUnit: SizeUnit): Size => {
  let sizeIndex = SIZES.indexOf(startUnit);
  let sizeValue = value;

  while (roundSize(sizeValue) >= perSize && sizeIndex < SIZES.length - 1) {
    sizeIndex += 1;
    sizeValue /= perSize;
  }

  return {
    value: formatSizeValue(roundSize(sizeValue)),
    size: SIZES[sizeIndex],
  };
};

// The units are undefined until the session is loaded
export const getSize = (
  value: number,
  units: SessionUnits | undefined
): Size => {
  return convert(value, units?.size_bytes ?? DEFAULT_PER_SIZE, 'B');
};

export const formatSize = (
  bytes: number,
  units: SessionUnits | undefined
): string => {
  const { value, size } = getSize(bytes, units);
  return `${value}${size}`;
};

export const getSpeedPerSize = (units: SessionUnits | undefined): number =>
  units?.speed_bytes ?? DEFAULT_PER_SIZE;

export const getSpeed = (
  value: number,
  units: SessionUnits | undefined,
  startUnit: SizeUnit = 'B'
): Speed => {
  const speed = convert(value, getSpeedPerSize(units), startUnit);
  return { value: speed.value, size: `${speed.size}/s` };
};
