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
import { applyUpdate, undoChange } from '~helpers/changeHelper';
import { copyToClipboard } from '~helpers/copyHelper';
import {
  countValues,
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
import { getHighestPeerCount, getTrackerDomains } from '~helpers/trackerHelper';
import { RATIO_INFINITE } from '~helpers/ratioHelper';
import { t } from '~helpers/translationHelper';
import type {
  AddTorrentArguments,
  JsonRpcSuccessResponse,
  Priority,
  Torrent,
  TorrentAddResponse,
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

type SortColumn = (typeof COLUMN_MAP)[keyof typeof COLUMN_MAP][number];

const sortColumns: Record<number, readonly SortColumn[] | undefined> =
  COLUMN_MAP;

function getSortValue(
  torrent: Torrent,
  column: SortColumn,
  sortingId: number
): SortValue {
  // TODO: consider some way of setting a sorting value/key per column so that this can be abstracted
  if (column === TRANSMISSION_COLUMN.TRACKER_STATS) {
    const key =
      sortingId === UI_COLUMN.TOTAL_SEEDERS.id
        ? 'seeder_count'
        : 'leecher_count';
    return getHighestPeerCount(torrent[column], key) ?? -1;
  }

  const value =
    column === TRANSMISSION_COLUMN.TRACKERS
      ? getTrackerDomains(torrent[column])
      : torrent[column];
  if (value === undefined || value === null) return undefined;

  // Transmission ETA less than 0 is unknown/infinity so mimic that behaviour.
  // Reference: https://github.com/transmission/transmission/blob/3.00/libtransmission/transmission.h#L1748-L1749
  if (column === TRANSMISSION_COLUMN.ETA && Number(value) < 0) {
    return Number.MAX_SAFE_INTEGER;
  }

  if (column === TRANSMISSION_COLUMN.RATIO && value === RATIO_INFINITE) {
    return Number.MAX_SAFE_INTEGER;
  }

  if (typeof value === 'string' || typeof value === 'object') {
    return String(value).toLowerCase();
  }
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

  // Every torrent is compared many times, so get its values only once
  return torrents
    .map((torrent) => ({
      torrent,
      values: transmissionColumns.map((column) =>
        getSortValue(torrent, column, id)
      ),
    }))
    .sort((a, b) => {
      for (const [index, value] of a.values.entries()) {
        const result = compareSortValues(value, b.values[index]);
        if (result) return direction === 'desc' ? -result : result;
      }
      return 0;
    })
    .map(({ torrent }) => torrent);
}

class TorrentsStore {
  // The list is always replaced and never mutated, so there is no need to pay
  // for deep reactivity on every torrent.
  #state = $state.raw<Torrent[]>([]);
  // Only changes when Transmission answers, so that a lost connection while
  // updating it doesn't hide the message about the version.
  #isVersionSupported = $state(true);
  #updateTorrentsTimeout: ReturnType<typeof setTimeout> | undefined;
  // Columns that are known for every torrent, not only recently active ones.
  #fetchedColumns: Set<TransmissionColumn> = new Set();
  // Counts the starts and ends of changes. An answer to a request from before
  // the last one can have old values, so it's ignored.
  #changeCount = 0;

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
      rate.upload += torrent[TRANSMISSION_COLUMN.UPLOAD_RATE];
      rate.download += torrent[TRANSMISSION_COLUMN.DOWNLOAD_RATE];
    });
    return rate;
  });

  // Counted for all labels at once. Going through the torrents for each of them
  // is slow when there are a lot of both.
  readonly labelCounts: ReadonlyMap<string, number> = $derived(
    countValues(
      this.#state.flatMap((torrent) => torrent[TRANSMISSION_COLUMN.LABELS])
    )
  );

  readonly labels: string[] = $derived([...this.labelCounts.keys()].sort());

  readonly trackerCounts: ReadonlyMap<string, number> = $derived.by(() => {
    // The map is rebuilt on each derivation and is not mutated afterward.
    // eslint-disable-next-line svelte/prefer-svelte-reactivity
    const counts = new Map<string, number>();

    for (const torrent of this.#state) {
      const domains = getTrackerDomains(torrent[TRANSMISSION_COLUMN.TRACKERS]);

      for (const domain of domains) {
        counts.set(domain, (counts.get(domain) ?? 0) + 1);
      }
    }

    return counts;
  });

  readonly trackers: string[] = $derived([...this.trackerCounts.keys()].sort());

  constructor() {
    void this.#getAllTorrents();
  }

  get isVersionSupported(): boolean {
    return this.#isVersionSupported;
  }

  get value(): Torrent[] {
    return this.#state;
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
    this.#changeTorrents(ids, data);
  }

  async setLocation(
    ids: TorrentId[],
    location: string,
    move: boolean
  ): Promise<void> {
    await transmission.setTorrentsLocation(ids, location, move);
    this.#changeTorrents(ids, {
      [TRANSMISSION_COLUMN.DOWNLOAD_DIR]: location,
    });
  }

  verify(ids: TorrentId[]): Promise<JsonRpcSuccessResponse> {
    return transmission.verifyTorrents(ids);
  }

  copyMagnetLinks(ids: TorrentId[]): Promise<void> {
    const magnetLinks = this.#state
      .filter(({ id }) => ids.includes(id))
      .map((torrent) => torrent[TRANSMISSION_COLUMN.MAGNET_LINK]);

    return copyToClipboard(magnetLinks.join(', '))
      .then(() => {
        alerts.add(t('torrentList.magnetLinksCopied'));
      })
      .catch(() => {
        alerts.add(t('torrentList.copyingMagnetLinksFailed'), 'negative');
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
    this.#changeCount += 1;
    this.#state = this.#state.filter(({ id }) => !ids.includes(id));
  }

  add(
    data: AddTorrentArguments
  ): Promise<JsonRpcSuccessResponse<TorrentAddResponse>> {
    return transmission.addTorrent(data);
  }

  #changeTorrents(ids: TorrentId[], data: Partial<Torrent>): void {
    this.#changeCount += 1;
    this.#state = this.#state.map((torrent) =>
      ids.includes(torrent.id) ? { ...torrent, ...data } : torrent
    );
  }

  // Returns whether the request succeeded, the change is undone when it didn't
  async #updateOptimistically(
    ids: TorrentId[],
    data: Partial<Torrent>,
    request: Promise<unknown>
  ): Promise<boolean> {
    const previousTorrents = new Map(
      this.#state
        .filter(({ id }) => ids.includes(id))
        .map((torrent) => [torrent.id, torrent])
    );
    this.#changeTorrents(ids, data);
    try {
      await request;
      return true;
    } catch {
      this.#state = this.#state.map((torrent) => {
        const previous = previousTorrents.get(torrent.id);
        return previous ? undoChange(torrent, previous, data) : torrent;
      });
      return false;
    } finally {
      this.#changeCount += 1;
    }
  }

  #scheduleUpdate(update: () => Promise<void>): void {
    clearTimeout(this.#updateTorrentsTimeout);
    this.#updateTorrentsTimeout = setTimeout(update, TORRENT_REQUEST_INTERVAL);
  }

  #getAllTorrents = async (): Promise<void> => {
    const requestedColumns = columns.transmissionColumns;
    const changeCount = this.#changeCount;

    try {
      const torrents = await transmission.getTorrents(undefined, [
        ...requestedColumns,
      ]);

      this.#isVersionSupported = true;
      if (changeCount !== this.#changeCount) {
        this.#scheduleUpdate(this.#getAllTorrents);
        return;
      }

      this.#state = torrents;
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

  #getRecentlyActiveTorrents = async (): Promise<void> => {
    const requestedColumns = columns.transmissionColumns;

    // If a column was added, fetch all to fill the column for inactive torrents too.
    if (
      [...requestedColumns].some((column) => !this.#fetchedColumns.has(column))
    ) {
      return this.#getAllTorrents();
    }

    const changeCount = this.#changeCount;
    try {
      const result = await transmission.getTorrents('recently_active', [
        ...requestedColumns,
      ]);

      if (changeCount === this.#changeCount) {
        this.#mergeTorrents(result.torrents, result.removed);
      }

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

  #mergeTorrents(torrents: Torrent[], removed: number[] = []): void {
    const activeTorrents = new Map(
      torrents.map((torrent) => [torrent.id, torrent])
    );
    const currentIds = new Set(this.#state.map(({ id }) => id));

    const state = [
      ...this.#state.map((torrent) => {
        const activeTorrent = activeTorrents.get(torrent.id);
        return activeTorrent ? applyUpdate(torrent, activeTorrent) : torrent;
      }),
      ...torrents.filter(({ id }) => !currentIds.has(id)),
    ].filter(({ id }) => !removed.includes(id));

    // Filtering and sorting again is only needed when something changed
    if (
      state.length !== this.#state.length ||
      state.some((torrent, index) => torrent !== this.#state[index])
    ) {
      this.#state = state;
    }
  }
}

export const torrents = new TorrentsStore();
