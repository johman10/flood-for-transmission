import { createContext, untrack } from 'svelte';
import { TRANSMISSION_COLUMN } from '~helpers/constants/columns';
import type { TransmissionColumn } from '~helpers/constants/columns';
import {
  STATUSES,
  STATUS_DOWNLOADING,
  STATUS_STOPPED,
} from '~helpers/constants/statuses';
import { torrents } from '~helpers/stores/torrents.svelte';
import Transmission from '~helpers/Transmission';
import type { FilePriority } from '~types/priority';
import type {
  Priority,
  Torrent,
  TorrentFile,
  TorrentFileStats,
  TorrentId,
  TorrentSetData,
} from '~types/transmission';

const TORRENT_REQUEST_INTERVAL = 1000;
const transmission = new Transmission();

const DOWNLOADING = STATUSES.indexOf(STATUS_DOWNLOADING) as Torrent['status'];
const STOPPED = STATUSES.indexOf(STATUS_STOPPED) as Torrent['status'];

const PRIORITY_FIELDS = {
  [-1]: 'priority_low',
  0: 'priority_normal',
  1: 'priority_high',
} as const satisfies Record<Priority, keyof TorrentSetData>;

const renameMainFolder = (file: TorrentFile, name: string): TorrentFile => ({
  ...file,
  name: [name, ...file.name.split('/').slice(1)].join('/'),
});

// The columns of a torrent that are known to be loaded
export type LoadedTorrent<Column extends keyof Torrent> = Required<
  Pick<Torrent, Column>
>;

// Every details window has its own, so that a request that is still running can't
// affect the torrent that is opened next
class TorrentDetails {
  // Empty until the first response comes in.
  // Always replaced as a whole and never mutated, so deep reactivity is not needed.
  #state = $state.raw<Partial<Torrent>>({});
  #loadingFailed = $state(false);
  #torrentId: TorrentId;
  #onremoved: () => void;
  #isOpen = false;
  // The columns of every part that is currently visible
  #requestedColumns = new Set<readonly TransmissionColumn[]>();
  #pollTimeout: ReturnType<typeof setTimeout> | undefined;
  // Cancels the running poll, so that there's never more than one
  #pollController: AbortController | undefined;
  #pendingChanges = 0;

  constructor(torrentId: TorrentId, onremoved: () => void) {
    this.#torrentId = torrentId;
    this.#onremoved = onremoved;
  }

  get loaded(): boolean {
    return Object.keys(this.#state).length > 0;
  }

  get loadingFailed(): boolean {
    return this.#loadingFailed;
  }

  // Returns undefined until all the columns are loaded
  get<Column extends keyof Torrent>(
    columns: readonly Column[]
  ): LoadedTorrent<Column> | undefined {
    const state = this.#state;
    if (columns.some((column) => state[column] === undefined)) return undefined;
    return state as LoadedTorrent<Column>;
  }

  // Keeps the columns up to date until the returned function is called
  request(columns: readonly TransmissionColumn[]): () => void {
    this.#requestedColumns.add(columns);
    // Called from an effect, which shouldn't run again with every response
    void untrack(this.#poll);
    return () => this.#requestedColumns.delete(columns);
  }

  // Loads the torrent until the returned function is called. Changes that are
  // still running by then are finished.
  open(): () => void {
    this.#isOpen = true;
    void untrack(this.#poll);
    return () => {
      this.#isOpen = false;
      this.#stopPolling();
    };
  }

  start(): Promise<boolean> {
    return this.#change({ [TRANSMISSION_COLUMN.STATUS]: DOWNLOADING }, (id) =>
      torrents.start([id])
    );
  }

  stop(): Promise<boolean> {
    return this.#change({ [TRANSMISSION_COLUMN.STATUS]: STOPPED }, (id) =>
      torrents.stop([id])
    );
  }

  setPriority(priority: Priority): Promise<boolean> {
    return this.#change({ [TRANSMISSION_COLUMN.PRIORITY]: priority }, (id) =>
      torrents.setPriority([id], priority)
    );
  }

  rename(name: string): Promise<boolean> {
    const { name: currentName = '', files } = this.#state;
    const data: Partial<Torrent> = { [TRANSMISSION_COLUMN.NAME]: name };
    if (files) {
      data[TRANSMISSION_COLUMN.FILES] = files.map((file) =>
        renameMainFolder(file, name)
      );
    }
    return this.#change(data, (id) => torrents.rename([id], currentName, name));
  }

