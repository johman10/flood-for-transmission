import { beforeEach, describe, expect, test, vi } from 'vitest';
import { TRANSMISSION_COLUMN, UI_COLUMN } from '~helpers/constants/columns';
import type { UiColumnId } from '~helpers/constants/columns';
import { runInComponent } from '~test/component';
import {
  createRpcResponse,
  getRpcRequests,
  holdRpcResponse,
  setRpcResponse,
  setRpcResult,
} from '~test/requests';
import { loadStores, passTime } from '~test/stores';
import {
  createTorrent,
  createTracker,
  createTrackerStats,
} from '~test/torrents';
import { setTorrents } from '~test/transmission';
import type { Torrent } from '~types/transmission';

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

  test('is ignored when the change finished in the meantime', async () => {
    await answerWithOldValues();
    const answerStop = holdRpcResponse('torrent_stop');
    const request = torrents.stop([1]);
    answer = holdRpcResponse('torrent_get');
    await passTime(POLL_INTERVAL);
    answerStop(createRpcResponse());
    await request;
    await answerWithOldValues();

    expect(torrents.value).toEqual([stopped, second]);
  });

  test('is ignored when it has all torrents, which are requested again', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    answer(failure());
    await passTime();
    answer = holdRpcResponse('torrent_get');
    await passTime(POLL_INTERVAL);
    await torrents.remove([1]);
    answer(createRpcResponse({ torrents: [first, second] }));
    await passTime();
    expect(torrents.value).toEqual([second]);

    setRpcResult('torrent_get', { torrents: [third] });
    await passTime(POLL_INTERVAL);
    expect(torrents.value).toEqual([third]);
  });

  test('does not stop the updates', async () => {
    await torrents.stop([1]);
    await answerWithOldValues();
    setRpcResult('torrent_get', { torrents: [third], removed: [2] });
    await passTime(POLL_INTERVAL);

    expect(torrents.value).toEqual([stopped, third]);
  });
});

const getIds = (torrents: Torrent[]) => torrents.map(({ id }) => id);

describe('updating', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  const getRequests = () =>
    getRpcRequests()
      .filter(({ method }) => method === 'torrent_get')
      .map(({ params }) => params as { ids?: unknown; fields: string[] });

  test('merges the recently active torrents', async () => {
    const { torrents } = await loadStores({ torrents: [first, second] });
    setRpcResult('torrent_get', {
      torrents: [{ id: 1, name: 'Changed' }, third],
      removed: [2],
    });
    await passTime(POLL_INTERVAL);

    expect(torrents.value).toEqual([{ ...first, name: 'Changed' }, third]);
    expect(getRequests().map(({ ids }) => ids)).toEqual([
      undefined,
      'recently_active',
    ]);
  });

  test('keeps the same list when the active torrents did not change', async () => {
    const torrent = createTorrent({
      labels: ['a'],
      trackers: [createTracker()],
    });
    const { torrents } = await loadStores({ torrents: [torrent] });
    const previous = torrents.value;

    await passTime(POLL_INTERVAL);

    expect(torrents.value).toBe(previous);
  });

  test('only replaces the torrents that changed', async () => {
    const { torrents } = await loadStores({ torrents: [first, second] });
    const [previous] = torrents.value;
    setTorrents([first, { ...second, name: 'New' }]);

    await passTime(POLL_INTERVAL);

    expect(torrents.value[0]).toBe(previous);
    expect(torrents.value[1].name).toBe('New');
  });

  test('requests everything again after an error', async () => {
    const { torrents } = await loadStores({ torrents: [first, second] });
    const answer = holdRpcResponse('torrent_get');
    await passTime(POLL_INTERVAL);
    answer(failure());
    await passTime();
    expect(torrents.value).toEqual([first, second]);

    setRpcResult('torrent_get', { torrents: [third] });
    await passTime(POLL_INTERVAL);

    expect(torrents.value).toEqual([third]);
    expect(getRequests().at(-1)?.ids).toBeUndefined();
  });

  test('keeps trying when the first request fails', async () => {
    const answer = holdRpcResponse('torrent_get');
    const { torrents } = await loadStores({ torrents: [first] });
    answer(failure());
    await passTime();
    expect(torrents.value).toEqual([]);

    await passTime(POLL_INTERVAL);
    expect(torrents.value).toEqual([first]);
  });

  test('requests everything again when a column is added', async () => {
    const { columns } = await loadStores({ torrents: [first] });
    const setHashColumn = (enabled: boolean) =>
      columns.update((value) =>
        value.map((column) =>
          column.id === UI_COLUMN.HASH.id ? { ...column, enabled } : column
        )
      );
    const changes = [true, true, false, true];
    for (const enabled of changes) {
      setHashColumn(enabled);
      await passTime(POLL_INTERVAL);
    }

    const requests = getRequests().map(({ ids, fields }) => [
      ids,
      fields.includes(TRANSMISSION_COLUMN.HASH),
    ]);
    expect(requests).toEqual([
      [undefined, false],
      [undefined, true],
      ['recently_active', true],
      ['recently_active', false],
      [undefined, true],
    ]);
  });
});

