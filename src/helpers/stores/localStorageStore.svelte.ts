import { z } from 'zod';
import type { Updater } from 'svelte/store';

export abstract class LocalStorageStore<Schema extends z.ZodDefault> {
  #state: z.output<Schema>;
  #storageKey: string;
  #schema: z.ZodType<z.output<Schema>>;

  protected constructor(storageKey: string, schema: Schema) {
    this.#storageKey = storageKey;
    this.#schema = schema.catch(schema.parse(undefined));
    this.#state = $state(this.getStoredValue());
  }

  get value(): z.output<Schema> {
    return this.#state;
  }

  set(value: unknown): void {
    const nextValue = this.#schema.parse(value);
    const serializedValue = JSON.stringify(nextValue);
    // Only store what is changed, everything else keeps following config.json
    if (serializedValue === JSON.stringify(this.#state)) return;

    window.localStorage.setItem(this.#storageKey, serializedValue);
    this.#state = nextValue;
  }

  update(updater: Updater<z.output<Schema>>): void {
    this.set(updater(this.#state));
  }

  private getStoredValue(): z.output<Schema> {
    try {
      const storedValue = window.localStorage.getItem(this.#storageKey);
      return this.#schema.parse(
        storedValue === null ? undefined : JSON.parse(storedValue)
      );
    } catch {
      return this.#schema.parse(undefined);
    }
  }
}
