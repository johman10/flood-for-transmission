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
  #state = $state<Torrent>({});
  #updateTorrentTimeout: ReturnType<typeof setTimeout> | undefined;
  #pollingGeneration = 0;

  get value(): Torrent {
    return this.#state;
  }

  update(updater: Updater<Torrent>): void {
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
    fileIndices: string[],
    priority: TorrentPriority
  ): void {
    const fileIndicesInt = fileIndices.map((fileIndex) => parseInt(fileIndex));
    const params: TorrentSetData = {};

    switch (priority) {
      case -2:
        params.files_unwanted = fileIndicesInt;
        break;
      case -1:
        params.priority_low = fileIndicesInt;
        params.files_wanted = fileIndicesInt;
        break;
      case 0:
        params.priority_normal = fileIndicesInt;
        params.files_wanted = fileIndicesInt;
        break;
      case 1:
        params.priority_high = fileIndicesInt;
        params.files_wanted = fileIndicesInt;
        break;
    }

    if (torrent.id !== undefined) {
      transmission.setTorrents([torrent.id], params).catch(() => {
        this.#state = { ...torrent, loaded: true };
      });
    }

    const newTorrent = $state.snapshot(torrent);
    fileIndices.forEach((fileIndex) => {
      const fileStat = newTorrent.file_stats?.[Number(fileIndex)];
      if (!fileStat) return;

      fileStat.priority = priority;
      fileStat.wanted = priority !== -2;
    });
    this.#state = { ...newTorrent, loaded: true };
  }

  setTrackers(torrent: Torrent, trackerList: string): void {
    if (torrent.id === undefined) return;

    transmission
      .setTorrents([torrent.id], { tracker_list: trackerList })
      .catch(() => {
        this.#state = { ...torrent, loaded: true };
      });
  }

  setDetails(
    torrent: Torrent,
    data: TorrentSetData
  ): Promise<JsonRpcSuccessResponse<TorrentSetResponse> | undefined> {
    const promise =
      torrent.id === undefined
        ? Promise.resolve(undefined)
        : transmission.setTorrents([torrent.id], data).catch(() => {
            this.#state = { ...torrent, loaded: true };
            return undefined;
          });

    this.#state = {
      ...$state.snapshot(torrent),
      ...data,
      loaded: true,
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
        !Array.isArray(torrents) ||
        torrents.length === 0
      ) {
        return;
      }

      const torrent = torrents[0];
      this.#state = {
        ...torrent,
        files: (torrent.files ?? []).map((file, index) => ({
          ...file,
          index: index.toString(),
        })),
        loaded: true,
      };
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