describe('isVersionSupported', () => {
  const answerAsOldVersion = () => Response.json({ result: 'success' });
  const loseConnection = () => Promise.reject(new TypeError('No connection'));

  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  test.each([0, POLL_INTERVAL])(
    'is false when Transmission is too old after %d ms, until it is updated',
    async (time) => {
      if (!time) setRpcResponse('torrent_get', answerAsOldVersion);
      const { torrents } = await loadStores();
      setRpcResponse('torrent_get', answerAsOldVersion);
      await passTime(time);
      expect(torrents.isVersionSupported).toBe(false);

      setRpcResponse('torrent_get', loseConnection);
      await passTime(POLL_INTERVAL);
      expect(torrents.isVersionSupported).toBe(false);

      setRpcResponse('torrent_get', () => createRpcResponse({ torrents: [] }));
      await passTime(POLL_INTERVAL);
      expect(torrents.isVersionSupported).toBe(true);
    }
  );

  test('stays true when the connection is lost', async () => {
    const { torrents } = await loadStores();
    setRpcResponse('torrent_get', loseConnection);
    await passTime(2 * POLL_INTERVAL);

    expect(torrents.isVersionSupported).toBe(true);
  });
});

describe('a change', () => {
  type Torrents = Awaited<ReturnType<typeof loadStores>>['torrents'];
  type Change = (torrents: Torrents) => Promise<unknown>;
  const other = { ...first, status: STOPPED } as Torrent;

  test.each<[string, string, Torrent, Partial<Torrent>, Change]>([
    [
      'start',
      'torrent_start',
      other,
      { status: DOWNLOADING },
      (torrents) => torrents.start([1]),
    ],
    [
      'startNow',
      'torrent_start_now',
      other,
      { status: DOWNLOADING },
      (torrents) => torrents.startNow([1]),
    ],
    [
      'stop',
      'torrent_stop',
      first,
      { status: STOPPED },
      (torrents) => torrents.stop([1]),
    ],
    [
      'rename',
      'torrent_rename_path',
      first,
      { name: 'New' },
      (torrents) => torrents.rename([1], 'Torrent', 'New'),
    ],
    [
      'setPriority',
      'torrent_set',
      first,
      { bandwidth_priority: 1 },
      (torrents) => torrents.setPriority([1], 1),
    ],
  ])(
    '%s is shown right away, and undone when it fails',
    async (_, method, torrent, data, change) => {
      const { torrents } = await loadStores({ torrents: [torrent, second] });
      let answer = holdRpcResponse(method);
      const failed = change(torrents);
      expect(torrents.value).toEqual([{ ...torrent, ...data }, second]);
      answer(failure());
      await expect(failed).resolves.toBe(false);
      expect(torrents.value).toEqual([torrent, second]);

      answer = holdRpcResponse(method);
      const succeeded = change(torrents);
      answer(createRpcResponse());
      await expect(succeeded).resolves.toBe(true);
      expect(torrents.value).toEqual([{ ...torrent, ...data }, second]);
    }
  );

  test.each<[string, string, Torrent[], Change]>([
    [
      'setTorrents',
      'torrent_set',
      [{ ...first, labels: ['new'] }, second],
      (torrents) => torrents.setTorrents([1], { labels: ['new'] }),
    ],
    [
      'setLocation',
      'torrent_set_location',
      [{ ...first, download_dir: '/new' }, second],
      (torrents) => torrents.setLocation([1], '/new', true),
    ],
    [
      'remove',
      'torrent_remove',
      [second],
      (torrents) => torrents.remove([1], true),
    ],
  ])(
    '%s is only shown after it succeeds',
    async (_, method, changed, change) => {
      const { torrents } = await loadStores({ torrents: [first, second] });
      let answer = holdRpcResponse(method);
      const failed = change(torrents);
      answer(failure());
      await expect(failed).rejects.toThrow();
      expect(torrents.value).toEqual([first, second]);

      answer = holdRpcResponse(method);
      const succeeded = change(torrents);
      await passTime();
      expect(torrents.value).toEqual([first, second]);
      answer(createRpcResponse());
      await succeeded;
      expect(torrents.value).toEqual(changed);
    }
  );
});

