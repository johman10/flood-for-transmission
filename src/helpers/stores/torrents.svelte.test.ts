import { beforeEach, describe, expect, test } from 'vitest';
import {
  createRpcResponse,
  holdRpcResponse,
  setRpcResult,
} from '~test/requests';
import { loadStores, passTime } from '~test/stores';
import { createTorrent } from '~test/torrents';

const POLL_INTERVAL = 1000;
const STOPPED = 0;
const DOWNLOADING = 4;

const [first, second, third] = [1, 2, 3].map((id) =>
  createTorrent({ id, status: DOWNLOADING })
);
const stopped = { ...first, status: STOPPED };
const failure = () => new Response(null, { status: 500 });

describe('a change that fails', () => {
  test('keeps the updates that arrived in the meantime', async () => {
    const { torrents } = await loadStores({ torrents: [first, second] });
    const answer = holdRpcResponse('torrent_stop');
    const request = torrents.stop([1]);
    setRpcResult('torrent_get', { torrents: [third], removed: [2] });
    await passTime(POLL_INTERVAL);
    expect(torrents.value).toEqual([stopped, third]);

    answer(failure());

    await expect(request).resolves.toBe(false);
    expect(torrents.value).toEqual([first, third]);
  });

  test('keeps a later change to the same torrent', async () => {
    const { torrents } = await loadStores({ torrents: [first] });
    const answer = holdRpcResponse('torrent_set');
    const request = torrents.setPriority([1], 1);
    await torrents.setPriority([1], -1);

    answer(failure());

    await expect(request).resolves.toBe(false);
    expect(torrents.value).toEqual([{ ...first, bandwidth_priority: -1 }]);
  });
});

describe('an answer from before a change', () => {
  let answer: (response: Response) => void;
  let torrents: Awaited<ReturnType<typeof loadStores>>['torrents'];

  beforeEach(async () => {
    ({ torrents } = await loadStores({ torrents: [first, second] }));
    answer = holdRpcResponse('torrent_get');
    await passTime(POLL_INTERVAL);
  });

  const answerWithOldValues = async () => {
    answer(createRpcResponse({ torrents: [first], removed: [] }));
    await passTime();
  };

  test('is ignored after stopping', async () => {
    await torrents.stop([1]);
    await answerWithOldValues();

    expect(torrents.value).toEqual([stopped, second]);
  });

  test('is ignored while stopping', async () => {
    holdRpcResponse('torrent_stop');
    void torrents.stop([1]);
    await answerWithOldValues();

    expect(torrents.value).toEqual([stopped, second]);
  });

  test('is ignored after removing', async () => {
    await torrents.remove([1]);
    await answerWithOldValues();

    expect(torrents.value).toEqual([second]);
  });

  test('is ignored after changing the labels', async () => {
    await torrents.setTorrents([1], { labels: ['new'] });
    await answerWithOldValues();

    expect(torrents.value).toEqual([{ ...first, labels: ['new'] }, second]);
  });

  test('does not stop the updates', async () => {
    await torrents.stop([1]);
    await answerWithOldValues();
    setRpcResult('torrent_get', { torrents: [third], removed: [2] });
    await passTime(POLL_INTERVAL);

    expect(torrents.value).toEqual([stopped, third]);
  });
});
