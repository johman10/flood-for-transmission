import { expect, test, vi } from 'vitest';
import { UI_COLUMN } from '~helpers/constants/columns';
import { setConfigResponse, setDutchResponse } from '~test/requests';

const ADDED = UI_COLUMN.ADDED.id;
const RATIO = UI_COLUMN.RATIO.id;

const load = async () => ({
  ...(await import('~helpers/optionHelper')),
  stores: await import('~helpers/stores'),
});

test('resets every option', async () => {
  const { resetOptions, stores } = await load();
  const { LocalStorageStore } =
    await import('~helpers/stores/localStorageStore.svelte');
  // The panel is remembered too, but isn't an option
  const options = Object.entries(stores).filter(
    ([name, store]) => store instanceof LocalStorageStore && name !== 'panel'
  );
  const resets = options.map(([name, store]) => ({
    name,
    reset: vi.spyOn(store as InstanceType<typeof LocalStorageStore>, 'reset'),
  }));
  await resetOptions();

  expect(resets.length).toBeGreaterThan(0);
  const missing = resets.filter(({ reset }) => !reset.mock.calls.length);
  expect(missing.map(({ name }) => name)).toEqual([]);
});

test('goes back to config.json, and leaves the rest of the browser alone', async () => {
  setConfigResponse(() => Response.json({ DARK_MODE: 'enabled' }));
  window.localStorage.setItem('darkMode', '"disabled"');
  window.localStorage.setItem('paths', '["/downloads"]');
  window.localStorage.setItem('panel-shown', 'false');
  window.localStorage.setItem('other-app', 'value');
  const { resetOptions, stores } = await load();
  await resetOptions();

  expect(stores.darkMode.value).toBe('enabled');
  expect(stores.paths.value).toEqual([]);
  expect(stores.panel.value).toBe(false);
  expect({ ...window.localStorage }).toEqual({
    'panel-shown': 'false',
    'other-app': 'value',
  });
});

test('sorts by the default column again, also if it was hidden before', async () => {
  setConfigResponse(() =>
    Response.json({ COLUMNS: ['Name', 'Ratio'], SORT_COLUMN: 'Ratio' })
  );
  window.localStorage.setItem(
    'ui-columns',
    JSON.stringify([{ id: ADDED, width: 100, enabled: true }])
  );
  const { resetOptions, stores } = await load();
  expect(stores.sorting.value.id).toBe(ADDED);

  await resetOptions();
  expect(stores.sorting.value.id).toBe(RATIO);
});

test('resets nothing when the default language cannot be loaded', async () => {
  setConfigResponse(() => Response.json({ LANGUAGE: 'nl' }));
  setDutchResponse(() => new Response(null, { status: 404 }));
  window.localStorage.setItem('language', '"en"');
  window.localStorage.setItem('darkMode', '"disabled"');
  const { resetOptions, stores } = await load();

  await expect(resetOptions()).rejects.toThrow('Nederlands');
  expect(stores.language.value).toBe('en');
  expect(stores.darkMode.value).toBe('disabled');

  setDutchResponse((translations) => Response.json(translations));
  await resetOptions();
  expect(stores.language.current.code).toBe('nl');
  expect({ ...window.localStorage }).toEqual({});
});