describe('sorted', () => {
  const sortBy = async (id: UiColumnId, data: Partial<Torrent>[]) => {
    const { columns, torrents, sorting } = await loadStores({
      torrents: data.map((values, index) =>
        createTorrent({ id: index + 1, ...values })
      ),
    });
    // Only the values of visible columns are requested
    columns.update((value) =>
      value.map((column) => ({ ...column, enabled: true }))
    );
    await passTime(POLL_INTERVAL);

    sorting.set({ id, direction: 'asc' });
    const ascending = getIds(torrents.sorted);
    sorting.set({ id, direction: 'desc' });
    return [ascending, getIds(torrents.sorted)];
  };

  const withTrackers = (...urls: string[]) => ({
    trackers: urls.map((announce) => createTracker({ announce })),
  });

  const withPeers = (seeders: number, leechers: number) => ({
    tracker_stats: [
      createTrackerStats({ seeder_count: seeders, leecher_count: leechers }),
    ],
  });

  test.each<[string, UiColumnId, Partial<Torrent>[], number[], number[]]>([
    [
      'text without looking at capitals',
      UI_COLUMN.NAME.id,
      [{ name: 'b' }, { name: 'C' }, { name: 'A' }],
      [3, 1, 2],
      [2, 1, 3],
    ],
    [
      'numbers by their value',
      UI_COLUMN.DOWNLOAD_SPEED.id,
      [{ rate_download: 9 }, { rate_download: 100 }, { rate_download: 10 }],
      [1, 3, 2],
      [2, 3, 1],
    ],
    [
      'equal values by the next column',
      UI_COLUMN.PEERS.id,
      [
        { peers_sending_to_us: 1, peers_connected: 5 },
        { peers_sending_to_us: 2, peers_connected: 1 },
        { peers_sending_to_us: 1, peers_connected: 3 },
        { peers_sending_to_us: 1, peers_connected: 4 },
      ],
      [3, 4, 1, 2],
      [2, 1, 4, 3],
    ],
    [
      'labels as text, without looking at capitals',
      UI_COLUMN.LABELS.id,
      [{ labels: ['B'] }, { labels: ['a', 'c'] }, { labels: [] }],
      [3, 2, 1],
      [1, 2, 3],
    ],
    [
      'trackers by the domain of the first one, and then the next',
      UI_COLUMN.TRACKERS.id,
      [
        withTrackers('https://a.c.com', 'https://a.com'),
        withTrackers('https://z.b.com', 'https://d.com'),
        withTrackers(),
        withTrackers('https://b.com', 'https://c.com'),
      ],
      [3, 4, 2, 1],
      [1, 2, 4, 3],
    ],
    [
      'an unknown ETA as the longest',
      UI_COLUMN.ETA.id,
      [{ eta: -1 }, { eta: 60 }, { eta: 0 }],
      [3, 2, 1],
      [1, 2, 3],
    ],
    [
      'an infinite ratio as the highest, and an unknown one as the lowest',
      UI_COLUMN.RATIO.id,
      [{ upload_ratio: -2 }, { upload_ratio: 5 }, { upload_ratio: -1 }],
      [3, 2, 1],
      [1, 2, 3],
    ],
    [
      'torrents without a seeder count as the lowest',
      UI_COLUMN.TOTAL_SEEDERS.id,
      [withPeers(0, 9), withPeers(5, 1), { tracker_stats: [] }],
      [3, 1, 2],
      [2, 1, 3],
    ],
    [
      'torrents without a leecher count as the lowest',
      UI_COLUMN.TOTAL_LEECHERS.id,
      [withPeers(9, 0), withPeers(1, 5), { tracker_stats: [] }],
      [3, 1, 2],
      [2, 1, 3],
    ],
    [
      'a column that is not loaded yet in the original order',
      UI_COLUMN.HASH.id,
      [{}, {}, {}],
      [1, 2, 3],
      [1, 2, 3],
    ],
  ])('sorts %s', async (_, id, data, ascending, descending) => {
    await expect(sortBy(id, data)).resolves.toEqual([ascending, descending]);
  });

  test('only has the torrents that match all filters', async () => {
    const { torrents, filters } = await loadStores({
      torrents: [
        createTorrent({ id: 1, name: 'Match', status: STOPPED, labels: ['a'] }),
        createTorrent({ id: 2, name: 'Match', status: STOPPED }),
        createTorrent({ id: 3, name: 'Match', labels: ['a'] }),
        createTorrent({ id: 4, name: 'Other', status: STOPPED, labels: ['a'] }),
      ],
    });
    filters.value.search = 'match';
    filters.value.status = 'stopped';
    filters.value.label = 'a';
    expect(getIds(torrents.sorted)).toEqual([1]);

    filters.value.tracker = 'example.com';
    expect(torrents.sorted).toEqual([]);

    filters.value.tracker = null;
    filters.value.priority = 1;
    expect(torrents.sorted).toEqual([]);
    expect(torrents.value).toHaveLength(4);
  });

  test('runs an effect again when a torrent changes', async () => {
    const { torrents } = await loadStores({ torrents: [first] });
    const names: string[][] = [];
    await runInComponent({
      onchange: () => names.push(torrents.sorted.map(({ name }) => name)),
    });

    setRpcResult('torrent_get', { torrents: [{ id: 1, name: 'Changed' }] });
    await passTime(POLL_INTERVAL);

    expect(names).toEqual([['Torrent'], ['Changed']]);
  });
});

