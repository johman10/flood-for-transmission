import { expect, test, vi } from 'vitest';
import { setConfigResponse } from '~test/requests';

// Returns a function that changes the preference of the browser
const fakePreference = (matches: boolean) => {
  let listener: ((event: { matches: boolean }) => void) | undefined;
  vi.stubGlobal('matchMedia', () => ({
    matches,
    addEventListener: (_: string, callback: typeof listener) => {
      listener = callback;
    },
  }));
  return (newMatches: boolean) => listener?.({ matches: newMatches });
};

const load = async () =>
  (await import('~helpers/stores/darkMode.svelte')).darkMode;

test.each([true, false])(
  'auto follows the browser, which starts with %s',
  async (matches) => {
    const changePreference = fakePreference(matches);
    const darkMode = await load();
    expect(darkMode.value).toBe('auto');
    expect(darkMode.isEnabled).toBe(matches);

    changePreference(!matches);
    expect(darkMode.isEnabled).toBe(!matches);
  }
);

test.each([
  ['enabled', true],
  ['disabled', false],
] as const)('%s ignores the browser', async (value, isEnabled) => {
  const changePreference = fakePreference(isEnabled);
  const darkMode = await load();
  darkMode.set(value);
  changePreference(!isEnabled);

  expect(darkMode.isEnabled).toBe(isEnabled);
});

test.each([
  ['"enabled"', 'enabled'],
  // Older versions stored it without quotes
  ['enabled', 'enabled'],
  ['"dark"', 'disabled'],
  ['true', 'disabled'],
])('starts with %s in the browser as %s', async (stored, value) => {
  setConfigResponse(() => Response.json({ DARK_MODE: 'disabled' }));
  window.localStorage.setItem('darkMode', stored);

  expect((await load()).value).toBe(value);
});
