import { describe, expect, test } from 'vitest';
import { isBoolean, isString } from '~helpers/checkHelper';
import {
  ifValid,
  LocalStorageStore,
} from '~helpers/stores/localStorageStore.svelte';

const KEY = 'key';
const getStored = () => window.localStorage.getItem(KEY);
const createStore = () => new LocalStorageStore(KEY, true, ifValid(isBoolean));

describe('the first value', () => {
  test('comes from the browser when it is valid', () => {
    window.localStorage.setItem(KEY, 'false');

    expect(createStore().value).toBe(false);
  });

  test.each([null, '', '{', 'null', '"false"', '0'])(
    'is the default when %j is stored',
    (stored) => {
      if (stored !== null) window.localStorage.setItem(KEY, stored);

      expect(createStore().value).toBe(true);
      expect(getStored()).toBe(stored);
    }
  );

  test('can be text without quotes, as older versions stored it', () => {
    window.localStorage.setItem(KEY, 'enabled');
    const store = new LocalStorageStore(KEY, 'auto', ifValid(isString));

    expect(store.value).toBe('enabled');
  });
});

describe('set', () => {
  test('stores a value that changed', () => {
    const store = createStore();
    store.update((value) => !value);

    expect(store.value).toBe(false);
    expect(getStored()).toBe('false');
  });

  test('does not store a value that stays the same', () => {
    const store = new LocalStorageStore(KEY, { a: [1] }, () => undefined);
    store.set({ a: [1] });

    expect(getStored()).toBeNull();
  });

  test('is not affected by later changes to the value', () => {
    const store = new LocalStorageStore(KEY, { a: 1 }, () => undefined);
    const value = { a: 2 };
    store.set(value);
    value.a = 3;

    expect(store.value).toEqual({ a: 2 });
    store.set(value);
    expect(store.value).toEqual({ a: 3 });
  });
});

test('reset goes back to the default and forgets the stored value', () => {
  window.localStorage.setItem(KEY, 'false');
  const store = createStore();
  store.reset();

  expect(store.value).toBe(true);
  expect(getStored()).toBeNull();
});
