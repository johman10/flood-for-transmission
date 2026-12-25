import { expect, test } from 'vitest';
import { countTorrents, getNameError } from '~helpers/torrentHelper';

test.each([
  [0, '0 torrents'],
  [1, '1 torrent'],
  [2, '2 torrents'],
])('counts %d', (count, text) => {
  expect(countTorrents(count)).toBe(text);
});

test.each(['', '.', '..', '/', 'folder/file'])('refuses "%s"', (name) => {
  expect(getNameError(name)).toBeTypeOf('string');
});

test.each(['file', '...', '.hidden', 'C:\\file'])('accepts "%s"', (name) => {
  expect(getNameError(name)).toBeUndefined();
});
