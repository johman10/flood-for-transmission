import type {
  AddTorrentArguments,
  FreeSpace,
  RpcArguments,
  SessionData,
  Torrent,
  TorrentAddResponse,
  TorrentId,
} from '~types/transmission';
import { createTorrent } from '~test/torrents';

const STOPPED = 0;
const DOWNLOADING = 4;

// What Transmission has, and remembers after a change
const getInitialState = () => ({
  session: {} as SessionData,
  torrents: [] as Torrent[],
  removedIds: [] as TorrentId[],
  freeSpaces: [] as FreeSpace[],
});

let state = getInitialState();

export function resetTransmission(): void {
  state = getInitialState();
}

export function setSession(session: SessionData): void {
  state.session = session;
}

// Other paths don't exist
export function setFreeSpaces(freeSpaces: FreeSpace[]): void {
  state.freeSpaces = freeSpaces;
}

// Also for changes from outside the app, the next update has them
export function setTorrents(torrents: Torrent[]): void {
  const ids = torrents.map(({ id }) => id);
  const removedIds = state.torrents
    .map(({ id }) => id)
    .filter((id) => !ids.includes(id));
  state.removedIds = [...state.removedIds, ...removedIds];
  state.torrents = torrents;
}

function changeTorrents(ids: TorrentId[], data: Partial<Torrent>): void {
  state.torrents = state.torrents.map((torrent) =>
    ids.includes(torrent.id) ? { ...torrent, ...data } : torrent
  );
}

// Transmission only returns the fields that were asked for
const pick = (data: object, fields: string[]) =>
  Object.fromEntries(
    Object.entries(data).filter(([field]) => fields.includes(field))
  );

function addTorrent(data: AddTorrentArguments): TorrentAddResponse {
  const name = data.filename ?? data.metainfo;
  const duplicate = state.torrents.find((torrent) => torrent.name === name);
  const id = Math.max(0, ...state.torrents.map((torrent) => torrent.id)) + 1;
  const torrent = duplicate ?? createTorrent({ id, name });
  const result = { id: torrent.id, name, hash_string: String(torrent.id) };
  if (duplicate) return { torrent_duplicate: result };

  torrent.status = data.paused ? STOPPED : DOWNLOADING;
  state.torrents = [...state.torrents, torrent];
  return { torrent_added: result };
}

type Ids = { ids: TorrentId[] };

const METHODS = {
  // The sizes are -1 when a path doesn't exist
  free_space: ({ path }: { path: string }) =>
    state.freeSpaces.find((space) => space.path === path) ?? {
      path,
      size_bytes: -1,
      total_size: -1,
    },
  session_get: ({ fields }: { fields: string[] }) =>
    pick(state.session, fields),
  session_set: (data: SessionData) => {
    state.session = { ...state.session, ...data };
  },
  torrent_add: addTorrent,
  // All torrents count as recently active
  torrent_get: ({
    ids,
    fields,
  }: {
    ids?: TorrentId[] | 'recently_active';
    fields: string[];
  }) => ({
    torrents: state.torrents
      .filter(({ id }) => !Array.isArray(ids) || ids.includes(id))
      .map((torrent) => pick(torrent, fields)),
    removed: ids === 'recently_active' ? state.removedIds : undefined,
  }),
  torrent_remove: ({ ids }: Ids) =>
    setTorrents(state.torrents.filter(({ id }) => !ids.includes(id))),
  torrent_rename_path: ({ ids, name }: Ids & { name: string }) =>
    changeTorrents(ids, { name }),
  // Doesn't change the priority of files, which has other names in the request
  torrent_set: ({ ids, ...data }: Ids & Partial<Torrent>) =>
    changeTorrents(ids, data),
  torrent_start: ({ ids }: Ids) => changeTorrents(ids, { status: DOWNLOADING }),
  torrent_stop: ({ ids }: Ids) => changeTorrents(ids, { status: STOPPED }),
};

// Other methods have an empty result
export function callMethod(method: string, params: RpcArguments = {}): unknown {
  const handlers: Record<string, ((params: never) => unknown) | undefined> =
    METHODS;
  return handlers[method]?.(params as never) ?? {};
}
