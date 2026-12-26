import { expect, test } from 'vitest';

const load = async () =>
  (await import('~helpers/stores/timeFormat.svelte')).timeFormat;

test.each([
  ['true', '24h'],
  ['false', '12h'],
])('moves the choice of an older version: %s', async (oldValue, format) => {
  window.localStorage.setItem('timeConfig', oldValue);

  expect((await load()).value).toBe(format);
  expect({ ...window.localStorage }).toEqual({ timeFormat: `"${format}"` });
});

test('forgets an old choice that is broken', async () => {
  window.localStorage.setItem('timeConfig', 'yes');

  expect((await load()).value).toBe('24h');
  expect({ ...window.localStorage }).toEqual({});
});

test('keeps a new choice', async () => {
  window.localStorage.setItem('timeFormat', '"auto"');

  expect((await load()).value).toBe('auto');
  expect({ ...window.localStorage }).toEqual({ timeFormat: '"auto"' });
});
