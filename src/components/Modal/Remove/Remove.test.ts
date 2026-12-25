import { expect, test } from 'vitest';
import { renderComponent } from '~test/component';
import { getRpcRequests, setConfigResponse } from '~test/requests';
import { loadStores, passTime } from '~test/stores';
import { createTorrent } from '~test/torrents';

const removeTorrent = async ({ uncheck = false } = {}) => {
  await loadStores({ torrents: [createTorrent()] });
  const { getByLabelText, getByRole, user } = await renderComponent(
    () => import('~components/Modal/Remove/Remove.svelte'),
    { ids: [1] }
  );

  if (uncheck) await user.click(getByLabelText('Delete local data'));
  await user.click(getByRole('button', { name: 'Remove torrents' }));
  await passTime();
  return getRpcRequests().find(({ method }) => method === 'torrent_remove')
    ?.params;
};

const setConfig = (deleteData: boolean) =>
  setConfigResponse(() =>
    Response.json({ DELETE_LOCAL_DATA_BY_DEFAULT: deleteData })
  );

test('keeps the data by default', async () => {
  expect(await removeTorrent()).toEqual({ ids: [1], delete_local_data: false });
});

test('deletes the data by default when config.json says so', async () => {
  setConfig(true);
  expect(await removeTorrent()).toEqual({ ids: [1], delete_local_data: true });
});

test('the checkbox wins over the default', async () => {
  setConfig(true);
  expect(await removeTorrent({ uncheck: true })).toEqual({
    ids: [1],
    delete_local_data: false,
  });
});

test('the choice in the settings wins over config.json', async () => {
  setConfig(true);
  window.localStorage.setItem('deleteDataByDefault', 'false');
  expect(await removeTorrent()).toEqual({ ids: [1], delete_local_data: false });
});
