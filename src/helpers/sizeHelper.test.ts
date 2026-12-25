import { describe, expect, test } from 'vitest';
import { getSize, getSpeed, getSpeedPerSize } from '~helpers/sizeHelper';
import type { SessionUnits } from '~types/transmission';

const units: SessionUnits = {
  memory_bytes: 1024,
  memory_units: [],
  size_bytes: 1000,
  size_units: [],
  speed_bytes: 1024,
  speed_units: [],
};

describe('getSize', () => {
  test.each([
    [0, 0, 'B'],
    [1023, 1023, 'B'],
    [1024, 1, 'kB'],
    [1024 ** 2, 1, 'MB'],
    [1024 ** 3, 1, 'GB'],
  ])('uses 1024 without units from the session: %d', (bytes, value, size) => {
    expect(getSize(bytes, undefined)).toEqual({ value, size });
  });

  test.each([
    [999, 999, 'B'],
    [1000, 1, 'kB'],
    [1_000_000, 1, 'MB'],
  ])('uses the size unit from the session: %d', (bytes, value, size) => {
    expect(getSize(bytes, units)).toEqual({ value, size });
  });

  test('rounds to one decimal, and to none from 100', () => {
    expect(getSize(1550, units).value).toBe(1.6);
    expect(getSize(100_400, units).value).toBe(100);
    expect(getSize(100_500, units).value).toBe(101);
  });

  test('stops at the largest unit', () => {
    expect(getSize(1024 ** 7, undefined)).toEqual({ value: 1024, size: 'EB' });
  });
});

describe('getSpeed', () => {
  test('uses the speed unit from the session', () => {
    expect(getSpeed(1000, units)).toEqual({ value: 1000, size: 'B/s' });
    expect(getSpeed(1024, units)).toEqual({ value: 1, size: 'kB/s' });
  });

  test('can start from another unit', () => {
    expect(getSpeed(500, undefined, 'kB')).toEqual({
      value: 500,
      size: 'kB/s',
    });
    expect(getSpeed(2048, undefined, 'kB')).toEqual({ value: 2, size: 'MB/s' });
  });
});

test('getSpeedPerSize is 1024 until the session is loaded', () => {
  expect(getSpeedPerSize(undefined)).toBe(1024);
  expect(getSpeedPerSize({ ...units, speed_bytes: 1000 })).toBe(1000);
});
