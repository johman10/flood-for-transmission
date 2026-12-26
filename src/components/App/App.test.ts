import { within } from '@testing-library/svelte';
import { expect, test, vi } from 'vitest';
import { UI_COLUMN } from '~helpers/constants/columns';
import { renderComponent } from '~test/component';
import {
  getRpcRequests,
  holdRpcResponse,
  setConfigResponse,
  setRpcResponse,
} from '~test/requests';
import { loadStores, passTime } from '~test/stores';
import { createDetailedTorrent, createTorrent } from '~test/torrents';
import { setTorrents } from '~test/transmission';
import type { SessionData, Torrent } from '~types/transmission';

const POLL_INTERVAL = 1000;
const DOUBLE_CLICK_DURATION = 500;
const STOPPED = 0;

const UBUNTU = createTorrent({ id: 1, name: 'Ubuntu' });
const DEBIAN = createTorrent({ id: 2, name: 'Debian', status: STOPPED });
const FEDORA = createTorrent({ id: 3, name: 'Fedora' });

const SESSION: SessionData = {
  alt_speed_down: 50,
  alt_speed_enabled: false,
  alt_speed_time_begin: 540,
  alt_speed_time_day: 127,
  alt_speed_time_enabled: false,
  alt_speed_time_end: 1020,
  alt_speed_up: 50,
  download_dir: '/downloads',
  speed_limit_down: 100,
  speed_limit_down_enabled: false,
  speed_limit_up: 100,
  speed_limit_up_enabled: false,
  start_added_torrents: true,
};

const ERROR_RESPONSE = () => new Response(null, { status: 500 });

const mockConsoleError = () =>
  vi.spyOn(console, 'error').mockImplementation(() => {});

const getParams = (method: string) =>
  getRpcRequests()
    .filter((request) => request.method === method)
    .map(({ params }) => params);

const getName = (row: HTMLElement) =>
  row.querySelector('td')?.textContent.trim();

const openApp = async (torrents: Torrent[] = []) => {
  await loadStores({ torrents, session: SESSION });
  const app = await renderComponent(() => import('~components/App'), {});
  await passTime();

  const get = (selector: string, index = 0) =>
    app.container.querySelectorAll<HTMLElement>(selector)[index];

  return {
    ...app,
    getNames: () => app.getAllByRole('row').slice(1).map(getName),
    getSelectedNames: () =>
      app.queryAllByRole('row', { selected: true }).map(getName),
    getWindow: () => within(get('.modal')),
    // These don't have a name yet
    controls: {
      selectAll: () => get('nav .button', 1),
      add: () => get('nav .button', 4),
      remove: () => get('nav .button', 5),
      settings: () => get('.actions > .icon'),
    },
  };
};

const addByUrl = async (
  { user, controls, getWindow }: Awaited<ReturnType<typeof openApp>>,
  url: string
) => {
  await user.click(controls.add());
  await passTime();
  await user.type(getWindow().getByLabelText('Torrents'), url);
  await user.click(getWindow().getByRole('button', { name: 'Add Torrent' }));
  await passTime();
};

test('lists the torrents and keeps the list up to date', async () => {
  const { getNames } = await openApp([UBUNTU, DEBIAN]);
  expect(getNames()).toEqual(['Ubuntu', 'Debian']);

  setTorrents([UBUNTU, FEDORA]);
  await passTime(POLL_INTERVAL);
  expect(getNames()).toEqual(['Ubuntu', 'Fedora']);
});

test('is in the language of config.json, with English names for its columns', async () => {
  setConfigResponse(() =>
    Response.json({ LANGUAGE: 'nl', COLUMNS: ['Name', 'Ratio'] })
  );
  const { getAllByRole, getByText } = await openApp([UBUNTU]);

  expect(
    getAllByRole('columnheader').map((header) => header.textContent.trim())
  ).toEqual(['Naam', 'Ratio']);
  expect(getByText('Gestopt')).toBeDefined();
  expect(document.documentElement.lang).toBe('nl');
});

test('uses the widths of the columns for the whole list', async () => {
  setConfigResponse(() =>
    Response.json({
      COLUMNS: [
        { label: 'Name', width: 200 },
        { label: 'Hash', width: 90, enabled: false },
        { label: 'Ratio', width: 80 },
      ],
    })
  );
  const { getByRole } = await openApp([UBUNTU]);
  const getWidths = () =>
    getByRole('table').style.getPropertyValue('--column-widths');
  expect(getWidths()).toBe('200px 80px');

  const { columns } = await import('~helpers/stores');
  columns.setWidth(UI_COLUMN.RATIO.id, 120);
  await passTime();
  expect(getWidths()).toBe('200px 120px');
});

