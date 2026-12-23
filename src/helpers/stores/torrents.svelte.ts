import Transmission from '~helpers/Transmission';
import {
  STATUSES,
  STATUS_DOWNLOADING,
  STATUS_STOPPED,
} from '~helpers/constants/statuses';
import {
  COLUMN_MAP,
  TRANSMISSION_COLUMN,
  UI_COLUMN,
} from '~helpers/constants/columns';
import type { TransmissionColumn } from '~helpers/constants/columns';
import type { Sorting } from '~helpers/configSchemas';
import { copyToClipboard } from '~helpers/copyHelper';
import {
  searchFilter,
  statusFilter,
  trackerFilter,
  labelFilter,
  priorityFilter,
} from '~helpers/filterHelper';
import { alerts } from '~helpers/stores/alerts.svelte';
import { columns } from '~helpers/stores/columns.svelte';
import { filters } from '~helpers/stores/filters.svelte';
import { sorting } from '~helpers/stores/sorting.svelte';
import { trackerStripper } from '~helpers/trackerHelper';
import type {
  AddTorrentArguments,
  JsonRpcSuccessResponse,
  Torrent,
  TorrentId,
  TorrentSetData,
  TorrentTrackerStats,
} from '~types/transmission';

const TORRENT_REQUEST_INTERVAL = 1000;
const transmission = new Transmission();

const DOWNLOADING = STATUSES.indexOf(STATUS_DOWNLOADING) as Torrent['status'];
const STOPPED = STATUSES.indexOf(STATUS_STOPPED) as Torrent['status'];

type TotalRate = {
  upload: number;
  download: number;
};

type SortValue = string | number | undefined;

const sortColumns: Record<number, readonly (keyof Torrent)[] | undefined> =
  COLUMN_MAP;

function getHighestCount(
  torrent: Torrent,
  key: 'seeder_count' | 'leecher_count'
): number {
  const trackerStats: TorrentTrackerStats[] =
    torrent[TRANSMISSION_COLUMN.TRACKER_STATS] ?? [];
  return Math.max(...trackerStats.map((stats) => stats[key] ?? -1));
}

function getSortValue(
  torrent: Torrent,
  column: keyof Torrent,
  sortingId: number
): SortValue {
  // TODO: consider some way of setting a sorting value/key per column so that this can be abstracted
  if (sortingId === UI_COLUMN.TOTAL_SEEDERS.id) {
    return getHighestCount(torrent, 'seeder_count');
  }

  if (sortingId === UI_COLUMN.TOTAL_LEECHERS.id) {
    return getHighestCount(torrent, 'leecher_count');
  }

  const value = torrent[column];
  if (value === undefined || value === null) return undefined;

  // Transmission ETA less than 0 is unknown/infinity so mimic that behaviour.
  // Reference: https://github.com/transmission/transmission/blob/3.00/libtransmission/transmission.h#L1748-L1749
  if (column === TRANSMISSION_COLUMN.ETA && Number(value) < 0) {
    return Number.MAX_SAFE_INTEGER;
  }

  if (typeof value === 'string') return value.toLowerCase();
  if (typeof value === 'object') return String(value);
  return Number(value);
}

function compareSortValues(valueA: SortValue, valueB: SortValue): number {
  if (valueA === undefined || valueB === undefined) return 0;
  if (valueA < valueB) return -1;
  if (valueA > valueB) return 1;
  return 0;
}

function sortTorrents(torrents: Torrent[], { id, direction }: Sorting) {
  const transmissionColumns = sortColumns[id];
  if (!transmissionColumns) {
    console.warn('Unrecognized sorting');
    return torrents;
  }

  return [...torrents].sort((torrentA, torrentB) => {
    for (const column of transmissionColumns) {
      const result = compareSortValues(
        getSortValue(torrentA, column, id),
        getSortValue(torrentB, column, id)
      );
      if (result) return direction === 'desc' ? -result : result;
    }
    return 0;
  });
}

class TorrentsStore {
  // The list is always replaced and never mutated, so there is no need to pay
  // for deep reactivity on every torrent.
  #state = $state.raw<Torrent[]>([]);
  #updateTorrentsTimeout: ReturnType<typeof setTimeout> | undefined;
  // Columns that are known for every torrent, not only recently active ones.
  #fetchedColumns: Set<TransmissionColumn> = new Set();

