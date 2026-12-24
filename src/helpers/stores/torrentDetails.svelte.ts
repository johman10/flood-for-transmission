import { TRANSMISSION_COLUMN } from '~helpers/constants/columns';
import Transmission from '~helpers/Transmission';
import type { Updater } from 'svelte/store';
import type {
  JsonRpcSuccessResponse,
  Torrent,
  TorrentId,
  TorrentSetData,
  TorrentSetResponse,
} from '~types/transmission';

const TORRENT_REQUEST_INTERVAL = 1000;
const transmission = new Transmission();

type TorrentPriority = -2 | -1 | 0 | 1;

class TorrentDetailsStore {
  // Empty until the first response comes in.
  // Always replaced as a whole and never mutated, so deep reactivity is not needed.
  #state = $state.raw<Partial<Torrent>>({});
  #updateTorrentTimeout: ReturnType<typeof setTimeout> | undefined;
  #pollingGeneration = 0;

  get value(): Partial<Torrent> {
    return this.#state;
  }

  update(updater: Updater<Readonly<Partial<Torrent>>>): void {
    this.#state = updater(this.#state);
  }

  subscribe(torrentId: TorrentId): void {
    this.#pollingGeneration += 1;
    this.#clearPollingTimeout();
    void this.#updateTorrent(torrentId, this.#pollingGeneration);
  }

  unsubscribe(): void {
    this.#pollingGeneration += 1;
    this.#clearPollingTimeout();
    this.#state = {};
  }

  setPriority(
    torrent: Torrent,
    fileIndices: number[],
    priority: TorrentPriority
  ): void {
    const params: TorrentSetData = {};

    switch (priority) {
      case -2:
        params.files_unwanted = fileIndices;
        break;
      case -1:
        params.priority_low = fileIndices;
        params.files_wanted = fileIndices;
        break;
      case 0:
        params.priority_normal = fileIndices;
        params.files_wanted = fileIndices;
        break;
      case 1:
        params.priority_high = fileIndices;
        params.files_wanted = fileIndices;
        break;
    }

    transmission.setTorrents([torrent.id], params).catch(() => {
      this.#state = torrent;
    });

    const newTorrent = structuredClone(torrent);
    fileIndices.forEach((fileIndex) => {
      const fileStat = newTorrent.file_stats?.[fileIndex];
      if (!fileStat) return;

      fileStat.priority = priority;
      fileStat.wanted = priority !== -2;
    });
    this.#state = newTorrent;
  }

  setTrackers(torrent: Torrent, trackerList: string): void {
    transmission
      .setTorrents([torrent.id], { tracker_list: trackerList })
      .catch(() => {
        this.#state = torrent;
      });
  }

  setDetails(
    torrent: Torrent,
    data: TorrentSetData
  ): Promise<JsonRpcSuccessResponse<TorrentSetResponse> | undefined> {
    const promise = transmission.setTorrents([torrent.id], data).catch(() => {
      this.#state = torrent;
      return undefined;
    });

    this.#state = {
      ...torrent,
      ...data,
    };

    return promise;
  }

  #clearPollingTimeout(): void {
    if (!this.#updateTorrentTimeout) return;

    clearTimeout(this.#updateTorrentTimeout);
    this.#updateTorrentTimeout = undefined;
  }

  #updateTorrent = async (
    torrentId: TorrentId,
    pollingGeneration: number
  ): Promise<void> => {
    try {
      const torrents = await transmission.getTorrents(
        [torrentId],
        Object.values(TRANSMISSION_COLUMN),
        true
      );

      if (
        pollingGeneration !== this.#pollingGeneration ||
        torrents.length === 0
      ) {
        return;
      }

      this.#state = torrents[0];
    } catch (error) {
      console.error(error);
    } finally {
      if (pollingGeneration === this.#pollingGeneration) {
        this.#updateTorrentTimeout = setTimeout(
          () => void this.#updateTorrent(torrentId, pollingGeneration),
          TORRENT_REQUEST_INTERVAL
        );
      }
    }
  };
}

export const torrentDetails = new TorrentDetailsStore();
