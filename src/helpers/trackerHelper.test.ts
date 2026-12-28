import { beforeEach, describe, expect, test, vi } from 'vitest';
import {
  getHighestPeerCount,
  getNewTrackerError,
  getTrackerDomains,
  getTrackerList,
  getTrackerListError,
  getTrackerStatus,
  trackerStripper,
} from '~helpers/trackerHelper';
import { createTracker, createTrackerStats } from '~test/torrents';

const A = 'https://a.example.com/announce';
const B = 'udp://b.example.com:80/announce';
const C = 'http://c.example.com/announce';

describe('trackerStripper', () => {
  test.each([
    ['https://example.com/announce', 'example.com'],
    ['udp://a.b.example.com:1337/announce', 'example.com'],
    ['http://localhost:8080/announce', 'localhost'],
    ['http://192.168.1.10:80/announce', '192.168.1.10'],
    ['udp://192.168.1.10:80/announce', '192.168.1.10'],
    ['http://[2001:db8::1]:80/announce', '2001:db8::1'],
    ['', null],
    ['invalid', null],
    ['mailto:someone@example.com', null],
  ])('"%s" is %s', (url, domain) => {
    expect(trackerStripper(url)).toBe(domain);
  });

  test.each([
    ['https://cache-test.example.com/announce', 'example.com'],
    ['invalid-cache-test', null],
  ])('memoizes the result for "%s"', (url, domain) => {
    const spy = vi.spyOn(URL, 'canParse');

    try {
      expect(trackerStripper(url)).toBe(domain);
      expect(trackerStripper(url)).toBe(domain);
      expect(trackerStripper(url)).toBe(domain);

      expect(spy).toHaveBeenCalledTimes(1);
    } finally {
      spy.mockRestore();
    }
  });
});

test('getTrackerDomains keeps the order, without duplicates and invalid URLs', () => {
  const trackers = [
    'https://b.com/announce',
    'invalid',
    'https://tracker.a.com/announce',
    'udp://tracker.b.com/announce',
  ].map((announce) => createTracker({ announce }));

  expect(getTrackerDomains(trackers)).toEqual(['b.com', 'a.com']);
  expect(getTrackerDomains([])).toEqual([]);
});

describe('getHighestPeerCount', () => {
  test('ignores trackers that do not know the count', () => {
    const stats = [-1, 3, 5].map((count) =>
      createTrackerStats({ seeder_count: count })
    );

    expect(getHighestPeerCount(stats, 'seeder_count')).toBe(5);
  });

  test('tells no peers from an unknown count', () => {
    const stats = [createTrackerStats({ seeder_count: 0, leecher_count: -1 })];

    expect(getHighestPeerCount(stats, 'seeder_count')).toBe(0);
    expect(getHighestPeerCount(stats, 'leecher_count')).toBeUndefined();
    expect(getHighestPeerCount([], 'seeder_count')).toBeUndefined();
    expect(getHighestPeerCount(undefined, 'seeder_count')).toBeUndefined();
  });
});

describe('getTrackerListError', () => {
  test.each(['', '\n  \n', A, `${A}\n${B}\n\n${C}\n`, `  ${A}  `])(
    'accepts %j',
    (list) => {
      expect(getTrackerListError(list)).toBeUndefined();
    }
  );

  test('counts blank lines when it names the wrong line', () => {
    expect(getTrackerListError(`${A}\n\ninvalid`)).toContain('Line 3');
  });

  test.each(['ftp://example.com', 'example.com/announce', 'https://'])(
    'refuses %s',
    (tracker) => {
      expect(getTrackerListError(tracker)).toContain('Line 1');
    }
  );

  test('finds a duplicate in another tier or notation', () => {
    expect(getTrackerListError(`${A}\n\n${A}`)).toContain('line 3');
    expect(
      getTrackerListError(
        'https://example.com/announce\nHTTPS://EXAMPLE.com:443/announce'
      )
    ).toContain('line 2');
  });
});

describe('getNewTrackerError', () => {
  const trackers = [
    createTracker({ announce: 'invalid' }),
    createTracker({ announce: A }),
  ];

  test('accepts a new tracker, and leaves an empty field to the browser', () => {
    expect(getNewTrackerError(B, trackers)).toBeUndefined();
    expect(getNewTrackerError('  ', trackers)).toBeUndefined();
  });

  test('refuses an invalid or existing tracker', () => {
    expect(getNewTrackerError('invalid', trackers)).toContain("isn't a valid");
    expect(getNewTrackerError(` ${A} `, trackers)).toContain('already');
  });
});

test('getTrackerList puts blank lines between the tiers', () => {
  const list = getTrackerList([
    createTracker({ announce: A, tier: 0 }),
    createTracker({ announce: B, tier: 1 }),
    createTracker({ announce: C, tier: 0 }),
  ]);

  expect(list).toBe(`${A}\n${C}\n\n${B}`);
  expect(getTrackerListError(list)).toBeUndefined();
  expect(getTrackerList([])).toBe('');
});

describe('getTrackerStatus', () => {
  const NOW = Date.UTC(2026, 0, 15);
  const failure = { last_announce_succeeded: false };

  beforeEach(() => {
    vi.setSystemTime(NOW);
  });

  test.each([
    ['Working', false, {}],
    ['Not contacted yet', false, { has_announced: false }],
    ['Inactive', false, { announce_state: 0 }],
    ['Queued', false, { announce_state: 2 }],
    ['Announcing', false, { announce_state: 3 }],
    ['Announcing', false, { announce_state: 3, ...failure }],
    ['Backup', false, { is_backup: true, ...failure }],
    ['Timed out', true, { last_announce_timed_out: true, ...failure }],
    ['No access', true, { last_announce_result: 'No access', ...failure }],
    ['Failed', true, { last_announce_result: '', ...failure }],
  ])('%s, failed: %s', (text, failed, stats) => {
    expect(getTrackerStatus(createTrackerStats(stats))).toMatchObject({
      text,
      failed,
    });
  });

  test('has the counts and times that are known', () => {
    const { details } = getTrackerStatus(
      createTrackerStats({
        seeder_count: 1,
        leecher_count: 0,
        last_announce_time: NOW / 1000 - 60,
        next_announce_time: NOW / 1000 + 120,
      })
    );

    expect(details).toEqual([
      '1 seed',
      '0 leechers',
      'last announce 1 minute ago',
      'next announce in 2 minutes',
    ]);
  });

  test('has no last announce when there was none', () => {
    const neverAnnounced = createTrackerStats({ has_announced: false });
    const backup = createTrackerStats({ is_backup: true });

    expect(getTrackerStatus(neverAnnounced).details).toEqual([]);
    expect(getTrackerStatus(backup).details).toEqual([]);
  });
});
