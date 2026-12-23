import { SvelteSet } from 'svelte/reactivity';
import type { TorrentId } from '~types/transmission';

class SelectedTorrentsStore {
  #state = $state<SvelteSet<TorrentId>>(new SvelteSet());

  get value(): SvelteSet<TorrentId> {
    return this.#state;
  }

  set(value: Iterable<TorrentId>): void {
    this.#state = new SvelteSet(value);
  }

  add(ids: Iterable<TorrentId>): void {
    for (const id of ids) {
      this.#state.add(id);
    }
  }

  remove(id: TorrentId): void {
    this.#state.delete(id);
  }

  clear(): void {
    this.#state.clear();
  }
}

export const selectedTorrents = new SelectedTorrentsStore();
