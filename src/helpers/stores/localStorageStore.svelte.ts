import type { Check } from '~helpers/checkHelper';

// Returns undefined when the stored value can't be used
type Read<T> = (storedValue: unknown) => T | undefined;

export const ifValid =
  <T>(check: Check<T>): Read<T> =>
  (value) =>
    check(value) ? value : undefined;

const getStoredValue = (storageKey: string): unknown => {
  const storedValue = window.localStorage.getItem(storageKey);
  if (storedValue === null) return undefined;

  try {
    return JSON.parse(storedValue);
  } catch {
    // Older versions stored text without quotes
    return storedValue;
  }
};

export class LocalStorageStore<T> {
  // Always replaced as a whole and never mutated, so deep reactivity is not
  // needed.
  #state: T;
  #storageKey: string;
  #defaultValue: T;

  constructor(storageKey: string, defaultValue: T, read: Read<T>) {
    this.#storageKey = storageKey;
    this.#defaultValue = defaultValue;
    this.#state = $state.raw(read(getStoredValue(storageKey)) ?? defaultValue);
  }

  get value(): T {
    return this.#state;
  }

  set(value: T): void {
    const serializedValue = JSON.stringify(value);
    // Only store what is changed, everything else keeps following config.json
    if (serializedValue === JSON.stringify(this.#state)) return;

    window.localStorage.setItem(this.#storageKey, serializedValue);
    // A copy, because a form can keep changing the value it passed
    const copy: unknown = $state.snapshot(value);
    this.#state = copy as T;
  }

  update(updater: (value: T) => T): void {
    this.set(updater(this.#state));
  }

  // Forgets the stored value. Storing the default instead would ignore later
  // changes to config.json.
  reset(defaultValue: T = this.#defaultValue): void {
    window.localStorage.removeItem(this.#storageKey);
    this.#state = defaultValue;
  }
}
