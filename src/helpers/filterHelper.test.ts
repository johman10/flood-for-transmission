import { describe, expect, test } from 'vitest';
import { UNLABELED } from '~helpers/constants/filters';
import {
  labelFilter,
  priorityFilter,
  searchFilter,
  statusFilter,
  trackerFilter,
} from '~helpers/filterHelper';
import { createTorrent, createTracker } from '~test/torrents';
import type { StatusFilter } from '~types/filters';

test('every filter accepts all torrents when nothing is chosen', () => {
  const torrent = createTorrent();

  expect(statusFilter(null, torrent)).toBe(true);
  expect(searchFilter(null, torrent)).toBe(true);
  expect(searchFilter('', torrent)).toBe(true);
  expect(labelFilter(null, torrent)).toBe(true);
  expect(trackerFilter(null, torrent)).toBe(true);
  expect(priorityFilter(null, torrent)).toBe(true);
});

describe('statusFilter', () => {
  const STATUSES = [0, 1, 2, 3, 4, 5, 6] as const;

  test.each<[StatusFilter, number[]]>([
    ['stopped', [0]],
    ['checking', [1, 2]],
    ['downloading', [3, 4]],
    ['seeding', [5, 6]],
    // Without any traffic, only checking counts
    ['active', [2]],
  ])('%s', (filter, expected) => {
    const accepted = STATUSES.filter((status) =>
      statusFilter(filter, createTorrent({ status }))
    );

    expect(accepted).toEqual(expected);
  });

  test('active includes torrents with traffic', () => {
    expect(statusFilter('active', createTorrent({ rate_upload: 1 }))).toBe(
      true
    );
    expect(statusFilter('active', createTorrent({ rate_download: 1 }))).toBe(
      true
    );
  });

  test('complete only includes fully downloaded torrents', () => {
    expect(statusFilter('complete', createTorrent({ percent_done: 1 }))).toBe(
      true
    );
    expect(
      statusFilter('complete', createTorrent({ percent_done: 0.999 }))
    ).toBe(false);
  });

  test('error includes tracker warnings', () => {
    expect(statusFilter('error', createTorrent({ error: 0 }))).toBe(false);
    expect(statusFilter('error', createTorrent({ error: 1 }))).toBe(true);
    expect(statusFilter('error', createTorrent({ error: 3 }))).toBe(true);
  });
});

describe('searchFilter', () => {
  const torrent = createTorrent({ name: 'Some.Linux_Distro-[x64]·v1' });

  test.each([
    'linux',
    'SOME LINUX',
    'distro x64',
    'some-linux.distro',
    'x64v1',
  ])('finds "%s"', (query) => {
    expect(searchFilter(query, torrent)).toBe(true);
  });

  test('does not find words in another order', () => {
    expect(searchFilter('linux some', torrent)).toBe(false);
  });
});

describe('labelFilter', () => {
  test('needs the exact label', () => {
    const torrent = createTorrent({ labels: ['movies', 'hd'] });

    expect(labelFilter('hd', torrent)).toBe(true);
    expect(labelFilter('movie', torrent)).toBe(false);
  });

  test('tells unlabeled torrents from a label with that name', () => {
    const unlabeled = createTorrent();
    const labeled = createTorrent({ labels: ['unlabeled'] });

    expect(labelFilter(UNLABELED, unlabeled)).toBe(true);
    expect(labelFilter(UNLABELED, labeled)).toBe(false);
    expect(labelFilter('unlabeled', unlabeled)).toBe(false);
    expect(labelFilter('unlabeled', labeled)).toBe(true);
  });
});

test('trackerFilter compares the domain of every tracker', () => {
  const torrent = createTorrent({
    trackers: [
      createTracker({ announce: 'invalid' }),
      createTracker({ announce: 'udp://tracker.example.com:80/announce' }),
    ],
  });

  expect(trackerFilter('example.com', torrent)).toBe(true);
  expect(trackerFilter('tracker.example.com', torrent)).toBe(false);
  expect(trackerFilter('example.com', createTorrent())).toBe(false);
});

test('priorityFilter can filter on the normal priority, which is 0', () => {
  expect(priorityFilter(0, createTorrent({ bandwidth_priority: 0 }))).toBe(
    true
  );
  expect(priorityFilter(0, createTorrent({ bandwidth_priority: 1 }))).toBe(
    false
  );
});
