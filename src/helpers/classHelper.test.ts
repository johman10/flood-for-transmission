import { expect, test } from 'vitest';
import { generateTorrentStatusClass } from '~helpers/classHelper';
import { createTorrent } from '~test/torrents';
import type { Torrent } from '~types/transmission';

const getClasses = (data: Partial<Torrent>, selected?: boolean): string[] =>
  generateTorrentStatusClass(createTorrent(data), selected)
    .split(' ')
    .filter(Boolean);

test.each([
  [0, 'stopped'],
  [1, 'checking'],
  [2, 'checking'],
  [3, 'checking'],
  [4, 'active'],
  [5, 'checking'],
  [6, 'active'],
] as const)('status %d is %s', (status, name) => {
  expect(getClasses({ status, percent_done: 0.5 })).toEqual([name]);
});

test('an error replaces the status, a tracker warning does not', () => {
  expect(getClasses({ error: 1, percent_done: 0.5 })).toEqual(['active']);
  expect(getClasses({ error: 2, percent_done: 0.5 })).toEqual(['error']);
  expect(getClasses({ error: 3, percent_done: 0.5 })).toEqual(['error']);
});

test('shows that a torrent is complete or getting its metadata', () => {
  expect(getClasses({ percent_done: 1 })).toEqual(['completed', 'active']);
  expect(
    getClasses({ percent_done: 0, metadata_percent_complete: 0.5 })
  ).toEqual(['metadata', 'active']);
});

test('shows that a torrent is selected', () => {
  expect(getClasses({ percent_done: 0.5 }, true)).toEqual([
    'active',
    'selected',
  ]);
});