  #filtered = $derived.by(() => {
    const { search, status, label, tracker, priority } = filters.value;
    return this.#state.filter(
      (torrent) =>
        searchFilter(search, torrent) &&
        statusFilter(status, torrent) &&
        labelFilter(label, torrent) &&
        trackerFilter(tracker, torrent) &&
        priorityFilter(priority, torrent)
    );
  });

  readonly sorted: Torrent[] = $derived(
    sortTorrents(this.#filtered, sorting.value)
  );

  readonly totalRate: TotalRate = $derived.by(() => {
    const rate = { upload: 0, download: 0 };
    this.#state.forEach((torrent) => {
      rate.upload += torrent[TRANSMISSION_COLUMN.UPLOAD_RATE] ?? 0;
      rate.download += torrent[TRANSMISSION_COLUMN.DOWNLOAD_RATE] ?? 0;
    });
    return rate;
  });

  readonly labels: string[] = $derived.by(() => {
    const labels = this.#state.flatMap(
      (torrent) => torrent[TRANSMISSION_COLUMN.LABELS] ?? []
    );
    return [...new Set(labels)].sort();
  });

  readonly trackers: string[] = $derived.by(() => {
    const trackers = this.#state.flatMap((torrent) =>
      (torrent[TRANSMISSION_COLUMN.TRACKERS] ?? []).flatMap(({ announce }) =>
        announce ? trackerStripper(announce) : []
      )
    );
    return [...new Set(trackers)].sort();
  });

  constructor() {
    void this.#getAllTorrents();
  }

  get value(): Torrent[] {
    return this.#state;
  }

  set(value: Torrent[]): void {
    this.#state = value;
  }

  rename(ids: TorrentId[], path: string, name: string): void {
    this.#updateOptimistically(
      ids,
      { [TRANSMISSION_COLUMN.NAME]: name },
      transmission.renamePath(ids, path, name, true)
    );
  }

  start(ids: TorrentId[]): void {
    this.#updateOptimistically(
      ids,
      { [TRANSMISSION_COLUMN.STATUS]: DOWNLOADING },
      transmission.startTorrents(ids, true)
    );
  }

  startNow(ids: TorrentId[]): void {
    this.#updateOptimistically(
      ids,
      { [TRANSMISSION_COLUMN.STATUS]: DOWNLOADING },
      transmission.startNowTorrents(ids, true)
    );
  }

  stop(ids: TorrentId[]): void {
    this.#updateOptimistically(
      ids,
      { [TRANSMISSION_COLUMN.STATUS]: STOPPED },
      transmission.stopTorrents(ids, true)
    );
  }

  async setTorrents(ids: TorrentId[], data: TorrentSetData): Promise<void> {
    await transmission.setTorrents(ids, data);
    this.#updateTorrents(ids, data);
  }

  async setLocation(
    ids: TorrentId[],
    location: string,
    move: boolean
  ): Promise<void> {
    await transmission.setTorrentsLocation(ids, location, move, true);
    this.#updateTorrents(ids, {
      [TRANSMISSION_COLUMN.DOWNLOAD_DIR]: location,
    });
  }

  verify(ids: TorrentId[]): Promise<JsonRpcSuccessResponse | undefined> {
    return transmission.verifyTorrents(ids, true);
  }

  copyMagnetLinks(ids: TorrentId[]): Promise<void> {
    const magnetLinks = this.#state
      .filter(({ id }) => id !== undefined && ids.includes(id))
      .map((torrent) => torrent[TRANSMISSION_COLUMN.MAGNET_LINK]);

    return copyToClipboard(magnetLinks.join(', '))
      .then(() => {
        alerts.add('Magnet links copied');
      })
      .catch(() => {
        alerts.add('Magnet links copy failed', 'negative');
      });
  }

  reannounce(ids: TorrentId[]): Promise<JsonRpcSuccessResponse | undefined> {
    return transmission.reannounceTorrents(ids, true);
  }

  remove(
    ids: TorrentId[],
    deleteLocalData?: boolean
  ): Promise<JsonRpcSuccessResponse | undefined> {
    return transmission.removeTorrents({ ids, deleteLocalData }, true);
  }

  add(data: AddTorrentArguments): Promise<JsonRpcSuccessResponse | undefined> {
    return transmission.addTorrent(data, true);
  }

  #updateTorrents(ids: TorrentId[], data: Partial<Torrent>): void {
    this.#state = this.#state.map((torrent) =>
      torrent.id !== undefined && ids.includes(torrent.id)
        ? { ...torrent, ...data }
        : torrent
    );
  }

  #updateOptimistically(
    ids: TorrentId[],
    data: Partial<Torrent>,
    request: Promise<unknown>
  ): void {
    const state = this.#state;
    this.#updateTorrents(ids, data);
    request.catch(() => {
      this.#state = state;
    });
  }

  #scheduleUpdate(update: () => Promise<void>): void {
    clearTimeout(this.#updateTorrentsTimeout);
    this.#updateTorrentsTimeout = setTimeout(update, TORRENT_REQUEST_INTERVAL);
  }

  #getAllTorrents = async (): Promise<void> => {
    const requestedColumns = columns.transmissionColumns;

    try {
      const torrents = await transmission.getTorrents(
        undefined,
        [...requestedColumns],
        true
      );

      if (!torrents) {
        this.#scheduleUpdate(this.#getAllTorrents);
        return;
      }

      this.#state = torrents;
      this.#fetchedColumns = requestedColumns;
      this.#scheduleUpdate(this.#getRecentlyActiveTorrents);
    } catch (error) {
      // TODO: Error handling
      console.error(error);
      this.#scheduleUpdate(this.#getAllTorrents);
    }
  };

  #getRecentlyActiveTorrents = async (): Promise<void> => {
    const requestedColumns = columns.transmissionColumns;

    // If a column was added, fetch all to fill the column for inactive torrents too.
    if (
      [...requestedColumns].some((column) => !this.#fetchedColumns.has(column))
    ) {
      return this.#getAllTorrents();
    }

    try {
      const result = await transmission.getTorrents(
        'recently_active',
        [...requestedColumns],
        true
      );

      if (result) {
        this.#mergeTorrents(result.torrents, result.removed);
      }

      // Without a column its values go stale, so it has to be fetched again when re-added.
      this.#fetchedColumns = requestedColumns;
      this.#scheduleUpdate(this.#getRecentlyActiveTorrents);
    } catch (error) {
      // TODO: Error handling
      console.error(error);
      this.#scheduleUpdate(this.#getAllTorrents);
    }
  };

  #mergeTorrents(torrents: Torrent[], removed: number[] = []): void {
    const activeTorrents = new Map(
      torrents.map((torrent) => [torrent.id, torrent])
    );
    const currentIds = new Set(this.#state.map(({ id }) => id));

    this.#state = [
      ...this.#state.map((torrent) => {
        const activeTorrent = activeTorrents.get(torrent.id);
        return activeTorrent ? { ...torrent, ...activeTorrent } : torrent;
      }),
      ...torrents.filter(({ id }) => !currentIds.has(id)),
    ].filter(({ id }) => id === undefined || !removed.includes(id));
  }
}

export const torrents = new TorrentsStore();