test('filters by name and by status', async () => {
  const { getNames, getByPlaceholderText, getByText, user } = await openApp([
    UBUNTU,
    DEBIAN,
    FEDORA,
  ]);
  const search = getByPlaceholderText('Search torrents');

  await user.type(search, 'EB');
  expect(getNames()).toEqual(['Debian']);

  await user.clear(search);
  expect(getNames()).toEqual(['Ubuntu', 'Debian', 'Fedora']);

  await user.click(getByText('Stopped'));
  expect(getNames()).toEqual(['Debian']);

  await user.type(search, 'ubuntu');
  expect(getNames()).toEqual([]);
});

test('adds a torrent by URL', async () => {
  const url = 'https://example.com/fedora.torrent';
  const app = await openApp([UBUNTU]);

  await addByUrl(app, url);
  expect(app.getByText('Successfully added 1 torrent')).toBeDefined();
  expect(getParams('torrent_add')).toEqual([
    { filename: url, paused: false, download_dir: '/downloads' },
  ]);

  await passTime(POLL_INTERVAL);
  expect(app.getNames()).toEqual(['Ubuntu', url]);
});

test('tells that an added torrent already exists', async () => {
  const url = 'https://example.com/fedora.torrent';
  const app = await openApp([createTorrent({ name: url })]);

  await addByUrl(app, url);
  expect(app.getByText('The uploaded torrent already exists')).toBeDefined();

  await passTime(POLL_INTERVAL);
  expect(app.getNames()).toEqual([url]);
});

test('keeps the URL when adding a torrent fails', async () => {
  mockConsoleError();
  const url = 'https://example.com/fedora.torrent';
  const app = await openApp([UBUNTU]);
  setRpcResponse('torrent_add', ERROR_RESPONSE);

  await addByUrl(app, url);
  expect(
    app.getByText('Failed to add 1 torrent, please try again')
  ).toBeDefined();
  expect(app.getWindow().getByDisplayValue(url)).toBeDefined();

  await passTime(POLL_INTERVAL);
  expect(app.getNames()).toEqual(['Ubuntu']);
});

test('opens the window to add the torrent in the address', async () => {
  history.replaceState(null, '', '/?addtorrent=magnet:?xt=urn:btih:1&other=1');
  const { getWindow } = await openApp();

  expect(getWindow().getByDisplayValue('magnet:?xt=urn:btih:1')).toBeDefined();
  // Doesn't open again after a reload
  expect(window.location.search).toBe('?other=1');
});

test('shows which torrents are selected', async () => {
  const { controls, getSelectedNames, getByText, user } = await openApp([
    UBUNTU,
    DEBIAN,
    FEDORA,
  ]);
  expect(getSelectedNames()).toEqual([]);

  await user.click(getByText('Ubuntu'));
  expect(getSelectedNames()).toEqual(['Ubuntu']);

  await user.click(getByText('Debian'));
  expect(getSelectedNames()).toEqual(['Debian']);

  await user.click(controls.selectAll());
  expect(getSelectedNames()).toEqual(['Ubuntu', 'Debian', 'Fedora']);

  // The first click leaves only this one selected, the second one none
  await user.click(getByText('Fedora'));
  expect(getSelectedNames()).toEqual(['Fedora']);
  await passTime(DOUBLE_CLICK_DURATION);
  await user.click(getByText('Fedora'));
  expect(getSelectedNames()).toEqual([]);
});

test('removes the selected torrent after a confirmation', async () => {
  const { controls, getByText, getNames, getWindow, user } = await openApp([
    UBUNTU,
    DEBIAN,
  ]);

  await user.click(getByText('Ubuntu'));
  await user.click(controls.remove());
  expect(
    getWindow().getByText('Are you sure you want to remove 1 torrent?')
  ).toBeDefined();
  expect(getParams('torrent_remove')).toEqual([]);

  await user.click(getWindow().getByLabelText('Delete local data'));
  await user.click(
    getWindow().getByRole('button', { name: 'Remove torrents' })
  );
  await passTime(POLL_INTERVAL);
  expect(getParams('torrent_remove')).toEqual([
    { ids: [1], delete_local_data: true },
  ]);
  expect(getByText('Successfully removed 1 torrent')).toBeDefined();
  expect(getNames()).toEqual(['Debian']);
});

