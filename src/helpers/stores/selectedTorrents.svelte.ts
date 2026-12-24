import { torrents } from '~helpers/stores/torrents.svelte';
import type { TorrentId } from '~types/transmission';

class SelectedTorrentsStore {
  // Always replaced as a whole and never mutated, so deep reactivity is not needed.
  // Can include torrents that aren't in the list (anymore).
  #state = $state.raw<ReadonlySet<TorrentId>>(new Set());
  // Where a range starts
  #anchor: TorrentId | undefined;

  // Only the visible torrents, so that nothing happens to a torrent without the
  // user seeing that it's selected
  readonly value: ReadonlySet<TorrentId> = $derived.by(() => {
    if (!this.#state.size) return this.#state;

    const visibleIds = torrents.sorted.map(({ id }) => id);
    return new Set(visibleIds.filter((id) => this.#state.has(id)));
  });

  set(ids: Iterable<TorrentId>): void {
    this.#state = new Set(ids);
  }

  clear(): void {
    this.set([]);
    this.#anchor = undefined;
  }

  select(id: TorrentId): void {
    this.set([id]);
    this.#anchor = id;
  }

  toggle(id: TorrentId): void {
    const ids = [...this.#state];
    this.set(
      this.#state.has(id)
        ? ids.filter((selectedId) => selectedId !== id)
        : [...ids, id]
    );
    this.#anchor = id;
  }

  // Selects everything from the last selected or toggled torrent up to this one
  selectRange(id: TorrentId, { keepSelection = false } = {}): void {
    const ids: TorrentId[] = torrents.sorted.map((torrent) => torrent.id);
    // The torrent where the range should start can be gone from the list
    if (this.#anchor === undefined || !ids.includes(this.#anchor)) {
      this.#anchor = id;
    }

    const indexes = [ids.indexOf(this.#anchor), ids.indexOf(id)];
    const range = ids.slice(Math.min(...indexes), Math.max(...indexes) + 1);
    this.set(keepSelection ? [...this.#state, ...range] : range);
  }
}

export const selectedTorrents = new SelectedTorrentsStore();
