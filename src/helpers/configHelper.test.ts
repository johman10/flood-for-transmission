import { beforeEach, expect, test, vi } from 'vitest';
import { UI_COLUMN } from '~helpers/constants/columns';
import { setConfigResponse } from '~test/requests';

beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(console, 'info').mockImplementation(() => {});
});

// The config is read on import, and every test imports it again
const loadConfig = async () => (await import('~helpers/configHelper')).default;

const loadWith = (config: unknown) => {
  setConfigResponse(() => Response.json(config));
  return loadConfig();
};

const DEFAULTS = {
  LANGUAGE: 'en',
  DARK_MODE: 'auto',
  SWITCH_COLORS: false,
  DATE_FORMAT: 'YYYY-MM-DD',
  TIME_FORMAT: '24h',
  WRAP_HEADER: false,
  COMMON_PATH: [],
  SORTING: { id: UI_COLUMN.PROGRESS_BAR.id, direction: 'desc' },
  SHOW_DISK_USAGE: true,
  SHOW_FREE_SPACE: true,
  TRANSFER_TOTALS: 'all-time',
  DELETE_LOCAL_DATA_BY_DEFAULT: false,
};

test('uses the options from config.json', async () => {
  const config = await loadWith({
    LANGUAGE: 'nl',
    DARK_MODE: 'enabled',
    SWITCH_COLORS: true,
    DATE_FORMAT: 'DD/MM/YYYY',
    TIME_FORMAT: 'auto',
    WRAP_HEADER: true,
    COMMON_PATH: ['/downloads'],
    COLUMNS: ['Name'],
    SORT_COLUMN: 'Name',
    SORT_DIRECTION: 'asc',
    SHOW_DISK_USAGE: false,
    SHOW_FREE_SPACE: false,
    TRANSFER_TOTALS: 'current-session',
    DELETE_LOCAL_DATA_BY_DEFAULT: true,
  });

  expect(config).toMatchObject({
    LANGUAGE: 'nl',
    DARK_MODE: 'enabled',
    SWITCH_COLORS: true,
    DATE_FORMAT: 'DD/MM/YYYY',
    TIME_FORMAT: 'auto',
    WRAP_HEADER: true,
    COMMON_PATH: ['/downloads'],
    SORTING: { id: UI_COLUMN.NAME.id, direction: 'asc' },
    SHOW_DISK_USAGE: false,
    SHOW_FREE_SPACE: false,
    TRANSFER_TOTALS: 'current-session',
    DELETE_LOCAL_DATA_BY_DEFAULT: true,
  });
  expect(config.COLUMNS.filter(({ enabled }) => enabled)).toHaveLength(1);
  expect(console.warn).not.toHaveBeenCalled();
});

test('uses the default of an option that is left out', async () => {
  const config = await loadWith({ DARK_MODE: 'disabled' });

  expect(config).toMatchObject({ ...DEFAULTS, DARK_MODE: 'disabled' });
  expect(console.warn).not.toHaveBeenCalled();
});

test('uses the defaults without a config.json', async () => {
  expect(await loadConfig()).toMatchObject(DEFAULTS);
  expect(console.info).toHaveBeenCalledOnce();
  expect(console.error).not.toHaveBeenCalled();
});

test('uses the defaults when the request fails', async () => {
  setConfigResponse(() => Promise.reject(new TypeError('Failed to fetch')));

  expect(await loadConfig()).toMatchObject(DEFAULTS);
  expect(console.error).toHaveBeenCalledOnce();
});

test('uses the defaults when config.json is not valid JSON', async () => {
  setConfigResponse(() => new Response('{ "DARK_MODE": '));

  expect(await loadConfig()).toMatchObject(DEFAULTS);
  expect(console.error).toHaveBeenCalledOnce();
});

test.each([[[]], [null], ['text']])(
  'uses the defaults when config.json is not an object: %j',
  async (config) => {
    expect(await loadWith(config)).toMatchObject(DEFAULTS);
    expect(console.warn).toHaveBeenCalledOnce();
  }
);

test.each([
  ['LANGUAGE', 'xx'],
  // Only the exact codes
  ['LANGUAGE', 'NL'],
  ['LANGUAGE', 'nl-NL'],
  ['LANGUAGE', 'auto'],
  ['DARK_MODE', true],
  ['SWITCH_COLORS', 'true'],
  ['DATE_FORMAT', 'D MMM YYYY'],
  ['DATE_FORMAT', 'dd-mm-yyyy'],
  ['TIME_FORMAT', true],
  ['TIME_FORMAT', '24H'],
  ['NOTATION_24H', 'false'],
  ['WRAP_HEADER', null],
  ['COMMON_PATH', '/downloads'],
  ['COMMON_PATH', ['/downloads', 1]],
  ['COLUMNS', 'Name'],
  ['SORT_COLUMN', 'Unknown'],
  ['SORT_DIRECTION', 'up'],
  ['SHOW_DISK_USAGE', 'no'],
  ['SHOW_FREE_SPACE', 'no'],
  ['TRANSFER_TOTALS', 'session'],
  ['DELETE_LOCAL_DATA_BY_DEFAULT', 'true'],
])('uses the default of %s when it is %j', async (name, value) => {
  const config = await loadWith({ [name]: value });

  expect(config).toMatchObject(DEFAULTS);
  expect(config.COLUMNS.filter(({ enabled }) => enabled)).toHaveLength(10);
  expect(console.warn).toHaveBeenCalledOnce();
  expect(console.warn).toHaveBeenCalledWith(expect.stringContaining(name));
});

test.each([
  [{ NOTATION_24H: true }, '24h'],
  [{ NOTATION_24H: false }, '12h'],
  [{ NOTATION_24H: false, TIME_FORMAT: 'auto' }, 'auto'],
])('still supports the old name of TIME_FORMAT: %j', async (config, format) => {
  expect((await loadWith(config)).TIME_FORMAT).toBe(format);
  expect(console.warn).toHaveBeenCalledOnce();
  expect(console.warn).toHaveBeenCalledWith(
    'NOTATION_24H in config.json is replaced by TIME_FORMAT'
  );
});

test('warns about an unknown option', async () => {
  await loadWith({ DARKMODE: 'enabled' });

  expect(console.warn).toHaveBeenCalledOnce();
  expect(console.warn).toHaveBeenCalledWith(
    expect.stringContaining('DARKMODE')
  );
});
