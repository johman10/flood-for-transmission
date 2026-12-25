import { expect, test } from 'vitest';
import { getTorrentUrl } from '~helpers/urlHelper';

const HASH = '0123456789abcdef0123456789ABCDEF01234567';

test.each([
  `magnet:?xt=urn:btih:${HASH}`,
  'http://example.com/file.torrent',
  'https://example.com/file.torrent',
  'ftp://example.com/file.torrent',
  'sftp://example.com/file.torrent',
  '/downloads/file.torrent',
  'C:\\downloads\\file.torrent',
])('accepts %s', (input) => {
  expect(getTorrentUrl(input)).toBe(input);
});

test('makes a magnet link of a hash', () => {
  expect(getTorrentUrl(HASH)).toBe(`magnet:?xt=urn:btih:${HASH}`);
});

test('ignores spaces around the value', () => {
  expect(getTorrentUrl('  /file.torrent\n')).toBe('/file.torrent');
  expect(getTorrentUrl(` ${HASH} `)).toBe(`magnet:?xt=urn:btih:${HASH}`);
});

test.each([
  '',
  '   ',
  'text',
  'example.com/file.torrent',
  'downloads/file.torrent',
  'javascript:alert(1)',
  'file:///file.torrent',
  // One character short, and one that isn't hexadecimal
  HASH.slice(1),
  `${HASH.slice(1)}g`,
])('refuses "%s"', (input) => {
  expect(getTorrentUrl(input)).toBeUndefined();
});
