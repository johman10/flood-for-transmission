import { beforeEach, describe, expect, test, vi } from 'vitest';
import { runInComponent } from '~test/component';
import {
  createRpcResponse,
  getRpcRequests,
  holdRpcResponse,
  setRpcResponse,
} from '~test/requests';
import { loadStores, passTime } from '~test/stores';
import { createTorrent, createTorrentFile } from '~test/torrents';
import type { Torrent } from '~types/transmission';

const POLL_INTERVAL = 1000;
const STOPPED = 0;
const DOWNLOADING = 4;

const STATS = { bytes_completed: 0, priority: 0, wanted: true } as const;
const TORRENT = createTorrent({
  download_dir: '/old',
  file_stats: [STATS, STATS],
  files: ['Torrent/a.txt', 'Torrent/b/a.txt'].map((name) =>
    createTorrentFile({ name })
  ),
  status: DOWNLOADING,
});
const COLUMNS = [
  'name',
  'status',
  'files',
  'file_stats',
  'download_dir',
  'bandwidth_priority',
] as const;

const failure = () => new Response(null, { status: 500 });

type Details = ReturnType<
  Awaited<ReturnType<typeof loadStores>>['createTorrentDetails']
>;
type Answer = Response | Promise<Response>;

// The list polls too, so only the requests for one torrent get this answer
let answerDetails: () => Answer;
const answerWith = (...torrents: Partial<Torrent>[]) => {
  answerDetails = () => createRpcResponse({ torrents });
};

// Returns a function that answers the requests from now on until it's called
const holdDetails = () => {
  let resolve!: (response: Response) => void;
  const promise = new Promise<Response>((resolvePromise) => {
    resolve = resolvePromise;
  });
  answerDetails = () => promise;
  return resolve;
};

const getDetailRequests = () =>
  getRpcRequests()
    .filter(({ method }) => method === 'torrent_get')
    .map(({ params }) => params as { ids: unknown; fields: string[] })
    .filter(({ ids }) => Array.isArray(ids));

let details: Details;
let close: () => void;
const onremoved = vi.fn();

const open = async () => {
  const { createTorrentDetails } = await loadStores({ torrents: [TORRENT] });
  setRpcResponse('torrent_get', ({ params }) =>
    Array.isArray((params as { ids?: unknown }).ids)
      ? answerDetails()
      : createRpcResponse({ torrents: [], removed: [] })
  );
  await runInComponent({
    setup: () => {
      details = createTorrentDetails(1, onremoved);
    },
  });
  details.request(COLUMNS);
  close = details.open();
  await passTime();
};

const getValues = () => details.get(COLUMNS);

beforeEach(() => {
  onremoved.mockReset();
  vi.spyOn(console, 'error').mockImplementation(() => {});
  answerWith(TORRENT);
});

describe('updating', () => {
  test('has no values until all the columns are loaded', async () => {
    const answer = holdDetails();
    await open();
    expect(details.loaded).toBe(false);
    expect(getValues()).toBeUndefined();

    answer(createRpcResponse({ torrents: [{ name: 'Torrent' }] }));
    await passTime();
    expect(details.loaded).toBe(true);
    expect(details.get(['name'])).toEqual({ name: 'Torrent' });
    expect(getValues()).toBeUndefined();
  });

  test('stops when the window is closed', async () => {
    await open();
    answerWith({ name: 'Changed' });
    await passTime(POLL_INTERVAL);
    expect(getValues()?.name).toBe('Changed');

    close();
    const { length } = getDetailRequests();
    await passTime(3 * POLL_INTERVAL);
    expect(getDetailRequests()).toHaveLength(length);
  });

  test('ignores an answer after the window is closed', async () => {
    await open();
    const answer = holdDetails();
    await passTime(POLL_INTERVAL);
    close();
    answer(createRpcResponse({ torrents: [] }));
    await passTime();

    expect(onremoved).not.toHaveBeenCalled();
    expect(details.loadingFailed).toBe(false);
  });

  test('keeps the values after an error, and continues', async () => {
    await open();
    answerDetails = failure;
    await passTime(POLL_INTERVAL);
    expect(details.loadingFailed).toBe(true);
    expect(getValues()).toEqual(TORRENT);

    answerWith(TORRENT);
    await passTime(POLL_INTERVAL);
    expect(details.loadingFailed).toBe(false);
  });

  test('reports a removed torrent once', async () => {
    await open();
    answerWith();
    await passTime(3 * POLL_INTERVAL);

    expect(onremoved).toHaveBeenCalledOnce();
  });

  test('requests the list of files until there is one', async () => {
    answerWith({ ...TORRENT, files: [] });
    await open();
    answerWith(TORRENT);
    await passTime(POLL_INTERVAL);
    await passTime(POLL_INTERVAL);

    const requests = getDetailRequests().map(({ fields }) =>
      fields.includes('files')
    );
    expect(requests).toEqual([true, true, false]);
  });

  test('only requests the columns that are still needed', async () => {
    await open();
    const release = details.request(['name', 'comment']);
    await passTime();
    expect(getDetailRequests().at(-1)?.fields).toEqual([
      ...COLUMNS.filter((column) => column !== 'files'),
      'comment',
    ]);

    release();
    await passTime(POLL_INTERVAL);
    expect(getDetailRequests().at(-1)?.fields).not.toContain('comment');
  });
});

