import type {
  AddTorrentArguments,
  FreeSpace,
  JsonRpcRequest,
  JsonRpcResponse,
  JsonRpcSuccessResponse,
  RpcArguments,
  RemoveTorrentArguments,
  SessionColumn,
  SessionData,
  JsonRpcSessionStats,
  SessionUpdate,
  Torrent,
  TorrentAddResponse,
  TorrentGetResponse,
  TorrentId,
  TorrentIds,
  TorrentSetData,
  TorrentSetResponse,
} from '~types/transmission';

const SESSION_TOKEN_HEADER = 'X-Transmission-Session-Id';

// Thrown when Transmission is older than 4.1.0, which doesn't know JSON-RPC
export class UnsupportedVersionError extends Error {}

let requestId = 0;

export default class Transmission {
  static #instance: Transmission | undefined;

  #authorizationHeader: string | null = null;
  #sessionToken: string | null = null;
  #tokenRequest: Promise<void> | undefined;
  #url = '../rpc';

  constructor() {
    if (Transmission.#instance) {
      return Transmission.#instance;
    }

    // Only set for development, the released app is served by Transmission itself
    const env = import.meta.env;

    if (env.TRANSMISSION_HOST) {
      const protocol = env.TRANSMISSION_SSL === 'true' ? 'https:' : 'http:';
      this.#url = `${protocol}//${env.TRANSMISSION_HOST}:${env.TRANSMISSION_PORT}${env.TRANSMISSION_PATH}`;
    }

    if (env.TRANSMISSION_USERNAME) {
      this.#authorizationHeader = `Basic ${window.btoa(
        env.TRANSMISSION_USERNAME +
          (env.TRANSMISSION_PASSWORD ? `:${env.TRANSMISSION_PASSWORD}` : '')
      )}`;
    }

    Transmission.#instance = this;
  }

  #request(
    method: string,
    params?: RpcArguments,
    signal?: AbortSignal
  ): Promise<Response> {
    const body: JsonRpcRequest = {
      jsonrpc: '2.0',
      method,
      params,
      id: ++requestId,
    };

    const headers = new Headers();
    headers.append('Content-Type', 'application/json');
    if (this.#sessionToken) {
      headers.append(SESSION_TOKEN_HEADER, this.#sessionToken);
    }
    if (this.#authorizationHeader) {
      headers.append('Authorization', this.#authorizationHeader);
    }

    return fetch(this.#url, {
      method: 'POST',
      body: JSON.stringify(body),
      credentials: this.#authorizationHeader ? undefined : 'include',
      headers,
      signal,
    });
  }

  #readToken(response: Response): void {
    if (!response.headers.has(SESSION_TOKEN_HEADER)) return;

    this.#sessionToken = response.headers.get(SESSION_TOKEN_HEADER);
  }

  // Shared by all the calls that are made before there is a token
  #fetchToken(): Promise<void> {
    this.#tokenRequest ??= this.#request('')
      .then((response) => this.#readToken(response))
      .finally(() => {
        this.#tokenRequest = undefined;
      });
    return this.#tokenRequest;
  }

  async #rpcCall<TResult = RpcArguments>(
    method: string,
    params?: RpcArguments,
    signal?: AbortSignal
  ): Promise<JsonRpcSuccessResponse<TResult>> {
    if (!this.#sessionToken) await this.#fetchToken();

    let response = await this.#request(method, params, signal);

    // The session token expired. Transmission rejects the request before handling
    // it and sends a new token, so it's safe to send the same request again.
    if (response.status === 409) {
      this.#readToken(response);
      response = await this.#request(method, params, signal);
    }

    if (!response.ok) {
      throw Error(response.statusText);
    }

    const output = (await response.json()) as JsonRpcResponse<TResult>;
    if (!('jsonrpc' in output)) {
      throw new UnsupportedVersionError(
        'Transmission 4.1.0 or newer is needed'
      );
    }
    if ('error' in output) {
      throw Error(output.error.message);
    }
    return output;
  }

  async getSession(fields: readonly SessionColumn[]): Promise<SessionData> {
    const { result } = await this.#rpcCall<SessionData>('session_get', {
      fields,
    });
    return result;
  }

  setSession(data: SessionUpdate): Promise<JsonRpcSuccessResponse> {
    return this.#rpcCall('session_set', data);
  }

  async getSessionStats(): Promise<JsonRpcSessionStats> {
    const { result } =
      await this.#rpcCall<JsonRpcSessionStats>('session_stats');
    return result;
  }

  async updateBlocklist(): Promise<number> {
    const { result } = await this.#rpcCall<{ blocklist_size: number }>(
      'blocklist_update'
    );
    return result.blocklist_size;
  }

  async getPortTest(): Promise<boolean> {
    const { result } = await this.#rpcCall<{ port_is_open: boolean }>(
      'port_test'
    );
    return result.port_is_open;
  }

  getTorrents(
    ids: 'recently_active',
    fields: string[],
    signal?: AbortSignal
  ): Promise<TorrentGetResponse>;
  getTorrents(
    ids: TorrentId[] | undefined,
    fields: string[],
    signal?: AbortSignal
  ): Promise<Torrent[]>;
  async getTorrents(
    ids: 'recently_active' | TorrentId[] | undefined,
    fields: string[],
    signal?: AbortSignal
  ): Promise<Torrent[] | TorrentGetResponse> {
    const { result } = await this.#rpcCall<TorrentGetResponse>(
      'torrent_get',
      { ids, fields },
      signal
    );
    return ids === 'recently_active' ? result : result.torrents;
  }

  setTorrents(
    ids: TorrentIds,
    data: TorrentSetData
  ): Promise<JsonRpcSuccessResponse<TorrentSetResponse>> {
    return this.#rpcCall<TorrentSetResponse>('torrent_set', { ...data, ids });
  }

  setTorrentsLocation(
    ids: TorrentIds,
    location: string,
    move: boolean
  ): Promise<JsonRpcSuccessResponse> {
    return this.#rpcCall('torrent_set_location', { ids, location, move });
  }

  startTorrents(ids: TorrentIds = []): Promise<JsonRpcSuccessResponse> {
    return this.#rpcCall('torrent_start', { ids });
  }

  startNowTorrents(ids: TorrentIds = []): Promise<JsonRpcSuccessResponse> {
    return this.#rpcCall('torrent_start_now', { ids });
  }

  stopTorrents(ids: TorrentIds): Promise<JsonRpcSuccessResponse> {
    return this.#rpcCall('torrent_stop', { ids });
  }

  renamePath(
    ids: TorrentIds,
    path: string,
    name: string
  ): Promise<JsonRpcSuccessResponse> {
    return this.#rpcCall('torrent_rename_path', { ids, path, name });
  }

  verifyTorrents(ids: TorrentIds): Promise<JsonRpcSuccessResponse> {
    return this.#rpcCall('torrent_verify', { ids });
  }

  reannounceTorrents(ids: TorrentIds): Promise<JsonRpcSuccessResponse> {
    return this.#rpcCall('torrent_reannounce', { ids });
  }

  async addTorrent(
    data: AddTorrentArguments
  ): Promise<JsonRpcSuccessResponse<TorrentAddResponse>> {
    if (!data.filename && !data.metainfo) {
      throw new Error('Filename or metainfo is required.');
    }
    return this.#rpcCall<TorrentAddResponse>('torrent_add', data);
  }

  async removeTorrents(
    data: RemoveTorrentArguments
  ): Promise<JsonRpcSuccessResponse> {
    if (!data.ids.length) {
      throw new Error('At least one id is required.');
    }
    return this.#rpcCall('torrent_remove', data);
  }

  async getFreeSpace(path: string): Promise<FreeSpace> {
    if (!path) {
      throw new Error('Path is required.');
    }

    const { result } = await this.#rpcCall<FreeSpace>('free_space', { path });
    if (!(result.total_size > 0 && result.size_bytes >= 0)) {
      throw new Error(`Transmission returned no sizes for ${path}`);
    }
    return result;
  }
}
