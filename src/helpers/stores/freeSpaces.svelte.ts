import { SvelteMap } from 'svelte/reactivity';
import { isBoolean } from '~helpers/checkHelper';
import config from '~helpers/configHelper';
import { FREE_SPACE_MAX_AGE } from '~helpers/constants/freeSpace';
import {
  ifValid,
  LocalStorageStore,
} from '~helpers/stores/localStorageStore.svelte';
import Transmission from '~helpers/Transmission';
import type { FreeSpace } from '~types/transmission';

type Entry = {
  // Null when the last request failed
  space: FreeSpace | null;
  loadedAt: number;
};

const transmission = new Transmission();

// The value is the option to show the free space of a destination. The disk usage
// has its own option.
class FreeSpacesStore extends LocalStorageStore<boolean> {
  #entries = new SvelteMap<string, Entry>();

  constructor() {
    super('showFreeSpace', config.SHOW_FREE_SPACE, ifValid(isBoolean));
  }

  // The last known free space, however old it is. Undefined until it's loaded.
  get(path: string): FreeSpace | null | undefined {
    return this.#entries.get(path)?.space;
  }

  // Leaves out what is too old to rely on
  getRecent(path: string): FreeSpace | undefined {
    const entry = this.#entries.get(path);
    if (!entry?.space) return;
    const age = Date.now() - entry.loadedAt;
    return age < FREE_SPACE_MAX_AGE ? entry.space : undefined;
  }

  async load(path: string): Promise<void> {
    let space: FreeSpace | null = null;
    try {
      space = await transmission.getFreeSpace(path);
    } catch (error) {
      console.error(error);
    }
    this.#entries.set(path, { space, loadedAt: Date.now() });
  }
}

export const freeSpaces = new FreeSpacesStore();
