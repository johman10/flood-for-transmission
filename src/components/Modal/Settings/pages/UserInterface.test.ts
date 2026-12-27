import { within } from '@testing-library/svelte';
import { expect, test, vi } from 'vitest';
import { UI_COLUMN } from '~helpers/constants/columns';
import { renderComponent } from '~test/component';
import { setConfigResponse, setDutchResponse } from '~test/requests';
import { loadStores, passTime } from '~test/stores';

test('hiding the sorted column goes back to the default sorting', async () => {
  const { sorting } = await loadStores();
  const defaultSorting = sorting.value;
  const { getByText, getByRole, user } = await renderComponent(
    () => import('~components/Modal/Settings/pages/UserInterface.svelte'),
    {}
  );
  sorting.set({ id: UI_COLUMN.NAME.id, direction: 'asc' });

  const column = getByText('Name').parentElement!;
  await user.click(within(column).getByLabelText('Enabled'));
  expect(sorting.value.id).toBe(UI_COLUMN.NAME.id);

  await user.click(getByRole('button', { name: 'Save settings' }));
  expect(sorting.value).toEqual(defaultSorting);
});

test('deleting data by default can be turned off again', async () => {
  setConfigResponse(() =>
    Response.json({ DELETE_LOCAL_DATA_BY_DEFAULT: true })
  );
  const { deleteDataByDefault } = await loadStores();
  const { getByLabelText, getByRole, user } = await renderComponent(
    () => import('~components/Modal/Settings/pages/UserInterface.svelte'),
    {}
  );

  await user.click(getByLabelText('Delete local data by default'));
  expect(deleteDataByDefault.value).toBe(true);

  await user.click(getByRole('button', { name: 'Save settings' }));
  expect(deleteDataByDefault.value).toBe(false);
  expect(window.localStorage.getItem('deleteDataByDefault')).toBe('false');
});

test('can make dates and times automatic', async () => {
  vi.setSystemTime(new Date(2026, 5, 1));
  vi.spyOn(navigator, 'language', 'get').mockReturnValue('en-GB');
  const { dateFormat, timeFormat } = await loadStores();
  const { getByRole, getByText, user } = await renderComponent(
    () => import('~components/Modal/Settings/pages/UserInterface.svelte'),
    {}
  );

  await user.click(getByRole('button', { name: '2026-12-31' }));
  await user.click(getByText('Automatic (31/12/2026)'));
  await user.click(getByRole('button', { name: '15:04' }));
  await user.click(getByText('Automatic (15:04)'));
  expect([dateFormat.value, timeFormat.value]).toEqual(['YYYY-MM-DD', '24h']);

  await user.click(getByRole('button', { name: 'Save settings' }));
  await passTime();
  expect([dateFormat.value, timeFormat.value]).toEqual(['auto', 'auto']);
});

test('changes the language after saving', async () => {
  const { alerts, language } = await loadStores();
  const { getByText, getByRole, queryByText, user } = await renderComponent(
    () => import('~components/Modal/Settings/pages/UserInterface.svelte'),
    {}
  );

  await user.click(getByRole('button', { name: 'English' }));
  await user.click(getByText('Nederlands'));
  expect(getByText('Dark mode')).toBeDefined();

  await user.click(getByRole('button', { name: 'Save settings' }));
  await passTime();
  expect(language.value).toBe('nl');
  expect(getByText('Donkere modus')).toBeDefined();
  // The names of the columns
  expect(getByText('Resterende tijd')).toBeDefined();
  expect(queryByText('Dark mode')).toBeNull();
  expect(alerts.list.map(({ message }) => message)).toEqual([
    'Instellingen voor de interface opgeslagen',
  ]);
});

test('saves nothing when the language cannot be loaded', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  setDutchResponse(() => Promise.reject(new TypeError('Failed to fetch')));
  const { alerts, language } = await loadStores();
  const { getByRole, getByText, user } = await renderComponent(
    () => import('~components/Modal/Settings/pages/UserInterface.svelte'),
    {}
  );

  await user.click(getByRole('button', { name: 'English' }));
  await user.click(getByText('Nederlands'));
  await user.click(getByRole('button', { name: '15:04' }));
  await user.click(getByText('03:04 p.m.'));
  await user.click(getByRole('button', { name: 'Save settings' }));
  await passTime();
  expect({ ...window.localStorage }).toEqual({});
  expect(alerts.list.map(({ message }) => message)).toEqual([
    'Failed saving user interface settings, please try again',
  ]);

  // Works without a reload when the connection is back
  setDutchResponse((translations) => Response.json(translations));
  await user.click(getByRole('button', { name: 'Save settings' }));
  await passTime();
  expect(language.current.code).toBe('nl');
  expect(Object.keys(window.localStorage).sort()).toEqual([
    'language',
    'timeFormat',
  ]);
});

test('the free space can be turned off', async () => {
  const { freeSpaces } = await loadStores();
  const { getByLabelText, getByRole, user } = await renderComponent(
    () => import('~components/Modal/Settings/pages/UserInterface.svelte'),
    {}
  );

  await user.click(getByLabelText('Show free space'));
  expect(freeSpaces.value).toBe(true);
  await user.click(getByRole('button', { name: 'Save settings' }));
  await passTime();

  expect(freeSpaces.value).toBe(false);
  expect(window.localStorage.getItem('showFreeSpace')).toBe('false');
});

test('changes the transfer totals after saving', async () => {
  const { transferTotals } = await loadStores();
  const { getByRole, getByText, user } = await renderComponent(
    () => import('~components/Modal/Settings/pages/UserInterface.svelte'),
    {}
  );

  await user.click(getByRole('button', { name: 'All time' }));
  await user.click(getByText('Current session'));
  expect(transferTotals.value).toBe('all-time');

  await user.click(getByRole('button', { name: 'Save settings' }));
  await passTime();
  expect(transferTotals.value).toBe('current-session');
});
