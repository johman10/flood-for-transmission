import { afterEach, beforeEach, expect, vi } from 'vitest';
import {
  fakeFetch,
  getUnexpectedRequests,
  resetRequests,
} from '~test/requests';

// Stores send requests and start polling on import. This also runs right away,
// for the modules that a test file imports at the top.
function isolate(): void {
  vi.useFakeTimers();
  vi.stubGlobal('fetch', fakeFetch);
  // Not available in jsdom
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}

isolate();

beforeEach(() => {
  // A dynamic import in a test gets new stores and reads config.json again
  vi.resetModules();
  window.localStorage.clear();
  resetRequests();
  isolate();
});

afterEach(() => {
  // Stops the polling of this test
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  expect(getUnexpectedRequests()).toEqual([]);
});
