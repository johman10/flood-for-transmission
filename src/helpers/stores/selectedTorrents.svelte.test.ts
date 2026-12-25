import { beforeEach, expect, test } from 'vitest';
import { UI_COLUMN } from '~helpers/constants/columns';
import { loadStores } from '~test/stores';
import { createTorrent } from '~test/torrents';

let stores: Awaited<ReturnType<typeof loadStores>>;

beforeEach(async () => {
  stores = await loadStores({
    torrents: [1, 2, 3, 4, 5].map((id) =>
      createTorrent({ id, name: String(id) })
    ),
  });
  stores.sorting.set({ id: UI_COLUMN.NAME.id, direction: 'asc' });
});

const getSelection = () => [...stores.selectedTorrents.value];

test('select replaces the selection, and toggle adds or removes', () => {
  const { selectedTorrents } = stores;
  selectedTorrents.select(1);
  selectedTorrents.select(2);
  selectedTorrents.toggle(3);
  expect(getSelection()).toEqual([2, 3]);

  selectedTorrents.toggle(2);
  expect(getSelection()).toEqual([3]);

  selectedTorrents.clear();
  expect(getSelection()).toEqual([]);
});

test('selectRange works in both directions from the same start', () => {
  const { selectedTorrents } = stores;
  selectedTorrents.select(3);
  selectedTorrents.selectRange(5);
  expect(getSelection()).toEqual([3, 4, 5]);

  selectedTorrents.selectRange(2);
  expect(getSelection()).toEqual([2, 3]);
});

test('selectRange follows the order of the list', () => {
  const { selectedTorrents, sorting } = stores;
  sorting.set({ id: UI_COLUMN.NAME.id, direction: 'desc' });
  selectedTorrents.select(4);
  selectedTorrents.selectRange(2);

  expect(getSelection()).toEqual([4, 3, 2]);
});

test('selectRange can keep the selection', () => {
  const { selectedTorrents } = stores;
  selectedTorrents.select(1);
  selectedTorrents.toggle(4);
  selectedTorrents.selectRange(5, { keepSelection: true });

  expect(getSelection()).toEqual([1, 4, 5]);
});

test('selectRange starts at the torrent itself when the start is gone', async () => {
  const { selectedTorrents, torrents } = stores;
  selectedTorrents.selectRange(2);
  expect(getSelection()).toEqual([2]);

  await torrents.remove([2]);
  selectedTorrents.selectRange(4);
  expect(getSelection()).toEqual([4]);

  selectedTorrents.selectRange(5);
  expect(getSelection()).toEqual([4, 5]);
});

test('clear also forgets the start of a range', () => {
  const { selectedTorrents } = stores;
  selectedTorrents.select(1);
  selectedTorrents.clear();
  selectedTorrents.selectRange(3);

  expect(getSelection()).toEqual([3]);
});

test('torrents that are hidden by a filter are not selected until they are back', () => {
  const { filters, selectedTorrents } = stores;
  selectedTorrents.set([1, 2]);
  filters.value.search = '2';
  expect(getSelection()).toEqual([2]);

  filters.value.search = null;
  expect(getSelection()).toEqual([1, 2]);
});
