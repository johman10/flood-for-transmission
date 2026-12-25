import { expect, test } from 'vitest';
import { setConfigResponse } from '~test/requests';

const load = async () => (await import('~helpers/stores/paths.svelte')).paths;

test('leaves out empty and duplicate paths', async () => {
  const paths = await load();
  paths.set(['/a', '', '/b', '/a']);

  expect(paths.value).toEqual(['/a', '/b']);
  expect(window.localStorage.getItem('paths')).toBe('["/a","/b"]');
});

test.each([
  [['/a', '', '/a'], ['/a']],
  [[], []],
  [['/a', 1], ['/config']],
  ['/a', ['/config']],
  [{}, ['/config']],
])('starts with %j in the browser as %j', async (stored, value) => {
  setConfigResponse(() => Response.json({ COMMON_PATH: ['/config', ''] }));
  window.localStorage.setItem('paths', JSON.stringify(stored));

  expect((await load()).value).toEqual(value);
});