test('never has more than one update at a time', async () => {
  await open();
  details.request(['comment']);
  await passTime();
  const { length } = getDetailRequests();
  await passTime(POLL_INTERVAL);

  expect(getDetailRequests()).toHaveLength(length + 1);
});

test('rename works before the files are loaded', async () => {
  answerWith({ name: 'Torrent' });
  await open();

  await expect(details.rename('New')).resolves.toBe(true);
  expect(details.get(['files'])).toBeUndefined();
});

describe('a change', () => {
  beforeEach(open);

  type Change = () => Promise<boolean>;

  test.each<[string, string, Partial<Torrent>, Change]>([
    ['stop', 'torrent_stop', { status: STOPPED }, () => details.stop()],
    [
      'setPriority',
      'torrent_set',
      { bandwidth_priority: 1 },
      () => details.setPriority(1),
    ],
    [
      'rename',
      'torrent_rename_path',
      {
        name: 'New',
        files: ['New/a.txt', 'New/b/a.txt'].map((name) =>
          createTorrentFile({ name })
        ),
      },
      () => details.rename('New'),
    ],
    [
      'setFilePriority',
      'torrent_set',
      { file_stats: [STATS, { ...STATS, priority: 1 }] },
      () => details.setFilePriority([1], 1),
    ],
  ])(
    '%s is shown right away, and undone when it fails',
    async (_, method, data, change) => {
      const answer = holdRpcResponse(method);
      const request = change();
      expect(getValues()).toEqual({ ...TORRENT, ...data });

      // The next update would also show the old values
      holdDetails();
      answer(failure());
      await expect(request).resolves.toBe(false);
      expect(getValues()).toEqual(TORRENT);
    }
  );

  test('start is shown right away', async () => {
    await details.stop();
    const request = details.start();

    expect(getValues()?.status).toBe(DOWNLOADING);
    await expect(request).resolves.toBe(true);
  });

  test.each([
    ['unwanted', { files_unwanted: [0] }, { priority: 0, wanted: false }],
    [
      -1,
      { priority_low: [0], files_wanted: [0] },
      { priority: -1, wanted: true },
    ],
    [
      0,
      { priority_normal: [0], files_wanted: [0] },
      { priority: 0, wanted: true },
    ],
    [
      1,
      { priority_high: [0], files_wanted: [0] },
      { priority: 1, wanted: true },
    ],
  ] as const)(
    'the priority of a file can be %s',
    async (priority, params, stats) => {
      const request = details.setFilePriority([0], priority);

      expect(getValues()?.file_stats).toEqual([{ ...STATS, ...stats }, STATS]);
      await request;
      expect(
        getRpcRequests().find(({ method }) => method === 'torrent_set')?.params
      ).toEqual({ ...params, ids: [1] });
    }
  );

  test('the location stays the same until Transmission changes it', async () => {
    const request = details.setLocation('/new', true);
    expect(getValues()?.download_dir).toBe('/old');
    await expect(request).resolves.toBe(true);
    expect(getValues()?.download_dir).toBe('/old');

    answerWith({ ...TORRENT, download_dir: '/new' });
    await passTime(POLL_INTERVAL);
    expect(getValues()?.download_dir).toBe('/new');
  });

  test.each<[string, Change]>([
    ['setTrackers', () => details.setTrackers('https://example.com')],
    ['setDetails', () => details.setDetails({ upload_limit: 1 })],
  ])('%s returns whether it succeeded', async (_, change) => {
    await expect(change()).resolves.toBe(true);

    setRpcResponse('torrent_set', failure);
    await expect(change()).resolves.toBe(false);
  });

  test('ignores an answer from before the change', async () => {
    const answerPoll = holdDetails();
    await passTime(POLL_INTERVAL);
    const answerStop = holdRpcResponse('torrent_stop');
    const request = details.stop();
    answerPoll(createRpcResponse({ torrents: [TORRENT] }));
    await passTime();
    expect(getValues()?.status).toBe(STOPPED);

    holdDetails();
    answerStop(createRpcResponse());
    await request;
    expect(getValues()?.status).toBe(STOPPED);
  });

  test('pauses the updates until all changes are done', async () => {
    const answers = ['torrent_stop', 'torrent_set'].map(holdRpcResponse);
    const requests = [details.stop(), details.setPriority(1)];
    const { length } = getDetailRequests();
    answers[0](createRpcResponse());
    await requests[0];
    await passTime(2 * POLL_INTERVAL);
    expect(getDetailRequests()).toHaveLength(length);

    answers[1](createRpcResponse());
    await requests[1];
    await passTime();
    expect(getDetailRequests()).toHaveLength(length + 1);
  });
});