test('stops all the selected torrents with the context menu', async () => {
  const { controls, getByText, getNames, user } = await openApp([
    UBUNTU,
    FEDORA,
  ]);

  await user.click(controls.selectAll());
  await user.pointer({ keys: '[MouseRight]', target: getByText('Ubuntu') });
  await user.click(getByText('Stop'));
  await passTime(POLL_INTERVAL);

  expect(getParams('torrent_stop')).toEqual([{ ids: [1, 3] }]);
  await user.click(getByText('Stopped'));
  expect(getNames()).toEqual(['Ubuntu', 'Fedora']);
});

test('changes a torrent in the details window', async () => {
  const { getByText, getWindow, user } = await openApp([
    createDetailedTorrent({ name: 'Ubuntu' }),
  ]);

  await user.dblClick(getByText('Ubuntu'));
  await passTime();
  await user.click(getWindow().getByRole('button', { name: 'Normal' }));
  await user.click(getWindow().getByLabelText('Download limit (kB/s)'));
  await user.click(getWindow().getByRole('button', { name: 'Save config' }));
  await passTime(POLL_INTERVAL);

  expect(getParams('torrent_set')).toEqual([
    { ids: [1], bandwidth_priority: 1 },
    { ids: [1], download_limited: true },
  ]);
  expect(getByText('Successfully saved torrent config')).toBeDefined();
  expect(getWindow().getByRole('button', { name: 'High' })).toBeDefined();
});

test('undoes a change in the details window when it fails', async () => {
  mockConsoleError();
  const { getByText, getWindow, user } = await openApp([
    createDetailedTorrent({ name: 'Ubuntu' }),
  ]);
  const answer = holdRpcResponse('torrent_set');

  await user.dblClick(getByText('Ubuntu'));
  await passTime();
  await user.click(getWindow().getByRole('button', { name: 'Normal' }));
  expect(getWindow().getByRole('button', { name: 'High' })).toBeDefined();

  // Without a connection, an update can't undo it either
  setRpcResponse('torrent_get', ERROR_RESPONSE);
  answer(ERROR_RESPONSE());
  await passTime();
  expect(getWindow().getByRole('button', { name: 'Normal' })).toBeDefined();
});

test('saves a setting of Transmission', async () => {
  const { controls, getByText, getWindow, user } = await openApp();

  await user.click(controls.settings());
  await user.click(getWindow().getByText('Speed'));
  await passTime();
  await user.click(getWindow().getByLabelText('Alternative speeds enabled'));
  await user.click(getWindow().getByRole('button', { name: 'Save settings' }));
  await passTime();

  expect(getParams('session_set')).toEqual([{ alt_speed_enabled: true }]);
  expect(getByText('Successfully saved speed settings')).toBeDefined();
});

test('stores a setting of the interface in the browser', async () => {
  const { controls, getByText, getWindow, user } = await openApp();

  await user.click(controls.settings());
  await user.click(getWindow().getByText('User Interface'));
  await user.click(getWindow().getByLabelText('Switch speed colors'));
  await user.click(getWindow().getByRole('button', { name: 'Save settings' }));
  await passTime();

  expect(getByText('Successfully saved user interface settings')).toBeDefined();
  expect(localStorage.getItem('switchSpeedColors')).toBe('true');
  expect(getParams('session_set')).toEqual([]);
});

test('resets the settings of the interface after a confirmation', async () => {
  localStorage.setItem('switchSpeedColors', 'true');
  const { container, controls, getByText, getWindow, queryByText, user } =
    await openApp();
  const main = container.querySelector('main')!;

  await user.click(controls.settings());
  await user.click(getWindow().getByText('User Interface'));
  await user.click(
    getWindow().getByRole('button', { name: 'Reset to defaults' })
  );
  expect(getWindow().getByText(/for this browser/)).toBeDefined();
  expect(main.classList).toContain('switch-speed-colors');

  await user.click(getWindow().getByRole('button', { name: 'Reset settings' }));
  await passTime();
  expect(main.classList).not.toContain('switch-speed-colors');
  expect(localStorage.getItem('switchSpeedColors')).toBeNull();
  expect(getByText('Successfully reset the interface settings')).toBeDefined();
  expect(queryByText('Reset interface settings')).toBeNull();
});

test('shows a message instead of the list for an old Transmission', async () => {
  mockConsoleError();
  // The answer of a version without JSON-RPC
  setRpcResponse('torrent_get', () =>
    Response.json({ result: 'method name not recognized' })
  );
  const { getByText, queryByRole } = await openApp([UBUNTU]);

  expect(
    getByText("Your version of Transmission isn't supported")
  ).toBeDefined();
  expect(queryByRole('table')).toBeNull();
});