  setFilePriority(
    fileIndices: number[],
    priority: FilePriority
  ): Promise<boolean> {
    if (priority === 'unwanted') {
      return this.#changeFiles(
        fileIndices,
        { files_unwanted: fileIndices },
        { wanted: false }
      );
    }

    // Setting a priority also makes unwanted files wanted again
    return this.#changeFiles(
      fileIndices,
      { [PRIORITY_FIELDS[priority]]: fileIndices, files_wanted: fileIndices },
      { priority, wanted: true }
    );
  }

  setTrackers(trackerList: string): Promise<boolean> {
    return this.#set({ tracker_list: trackerList });
  }

  setDetails(data: TorrentSetData): Promise<boolean> {
    return this.#set(data);
  }

  // Transmission moves the data in the background, so the location stays the
  // same until that is done
  setLocation(location: string, move: boolean): Promise<boolean> {
    return this.#change({}, async (id) => {
      await torrents.setLocation([id], location, move);
      return true;
    });
  }

  #changeFiles(
    fileIndices: number[],
    data: TorrentSetData,
    changedStats: Partial<TorrentFileStats>
  ): Promise<boolean> {
    const changedFiles = new Set(fileIndices);
    return this.#set(data, {
      [TRANSMISSION_COLUMN.FILE_STATS]: this.#state.file_stats?.map(
        (stats, index) =>
          changedFiles.has(index) ? { ...stats, ...changedStats } : stats
      ),
    });
  }

  #set(data: TorrentSetData, change: Partial<Torrent> = {}): Promise<boolean> {
    return this.#change(change, async (id) => {
      await transmission.setTorrents([id], data);
      return true;
    });
  }

  // Shows the change right away and undoes it when the request fails. Returns
  // whether it succeeded.
  async #change(
    data: Partial<Torrent>,
    request: (torrentId: TorrentId) => Promise<boolean>
  ): Promise<boolean> {
    const state = this.#state;
    this.#state = { ...state, ...data };
    this.#pendingChanges += 1;
    // A response from before the change would undo it for a moment
    this.#stopPolling();

    let succeeded = false;
    try {
      succeeded = await request(this.#torrentId);
    } catch (error) {
      console.error(error);
    } finally {
      this.#pendingChanges -= 1;
    }

    if (!succeeded) {
      const columns = Object.keys(data) as (keyof Torrent)[];
      this.#state = {
        ...this.#state,
        ...Object.fromEntries(columns.map((column) => [column, state[column]])),
      };
    }
    void this.#poll();
    return succeeded;
  }

  #getColumns(): TransmissionColumn[] {
    // The list of files is large and only changes by getting the metadata
    const hasFiles = Boolean(this.#state.files?.length);
    const columns = [...this.#requestedColumns]
      .flat()
      .filter((column) => column !== TRANSMISSION_COLUMN.FILES || !hasFiles);
    return [...new Set(columns)];
  }

  #stopPolling(): void {
    this.#pollController?.abort();
    clearTimeout(this.#pollTimeout);
  }

  #poll = async (): Promise<void> => {
    // Continues once the changes are done
    if (!this.#isOpen || this.#pendingChanges > 0) return;

    this.#stopPolling();
    this.#pollController = new AbortController();
    const { signal } = this.#pollController;

    try {
      const result = await transmission.getTorrents(
        [this.#torrentId],
        this.#getColumns(),
        signal
      );
      if (signal.aborted) return;

      if (!result.length) {
        this.#onremoved();
        return;
      }

      this.#state = { ...this.#state, ...result[0] };
      this.#loadingFailed = false;
    } catch (error) {
      if (signal.aborted) return;
      console.error(error);
      this.#loadingFailed = true;
    }

    this.#pollTimeout = setTimeout(
      () => void this.#poll(),
      TORRENT_REQUEST_INTERVAL
    );
  };
}

const [getTorrentDetails, setTorrentDetails] = createContext<TorrentDetails>();

// Called by the details window, everything in it uses `getTorrentDetails`
export const createTorrentDetails = (
  torrentId: TorrentId,
  onremoved: () => void
): TorrentDetails =>
  setTorrentDetails(new TorrentDetails(torrentId, onremoved));

export { getTorrentDetails };
