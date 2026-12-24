import { TRANSMISSION_COLUMN } from '~helpers/constants/columns';
import Transmission from '~helpers/Transmission';
import type { Updater } from 'svelte/store';
import type {
  JsonRpcSuccessResponse,
  Priority,
  Torrent,
  TorrentFileStats,
  TorrentId,
  TorrentSetData,
  TorrentSetResponse,
} from '~types/transmission';

const TORRENT_REQUEST_INTERVAL = 1000;
const transmission = new Transmission();

const PRIORITY_FIELDS = {
  [-1]: 'priority_low',
  0: 'priority_normal',
  1: 'priority_high',
} as const satisfies Record<Priority, keyof TorrentSetData>;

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

  setFilePriority(
    torrent: Torrent,
    fileIndices: number[],
    priority: Priority
  ): void {
    // Setting a priority also makes unwanted files wanted again
    this.#updateFiles(
      torrent,
      fileIndices,
      { [PRIORITY_FIELDS[priority]]: fileIndices, files_wanted: fileIndices },
      { priority, wanted: true }
    );
  }

  setFilesUnwanted(torrent: Torrent, fileIndices: number[]): void {
    this.#updateFiles(
      torrent,
      fileIndices,
      { files_unwanted: fileIndices },
      { wanted: false }
    );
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

  #updateFiles(
    torrent: Torrent,
    fileIndices: number[],
    params: TorrentSetData,
    fileStats: Partial<TorrentFileStats>
  ): void {
    transmission.setTorrents([torrent.id], params).catch(() => {
      this.#state = torrent;
    });

    this.#state = {
      ...torrent,
      file_stats: torrent.file_stats?.map((currentStats, index) =>
        fileIndices.includes(index)
          ? { ...currentStats, ...fileStats }
          : currentStats
      ),
    };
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
