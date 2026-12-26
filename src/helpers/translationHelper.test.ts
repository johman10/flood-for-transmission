import { describe, expect, test, vi } from 'vitest';
import { fillTemplate, joinParts, t } from '~helpers/translationHelper';

describe('t', () => {
  test('returns a text without placeholders as it is', () => {
    expect(t('common.cancel')).toBe('Cancel');
    expect(t('common.cancel', { unused: 1 })).toBe('Cancel');
  });

  test.each([
    [0, 'Successfully added 0 torrents'],
    [1, 'Successfully added 1 torrent'],
    [2, 'Successfully added 2 torrents'],
  ])('selects the plural for %d', (count, text) => {
    expect(t('addTorrents.succeeded', { count })).toBe(text);
  });

  test('only formats the count, not other numbers', () => {
    expect(t('trackers.downloads', { count: 1234 })).toBe('1,234 downloads');
    expect(t('torrentDetails.peers.port', { port: 51413 })).toBe('Port 51413');
  });

  test('uses values as they are', () => {
    // These have a special meaning in String.replace
    const name = "$& $' {{name}}";
    expect(t('fields.removeFile', { name })).toBe(`Remove ${name}`);
  });

  test('throws without a value, so that tests fail', () => {
    expect(() => t('fields.removeFile')).toThrow('{{name}}');
    expect(() => t('addTorrents.succeeded', {})).toThrow('{{count}}');
  });

  test('shows the placeholder without a value to users', () => {
    vi.stubEnv('DEV', false);
    expect(t('fields.removeFile')).toBe('Remove {{name}}');
    expect(t('addTorrents.succeeded', {})).toBe(
      'Successfully added {{count}} torrents'
    );
  });
});

test('fills every placeholder', () => {
  expect(fillTemplate('{{a}} {{b}} {{a}}', { a: 0, b: '' })).toBe('0  0');
});

test('joins parts without a word in between', () => {
  expect(joinParts(['1 added'])).toBe('1 added');
  expect(joinParts(['1 added', '2 failed'])).toBe('1 added, 2 failed');
});
