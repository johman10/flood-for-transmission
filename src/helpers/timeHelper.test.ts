import { beforeEach, describe, expect, test, vi } from 'vitest';
import {
  formatDate,
  formatDuration,
  minutesToTime,
  relativeTime,
  timeToMinutes,
  timeUntil,
} from '~helpers/timeHelper';

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const NOW = Date.UTC(2026, 0, 15, 12);

beforeEach(() => {
  vi.setSystemTime(NOW);
});

describe('relativeTime', () => {
  test.each([
    [0, 'now'],
    [SECOND - 1, 'now'],
    [SECOND, '1 second ago'],
    [59 * SECOND, '59 seconds ago'],
    [MINUTE, '1 minute ago'],
    [HOUR + 2 * MINUTE + 3 * SECOND, '1 hour and 2 minutes ago'],
    // The second largest unit is left out when it's zero
    [2 * DAY + 5 * MINUTE, '2 days ago'],
  ])('%d ms ago', (duration, text) => {
    expect(relativeTime(NOW - duration)).toBe(text);
  });

  test('can use one unit', () => {
    expect(relativeTime(NOW - HOUR - 2 * MINUTE, 1)).toBe('1 hour ago');
  });

  test('is now for a time that is still to come', () => {
    expect(relativeTime(NOW + DAY)).toBe('now');
  });
});

describe('timeUntil', () => {
  test('expects seconds', () => {
    expect(timeUntil((NOW + HOUR + MINUTE) / SECOND)).toBe(
      'in 1 hour and 1 minute'
    );
    expect(timeUntil((NOW + HOUR + MINUTE) / SECOND, 1)).toBe('in 1 hour');
  });

  test('is now for a time that has passed', () => {
    expect(timeUntil((NOW - DAY) / SECOND)).toBe('now');
  });
});

describe('formatDuration', () => {
  test.each([
    [1, '1 second'],
    [90, '1 minute and 30 seconds'],
    [100 * 24 * 60 * 60, '100 days'],
    [0, '-'],
    // Transmission uses negative numbers when the ETA is unknown
    [-1, '-'],
    [-2, '-'],
  ])('%d seconds', (seconds, text) => {
    expect(formatDuration(seconds)).toBe(text);
  });
});

describe('formatDate', () => {
  test.each([
    [0, 5, '2026-03-04 00:05', '2026-03-04 12:05 a.m.'],
    [9, 30, '2026-03-04 09:30', '2026-03-04 09:30 a.m.'],
    [12, 0, '2026-03-04 12:00', '2026-03-04 12:00 p.m.'],
    [23, 59, '2026-03-04 23:59', '2026-03-04 11:59 p.m.'],
  ])('at %d:%d', (hours, minutes, notation24h, notation12h) => {
    // In the local time zone, like the text
    const date = new Date(2026, 2, 4, hours, minutes);
    const timestamp = date.getTime() / SECOND;

    expect(formatDate(timestamp, true)).toBe(notation24h);
    expect(formatDate(timestamp, false)).toBe(notation12h);
  });
});

test.each([
  [0, '00:00'],
  [65, '01:05'],
  [23 * 60 + 59, '23:59'],
])('converts %d minutes to %s and back', (minutes, time) => {
  expect(minutesToTime(minutes)).toBe(time);
  expect(timeToMinutes(time)).toBe(minutes);
});
