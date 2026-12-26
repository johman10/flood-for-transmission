import { beforeEach, describe, expect, test, vi } from 'vitest';
import {
  formatDate,
  formatDuration,
  formatTime,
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
    [HOUR + 2 * MINUTE + 3 * SECOND, '1 hour ago'],
    // Not "yesterday"
    [DAY, '1 day ago'],
    [2 * DAY + 5 * MINUTE, '2 days ago'],
  ])('%d ms ago', (duration, text) => {
    expect(relativeTime(NOW - duration)).toBe(text);
  });

  test('is now for a time that is still to come', () => {
    expect(relativeTime(NOW + DAY)).toBe('now');
  });
});

describe('timeUntil', () => {
  test('expects seconds', () => {
    expect(timeUntil((NOW + HOUR + MINUTE) / SECOND)).toBe('in 1 hour');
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
    [1000 * 24 * 60 * 60, '1000 days'],
    // The second largest unit is left out when it's zero
    [2 * 24 * 60 * 60 + 5 * 60, '2 days'],
    [0, '-'],
    // Transmission uses negative numbers when the ETA is unknown
    [-1, '-'],
    [-2, '-'],
  ])('%d seconds', (seconds, text) => {
    expect(formatDuration(seconds)).toBe(text);
  });
});

test.each([
  ['YYYY-MM-DD', '2026-03-04'],
  ['YYYY/MM/DD', '2026/03/04'],
  ['DD-MM-YYYY', '04-03-2026'],
  ['DD/MM/YYYY', '04/03/2026'],
  ['DD.MM.YYYY', '04.03.2026'],
  ['MM/DD/YYYY', '03/04/2026'],
] as const)('formats a date as %s', (format, text) => {
  expect(formatDate(new Date(2026, 2, 4), format)).toBe(text);
});

test.each([
  [0, 5, '00:05', '12:05 a.m.'],
  [9, 30, '09:30', '09:30 a.m.'],
  [12, 0, '12:00', '12:00 p.m.'],
  [23, 59, '23:59', '11:59 p.m.'],
])('formats the time at %d:%d', (hours, minutes, notation24h, notation12h) => {
  const date = new Date(2026, 2, 4, hours, minutes);

  expect(formatTime(date, '24h')).toBe(notation24h);
  expect(formatTime(date, '12h')).toBe(notation12h);
});

test.each([
  ['en-GB', '04/03/2026', '00:05'],
  ['en-US', '03/04/2026', '12:05 AM'],
  ['ja-JP', '2026/03/04', '00:05'],
  ['ko-KR', '2026. 03. 04.', '오전 12:05'],
])('follows a browser in %s when it is automatic', async (code, day, time) => {
  vi.spyOn(navigator, 'language', 'get').mockReturnValue(code);
  const helper = await import('~helpers/timeHelper');
  const date = new Date(2026, 2, 4, 0, 5);

  expect(helper.formatDate(date, 'auto')).toBe(day);
  // Some versions of Node use another space before AM
  expect(helper.formatTime(date, 'auto').replace(/\s/, ' ')).toBe(time);
});

test.each([
  [0, '00:00'],
  [65, '01:05'],
  [23 * 60 + 59, '23:59'],
])('converts %d minutes to %s and back', (minutes, time) => {
  expect(minutesToTime(minutes)).toBe(time);
  expect(timeToMinutes(time)).toBe(minutes);
});
