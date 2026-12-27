import { describe, expect, test } from 'vitest';
import {
  formatSize,
  getSize,
  getSpeed,
  getSpeedPerSize,
} from '~helpers/sizeHelper';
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
    [0, '0', 'B'],
    [1023, '1023', 'B'],
    [1024, '1', 'kB'],
    [1024 ** 2, '1', 'MB'],
    [1024 ** 3, '1', 'GB'],
  ])('uses 1024 without units from the session: %d', (bytes, value, size) => {
    expect(getSize(bytes, undefined)).toEqual({ value, size });
  });

  test.each([
    [999, '999', 'B'],
    [1000, '1', 'kB'],
    [1_000_000, '1', 'MB'],
  ])('uses the size unit from the session: %d', (bytes, value, size) => {
    expect(getSize(bytes, units)).toEqual({ value, size });
  });

  test('rounds to one decimal, and to none from 100', () => {
    expect(getSize(1550, units).value).toBe('1.6');
    expect(getSize(100_400, units).value).toBe('100');
    expect(getSize(100_500, units).value).toBe('101');
  });

  test.each([
    [1023.4 * 1024 ** 2, '1023', 'MB'],
    [1000 * 1024 ** 2, '1000', 'MB'],
    [1023.5 * 1024 ** 2, '1', 'GB'],
    [1024 ** 2 - 1, '1', 'MB'],
  ])('goes to the next unit at a rounded 1024: %d', (bytes, value, size) => {
    expect(getSize(bytes, undefined)).toEqual({ value, size });
  });

  test.each([
    [999_499_999, '999', 'MB'],
    [999_500_000, '1', 'GB'],
    [999_999, '1', 'MB'],
  ])('goes to the next unit at a rounded 1000: %d', (bytes, value, size) => {
    expect(getSize(bytes, units)).toEqual({ value, size });
  });

  test('stops at the largest unit', () => {
    expect(getSize(1024 ** 7, undefined)).toEqual({
      value: '1024',
      size: 'EB',
    });
  });
});

test('formatSize shows the value with its unit', () => {
  expect(formatSize(0, undefined)).toBe('0B');
  expect(formatSize(1024, undefined)).toBe('1kB');
  expect(formatSize(1550, units)).toBe('1.6kB');
});

describe('getSpeed', () => {
  test('uses the speed unit from the session', () => {
    expect(getSpeed(1000, units)).toEqual({ value: '1000', size: 'B/s' });
    expect(getSpeed(1024, units)).toEqual({ value: '1', size: 'kB/s' });
  });

  test('can start from another unit', () => {
    expect(getSpeed(500, undefined, 'kB')).toEqual({
      value: '500',
      size: 'kB/s',
    });
    expect(getSpeed(2048, undefined, 'kB')).toEqual({
      value: '2',
      size: 'MB/s',
    });
  });

  test.each([
    [1024, 1023.4 * 1024, '1023', 'kB/s'],
    [1024, 1023.5 * 1024, '1', 'MB/s'],
    [1000, 999_499, '999', 'kB/s'],
    [1000, 999_500, '1', 'MB/s'],
  ])(
    'goes to the next unit at a rounded %d: %d',
    (perSize, bytes, value, size) => {
      expect(getSpeed(bytes, { ...units, speed_bytes: perSize })).toEqual({
        value,
        size,
      });
    }
  );

  test.each([
    [1024, 1023.4, '1023', 'kB/s'],
    [1024, 1023.5, '1', 'MB/s'],
    [1000, 999.4, '999', 'kB/s'],
    [1000, 999.5, '1', 'MB/s'],
  ])(
    'goes to the next unit at a rounded %d from kB: %d',
    (perSize, speed, value, size) => {
      expect(getSpeed(speed, { ...units, speed_bytes: perSize }, 'kB')).toEqual(
        { value, size }
      );
    }
  );
});

test('getSpeedPerSize is 1024 until the session is loaded', () => {
  expect(getSpeedPerSize(undefined)).toBe(1024);
  expect(getSpeedPerSize({ ...units, speed_bytes: 1000 })).toBe(1000);
});
