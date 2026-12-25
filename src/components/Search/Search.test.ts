import { expect, test } from 'vitest';
import { renderComponent } from '~test/component';
import { loadStores, passTime } from '~test/stores';
import { createTorrent } from '~test/torrents';

const renderSearch = async () => {
  const stores = await loadStores({ torrents: [createTorrent({ id: 1 })] });
  const result = await renderComponent(() => import('~components/Search'), {});
  const input =
    result.getByPlaceholderText<HTMLInputElement>('Search torrents');
  return { ...result, ...stores, input };
};

test('typing changes the filter and clears the selection', async () => {
  const { filters, input, selectedTorrents, user } = await renderSearch();
  selectedTorrents.set([1]);

  expect(selectedTorrents.value.size).toBe(1);

  // Matches the torrent, otherwise it's hidden and not selected either
  await user.type(input, 'torrent');

  expect(filters.value.search).toBe('torrent');
  expect(selectedTorrents.value.size).toBe(0);
});

test('shows what the filter is changed to', async () => {
  const { filters, input } = await renderSearch();

  filters.value.search = 'debian';
  await passTime();
  expect(input.value).toBe('debian');

  filters.value.search = null;
  await passTime();
  expect(input.value).toBe('');
});