test('the totals include torrents that are hidden by a filter', async () => {
  const { torrents, filters } = await loadStores({
    torrents: [
      createTorrent({
        id: 1,
        labels: ['b', 'a'],
        rate_download: 1,
        rate_upload: 10,
        trackers: [
          createTracker({ announce: 'https://tracker.b.com/announce' }),
          createTracker({ announce: 'https://other.b.com/announce' }),
          createTracker({ announce: 'invalid' }),
        ],
      }),
      createTorrent({
        id: 2,
        labels: ['b'],
        rate_download: 2,
        rate_upload: 20,
        trackers: [
          createTracker({ announce: 'https://a.com/announce' }),
          createTracker({ announce: 'https://tracker.b.com/announce' }),
        ],
      }),
    ],
  });
  filters.value.search = 'nothing';

  expect(torrents.sorted).toEqual([]);
  expect(torrents.totalRate).toEqual({ download: 3, upload: 30 });
  expect(torrents.labels).toEqual(['a', 'b']);
  expect(torrents.labelCounts).toEqual(
    new Map([
      ['b', 2],
      ['a', 1],
    ])
  );
  expect(torrents.trackers).toEqual(['a.com', 'b.com']);
  expect(torrents.trackerCounts).toEqual(
    new Map([
      ['a.com', 1],
      ['b.com', 2],
    ])
  );
});

test('has no tracker counts when there are no torrents', async () => {
  const { torrents } = await loadStores({ torrents: [] });

  expect(torrents.trackers).toEqual([]);
  expect(torrents.trackerCounts).toEqual(new Map());
});

test('updates tracker counts when torrents change', async () => {
  const trackerA = createTracker({
    announce: 'https://a.com/announce',
  });
  const trackerB = createTracker({
    announce: 'https://b.com/announce',
  });

  const { torrents } = await loadStores({
    torrents: [
      createTorrent({ id: 1, trackers: [trackerA] }),
      createTorrent({ id: 2, trackers: [trackerA] }),
    ],
  });

  expect(torrents.trackerCounts).toEqual(new Map([['a.com', 2]]));

  setRpcResult('torrent_get', {
    torrents: [
      { id: 1, trackers: [trackerB] },
      createTorrent({ id: 3, trackers: [trackerB] }),
    ],
    removed: [2],
  });
  await passTime(POLL_INTERVAL);

  expect(torrents.trackers).toEqual(['b.com']);
  expect(torrents.trackerCounts).toEqual(new Map([['b.com', 2]]));
});
