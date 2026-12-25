import {
  beforeEach,
  describe,
  expect,
  test,
  vi,
  type MockInstance,
} from 'vitest';
import {
  addTorrents,
  areAllFilesValid,
  getFileAddBody,
  getUniqueFiles,
} from '~helpers/fileHelper';
import { alerts } from '~helpers/stores/alerts.svelte';
import { torrents } from '~helpers/stores/torrents.svelte';
import { setRpcResult } from '~test/requests';
import type { AddedTorrent, TorrentAddResponse } from '~types/transmission';

const createFile = (
  name: string,
  {
    content = 'content',
    ...options
  }: FilePropertyBag & { content?: string } = {}
) => new File([content], name, { lastModified: 1, ...options });

describe('getFileAddBody', () => {
  test('encodes the content of every file', async () => {
    // jsdom uses timers to read a file
    vi.useRealTimers();
    const files = [
      createFile('a.torrent', { content: 'a' }),
      createFile('b.torrent', { content: 'b' }),
    ];

    await expect(getFileAddBody(files, true, '/downloads')).resolves.toEqual([
      { metainfo: btoa('a'), paused: false, download_dir: '/downloads' },
      { metainfo: btoa('b'), paused: false, download_dir: '/downloads' },
    ]);
  });

  test('fails when a file cannot be read', async () => {
    vi.spyOn(FileReader.prototype, 'readAsDataURL').mockImplementation(
      function (this: FileReader) {
        queueMicrotask(() => {
          this.onerror?.(new ProgressEvent('error') as never);
        });
      }
    );

    await expect(
      getFileAddBody([createFile('a.torrent')], true, '/')
    ).rejects.toThrow('Failed to read a.torrent');
  });
});

describe('addTorrents', () => {
  const addedTorrent: AddedTorrent = { id: 1, name: 'a', hash_string: 'a' };
  const respond = (result: TorrentAddResponse) =>
    Promise.resolve({ jsonrpc: '2.0' as const, id: 1, result });

  const RESPONSES = {
    added: () => respond({ torrent_added: addedTorrent }),
    duplicate: () => respond({ torrent_duplicate: addedTorrent }),
    failed: () => Promise.reject(new Error('Failed')),
  };
  type Outcome = keyof typeof RESPONSES;

  let addAlert: MockInstance<typeof alerts.add>;

  beforeEach(() => {
    addAlert = vi.spyOn(alerts, 'add').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  const add = (outcomes: Outcome[]) => {
    const request = vi.spyOn(torrents, 'add');
    outcomes.forEach((outcome) =>
      request.mockImplementationOnce(RESPONSES[outcome])
    );
    return addTorrents(
      outcomes.map((_, index) => ({ filename: `magnet:?${index}` }))
    );
  };

  test.each<[Outcome[], string]>([
    [['added'], 'Successfully added 1 torrent'],
    [['added', 'added'], 'Successfully added 2 torrents'],
  ])('%j', async (outcomes, message) => {
    await add(outcomes);

    expect(addAlert).toHaveBeenCalledExactlyOnceWith(message);
  });

  test.each<[Outcome[], string]>([
    [['duplicate'], 'The uploaded torrent already exists'],
    [['duplicate', 'duplicate'], 'All the uploaded torrents already exist'],
    [['failed'], 'Failed to add 1 torrent, please try again'],
    [['added', 'failed'], 'Added 1 torrent, 1 failed'],
    [['added', 'duplicate'], 'Added 1 torrent, 1 torrent already exists'],
    [
      ['duplicate', 'duplicate', 'failed'],
      '2 torrents already exist, 1 failed',
    ],
    [
      ['added', 'duplicate', 'failed'],
      'Added 1 torrent, 1 torrent already exists, 1 failed',
    ],
  ])('%j', async (outcomes, message) => {
    await add(outcomes);

    expect(addAlert).toHaveBeenCalledExactlyOnceWith(message, 'negative');
  });

  test('adds the other torrents when one file is empty', async () => {
    const add = vi.spyOn(torrents, 'add');
    const items = ['a', '', 'b'].map((metainfo) => ({ metainfo }));
    setRpcResult('torrent_add', { torrent_added: addedTorrent });

    await expect(addTorrents(items)).resolves.toEqual([true, false, true]);
    expect(add).toHaveBeenCalledTimes(3);
    expect(addAlert).toHaveBeenCalledExactlyOnceWith(
      'Added 2 torrents, 1 failed',
      'negative'
    );
  });

  test('returns which torrents Transmission has now, in the same order', async () => {
    await expect(add(['failed', 'added', 'duplicate'])).resolves.toEqual([
      false,
      true,
      true,
    ]);
    expect(console.error).toHaveBeenCalledOnce();
  });
});

describe('areAllFilesValid', () => {
  const ACCEPT_LIST = ['.torrent', 'application/x-bittorrent'];

  test('accepts a file by its extension or its type', () => {
    const byExtension = createFile('some.name.torrent');
    const byType = createFile('file', { type: 'application/x-bittorrent' });

    expect(areAllFilesValid([byExtension, byType], ACCEPT_LIST)).toBe(true);
  });

  test.each(['Movie.TORRENT', '.torrent'])('accepts %s', (name) => {
    expect(areAllFilesValid([createFile(name)], ACCEPT_LIST)).toBe(true);
  });

  test.each(['file', 'file.txt', 'file.torrent.txt', 'torrent'])(
    'refuses everything when one file is %s',
    (name) => {
      const files = [createFile('a.torrent'), createFile(name)];

      expect(areAllFilesValid(files, ACCEPT_LIST)).toBe(false);
    }
  );
});

describe('getUniqueFiles', () => {
  test('leaves out a file that is there twice', () => {
    const first = createFile('a.torrent');

    expect(getUniqueFiles([first, createFile('a.torrent')])).toEqual([first]);
  });

  test('keeps different files with the same name', () => {
    const files = [
      createFile('a.torrent'),
      createFile('a.torrent', { content: 'longer content' }),
      createFile('a.torrent', { lastModified: 2 }),
    ];

    expect(getUniqueFiles(files)).toHaveLength(3);
  });
});
