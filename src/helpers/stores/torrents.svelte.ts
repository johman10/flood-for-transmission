import Transmission, { UnsupportedVersionError } from '~helpers/Transmission';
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
import type { Sorting } from '~types/config';
import { undoChange } from '~helpers/changeHelper';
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
import { OptimisticStore } from '~helpers/stores/optimisticStore.svelte';
import { sorting } from '~helpers/stores/sorting.svelte';
import { getHighestPeerCount, trackerStripper } from '~helpers/trackerHelper';
import { RATIO_INFINITE } from '~helpers/ratioHelper';
import type {
  AddTorrentArguments,
  JsonRpcSuccessResponse,
  Priority,
  Torrent,
  TorrentAddResponse,
  TorrentGetResponse,
  TorrentId,
  TorrentSetData,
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

function getSortValue(
  torrent: Torrent,
  column: keyof Torrent,
  sortingId: number
): SortValue {
  // TODO: consider some way of setting a sorting value/key per column so that this can be abstracted
  if (sortingId === UI_COLUMN.TOTAL_SEEDERS.id) {
    return (
      getHighestPeerCount(
        torrent[TRANSMISSION_COLUMN.TRACKER_STATS],
        'seeder_count'
      ) ?? -1
    );
  }

  if (sortingId === UI_COLUMN.TOTAL_LEECHERS.id) {
    return (
      getHighestPeerCount(
        torrent[TRANSMISSION_COLUMN.TRACKER_STATS],
        'leecher_count'
      ) ?? -1
    );
  }

  const value = torrent[column];
  if (value === undefined || value === null) return undefined;

  // Transmission ETA less than 0 is unknown/infinity so mimic that behaviour.
  // Reference: https://github.com/transmission/transmission/blob/3.00/libtransmission/transmission.h#L1748-L1749
  if (column === TRANSMISSION_COLUMN.ETA && Number(value) < 0) {
    return Number.MAX_SAFE_INTEGER;
  }

  if (column === TRANSMISSION_COLUMN.RATIO && value === RATIO_INFINITE) {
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

const updateTorrents =
  (ids: TorrentId[], data: Partial<Torrent>) =>
  (torrents: Torrent[]): Torrent[] =>
    torrents.map((torrent) =>
      ids.includes(torrent.id) ? { ...torrent, ...data } : torrent
    );

const undoTorrents =
  (ids: TorrentId[], data: Partial<Torrent>) =>
  (torrents: Torrent[], previousTorrents: Torrent[]): Torrent[] => {
    const previousById = new Map(
      previousTorrents
        .filter(({ id }) => ids.includes(id))
        .map((torrent) => [torrent.id, torrent])
    );
    return torrents.map((torrent) => {
      const previous = previousById.get(torrent.id);
      return previous ? undoChange(torrent, previous, data) : torrent;
    });
  };

function mergeTorrents(
  currentTorrents: Torrent[],
  { torrents, removed = [] }: TorrentGetResponse
): Torrent[] {
  const activeTorrents = new Map(
    torrents.map((torrent) => [torrent.id, torrent])
  );
  const currentIds = new Set(currentTorrents.map(({ id }) => id));

  return [
    ...currentTorrents.map((torrent) => {
      const activeTorrent = activeTorrents.get(torrent.id);
      return activeTorrent ? { ...torrent, ...activeTorrent } : torrent;
    }),
    ...torrents.filter(({ id }) => !currentIds.has(id)),
  ].filter(({ id }) => !removed.includes(id));
}

class TorrentsStore extends OptimisticStore<Torrent[]> {
  // Only changes when Transmission answers, so that a lost connection while
  // updating it doesn't hide the message about the version.
  #isVersionSupported = $state(true);
  #updateTorrentsTimeout: ReturnType<typeof setTimeout> | undefined;
  // Columns that are known for every torrent, not only recently active ones.
  #fetchedColumns: Set<TransmissionColumn> = new Set();

  #filtered = $derived.by(() => {
    const { search, status, label, tracker, priority } = filters.value;
    return this.state.filter(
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
    this.state.forEach((torrent) => {
      rate.upload += torrent[TRANSMISSION_COLUMN.UPLOAD_RATE];
      rate.download += torrent[TRANSMISSION_COLUMN.DOWNLOAD_RATE];
    });
    return rate;
  });

  readonly labels: string[] = $derived.by(() => {
    const labels = this.state.flatMap(
      (torrent) => torrent[TRANSMISSION_COLUMN.LABELS]
    );
    return [...new Set(labels)].sort();
  });

  readonly trackers: string[] = $derived.by(() => {
    const trackers = this.state
      .flatMap((torrent) =>
        torrent[TRANSMISSION_COLUMN.TRACKERS].map(({ announce }) =>
          trackerStripper(announce)
        )
      )
      .filter((tracker) => tracker !== null);
    return [...new Set(trackers)].sort();
  });

  constructor() {
    super([]);
    void this.#getAllTorrents();
  }

  get isVersionSupported(): boolean {
    return this.#isVersionSupported;
  }

  get value(): Torrent[] {
    return this.state;
  }

  rename(ids: TorrentId[], path: string, name: string): Promise<boolean> {
    return this.#updateOptimistically(
      ids,
      { [TRANSMISSION_COLUMN.NAME]: name },
      transmission.renamePath(ids, path, name)
    );
  }

  start(ids: TorrentId[]): Promise<boolean> {
    return this.#updateOptimistically(
      ids,
      { [TRANSMISSION_COLUMN.STATUS]: DOWNLOADING },
      transmission.startTorrents(ids)
    );
  }

  startNow(ids: TorrentId[]): Promise<boolean> {
    return this.#updateOptimistically(
      ids,
      { [TRANSMISSION_COLUMN.STATUS]: DOWNLOADING },
      transmission.startNowTorrents(ids)
    );
  }

  stop(ids: TorrentId[]): Promise<boolean> {
    return this.#updateOptimistically(
      ids,
      { [TRANSMISSION_COLUMN.STATUS]: STOPPED },
      transmission.stopTorrents(ids)
    );
  }

  setPriority(ids: TorrentId[], priority: Priority): Promise<boolean> {
    const data = { [TRANSMISSION_COLUMN.PRIORITY]: priority };
    return this.#updateOptimistically(
      ids,
      data,
      transmission.setTorrents(ids, data)
    );
  }

  async setTorrents(ids: TorrentId[], data: TorrentSetData): Promise<void> {
    await transmission.setTorrents(ids, data);
    this.change(updateTorrents(ids, data));
  }

  async setLocation(
    ids: TorrentId[],
    location: string,
    move: boolean
  ): Promise<void> {
    await transmission.setTorrentsLocation(ids, location, move);
    this.change(
      updateTorrents(ids, { [TRANSMISSION_COLUMN.DOWNLOAD_DIR]: location })
    );
  }

  verify(ids: TorrentId[]): Promise<JsonRpcSuccessResponse> {
    return transmission.verifyTorrents(ids);
  }

  copyMagnetLinks(ids: TorrentId[]): Promise<void> {
    const magnetLinks = this.state
      .filter(({ id }) => ids.includes(id))
      .map((torrent) => torrent[TRANSMISSION_COLUMN.MAGNET_LINK]);

    return copyToClipboard(magnetLinks.join(', '))
      .then(() => {
        alerts.add('Magnet links copied');
      })
      .catch(() => {
        alerts.add('Magnet links copy failed', 'negative');
      });
  }

  reannounce(ids: TorrentId[]): Promise<JsonRpcSuccessResponse> {
    return transmission.reannounceTorrents(ids);
  }

  async remove(ids: TorrentId[], deleteLocalData?: boolean): Promise<void> {
    await transmission.removeTorrents({
      ids,
      delete_local_data: deleteLocalData,
    });
    this.change((torrents) => torrents.filter(({ id }) => !ids.includes(id)));
  }

  add(
    data: AddTorrentArguments
  ): Promise<JsonRpcSuccessResponse<TorrentAddResponse>> {
    return transmission.addTorrent(data);
  }

  // Returns whether the request succeeded, the change is undone when it didn't
  #updateOptimistically(
    ids: TorrentId[],
    data: Partial<Torrent>,
    request: Promise<unknown>
  ): Promise<boolean> {
    return this.changeOptimistically(
      request,
      updateTorrents(ids, data),
      undoTorrents(ids, data)
    );
  }

  #scheduleUpdate(update: () => Promise<void>): void {
    clearTimeout(this.#updateTorrentsTimeout);
    this.#updateTorrentsTimeout = setTimeout(update, TORRENT_REQUEST_INTERVAL);
  }

  #getAllTorrents = async (): Promise<void> => {
    const requestedColumns = columns.transmissionColumns;

    try {
      const isUsed = await this.refresh(
        transmission.getTorrents(undefined, [...requestedColumns]),
        (_, torrents) => torrents
      );

      this.#isVersionSupported = true;
      if (isUsed) this.#fetchedColumns = requestedColumns;
      this.#scheduleUpdate(
        isUsed ? this.#getRecentlyActiveTorrents : this.#getAllTorrents
      );
    } catch (error) {
      // TODO: Error handling
      console.error(error);
      if (error instanceof UnsupportedVersionError) {
        this.#isVersionSupported = false;
      }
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
      await this.refresh(
        transmission.getTorrents('recently_active', [...requestedColumns]),
        mergeTorrents
      );

      // Without a column its values go stale, so it has to be fetched again when re-added.
      this.#fetchedColumns = requestedColumns;
      this.#scheduleUpdate(this.#getRecentlyActiveTorrents);
    } catch (error) {
      // TODO: Error handling
      console.error(error);
      if (error instanceof UnsupportedVersionError) {
        this.#isVersionSupported = false;
      }
      this.#scheduleUpdate(this.#getAllTorrents);
    }
  };
}

export const torrents = new TorrentsStore();
