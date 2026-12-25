import { expect, test } from 'vitest';
import { getProgress } from '~helpers/progressHelper';
import { createTorrent } from '~test/torrents';

const CHECK_WAITING = 1;
const CHECKING = 2;
const DOWNLOADING = 4;

test('is the downloaded part', () => {
  const torrent = createTorrent({ status: DOWNLOADING, percent_done: 0.4 });

  expect(getProgress(torrent)).toBe(0.4);
});

test('is the part of the metadata until that is complete', () => {
  const torrent = createTorrent({
    status: DOWNLOADING,
    percent_done: 0,
    metadata_percent_complete: 0.3,
  });

  expect(getProgress(torrent)).toBe(0.3);
});

test('is the checked part only while checking', () => {
  const progress = { percent_done: 0.4, recheck_progress: 0.7 };

  expect(getProgress(createTorrent({ status: CHECKING, ...progress }))).toBe(
    0.7
  );
  expect(
    getProgress(createTorrent({ status: CHECK_WAITING, ...progress }))
  ).toBe(0.4);
});

test('is zero while checking when the checked part is unknown', () => {
  expect(getProgress(createTorrent({ status: CHECKING }))).toBe(0);
});
