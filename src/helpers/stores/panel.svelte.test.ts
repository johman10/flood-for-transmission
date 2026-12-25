import { expect, test, vi } from 'vitest';

const load = async () => (await import('~helpers/stores/panel.svelte')).panel;

test.each([
  [550, false],
  [551, true],
])('in a window of %d pixels, shown is %s', async (width, shown) => {
  vi.stubGlobal('outerWidth', width);

  expect((await load()).value).toBe(shown);
});

test('can be toggled and closed', async () => {
  window.localStorage.setItem('panel-shown', 'false');
  const panel = await load();
  panel.toggle();
  expect(panel.value).toBe(true);

  panel.close();
  panel.close();
  expect(panel.value).toBe(false);
});
