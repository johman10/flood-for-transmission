import { expect, test } from 'vitest';
import {
  TRANSMISSION_BASE_COLUMNS,
  TRANSMISSION_COLUMN,
  UI_COLUMN,
} from '~helpers/constants/columns';
import { setConfigResponse } from '~test/requests';

const load = async () =>
  (await import('~helpers/stores/columns.svelte')).columns;

const store = (columns: unknown) =>
  window.localStorage.setItem('ui-columns', JSON.stringify(columns));

const ADDED = UI_COLUMN.ADDED.id;
const NAME = UI_COLUMN.NAME.id;
const HASH = UI_COLUMN.HASH.id;
const PEERS = UI_COLUMN.PEERS.id;

test('only counts the columns that are enabled', async () => {
  store([
    { id: HASH, width: 10, enabled: true },
    { id: NAME, width: 20, enabled: false },
    { id: PEERS, width: 30, enabled: true },
  ]);
  const columns = await load();

  expect(columns.active.map(({ id }) => id)).toEqual([HASH, PEERS]);
  expect(columns.totalSize).toBe(40);
});

test('requests what the enabled columns and the sorting need', async () => {
  store([
    { id: HASH, width: 10, enabled: true },
    { id: PEERS, width: 30, enabled: false },
    { id: ADDED, width: 30, enabled: false },
  ]);
  window.localStorage.setItem(
    'torrent-sorting',
    JSON.stringify({ id: PEERS, direction: 'desc' })
  );
  const columns = await load();

  expect(columns.transmissionColumns).toEqual(
    new Set([
      ...TRANSMISSION_BASE_COLUMNS,
      TRANSMISSION_COLUMN.HASH,
      TRANSMISSION_COLUMN.DOWNLOADING_FROM,
      TRANSMISSION_COLUMN.PEERS_CONNECTED,
    ])
  );
});

test('setWidth changes and stores the width of one column', async () => {
  store([
    { id: HASH, width: 10, enabled: true },
    { id: NAME, width: 20, enabled: true },
  ]);
  const columns = await load();
  columns.setWidth(HASH, 15);

  expect(columns.active.map(({ width }) => width)).toEqual([15, 20]);
  expect(window.localStorage.getItem('ui-columns')).toBe(
    JSON.stringify(columns.value)
  );
});

test.each([[[]], [{}], ['Name'], [[{ id: 999, enabled: true }]]])(
  'uses config.json when %j is stored',
  async (stored) => {
    setConfigResponse(() => Response.json({ COLUMNS: ['Hash'] }));
    store(stored);

    expect((await load()).active).toEqual([
      { id: HASH, width: 100, enabled: true },
    ]);
  }
);

test('getColumnLabel is undefined for an unknown column', async () => {
  const columns = await load();

  expect(columns.getColumnLabel(NAME)).toBe('Name');
  expect(columns.getColumnLabel(999)).toBeUndefined();
});
