import type {
  AddTorrentArguments,
  FreeSpaceArguments,
  JsonRpcRequest,
  JsonRpcResponse,
  JsonRpcSuccessResponse,
  LegacyRpcRequest,
  LegacyRpcResponse,
  ProtocolRpcResponse,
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

let transmission: Transmission | undefined;
let requestId = 0;

function toSnakeCase(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(toSnakeCase);
  }

  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key.replace(/[A-Z]|-/g, (character) =>
          character === '-' ? '_' : `_${character.toLowerCase()}`
        ),
        toSnakeCase(item),
      ])
    );
  }

  return value;
}

function toJsonRpcArguments(args?: RpcArguments): RpcArguments | undefined {
  if (!args) return args;

  return Object.fromEntries(
    Object.entries(args).map(([key, value]) => [
      key.replace(/[A-Z]|-/g, (character) =>
        character === '-' ? '_' : `_${character.toLowerCase()}`
      ),
      key === 'fields' && Array.isArray(value)
        ? value.map((field) =>
            typeof field === 'string'
              ? field.replace(/[A-Z]|-/g, (character) =>
                  character === '-' ? '_' : `_${character.toLowerCase()}`
                )
              : field
          )
        : toSnakeCase(value),
    ])
  );
}

function getResponseArguments<TArguments>(
  response: ProtocolRpcResponse<TArguments, true>,
  jsonRpc: true
): TArguments;
function getResponseArguments<TArguments>(
  response: ProtocolRpcResponse<TArguments, boolean>,
  jsonRpc: boolean
): TArguments | undefined;
function getResponseArguments<TArguments>(
  response: ProtocolRpcResponse<TArguments, boolean>,
  jsonRpc: boolean
): TArguments | undefined {
  return jsonRpc
    ? (response as JsonRpcSuccessResponse<TArguments>).result
    : (response as LegacyRpcResponse<TArguments>).arguments;
}

export default class Transmission {
  _authorizationHeader: string | null = null;
  _sessionToken: string | null = null;
  _url = '../rpc';

  constructor() {
    if (transmission) {
      return transmission;
    }

    if (__TRANSMISSION_HOST__) {
      const protocol = __TRANSMISSION_SSL__ ? 'https:' : 'http:';
      this._url = `${protocol}//${__TRANSMISSION_HOST__}:${__TRANSMISSION_PORT__}${__TRANSMISSION_PATH__}`;
    }

    if (__TRANSMISSION_USERNAME__) {
      this._authorizationHeader = `Basic ${window.btoa(
        __TRANSMISSION_USERNAME__ +
          (__TRANSMISSION_PASSWORD__ ? `:${__TRANSMISSION_PASSWORD__}` : '')
      )}`;
    }

    transmission = this;
  }

  request(
    method: string,
    args?: RpcArguments,
    jsonRpc = false
  ): Promise<Response> {
    const body: LegacyRpcRequest | JsonRpcRequest = jsonRpc
      ? {
          jsonrpc: '2.0',
          method: method.replace(/-/g, '_'),
          params: toJsonRpcArguments(args),
          id: ++requestId,
        }
      : { method, arguments: args };

    const headers = new Headers();
    headers.append('Content-Type', 'application/json');
    if (this._sessionToken) {
      headers.append(SESSION_TOKEN_HEADER, this._sessionToken);
    }
    if (this._authorizationHeader) {
      headers.append('Authorization', this._authorizationHeader);
    }

    return fetch(this._url, {
      method: 'POST',
      body: JSON.stringify(body),
      credentials: this._authorizationHeader ? undefined : 'include',
      headers,
    });
  }

  readToken(response: Response): void {
    if (!response.headers.has(SESSION_TOKEN_HEADER)) return;

    this._sessionToken = response.headers.get(SESSION_TOKEN_HEADER);
  }

  async rpcCall<TArguments = RpcArguments, TJsonRpc extends boolean = false>(
    method: string,
    args?: RpcArguments,
    jsonRpc?: TJsonRpc
  ): Promise<ProtocolRpcResponse<TArguments, TJsonRpc>> {
    const useJsonRpc = jsonRpc === true;

    if (!this._sessionToken) {
      const response = await this.request('');
      this.readToken(response);
    }

    let response = await this.request(method, args, useJsonRpc);

    // The session token expired. Transmission rejects the request before handling
    // it and sends a new token, so it's safe to send the same request again.
    if (response.status === 409) {
      this.readToken(response);
      response = await this.request(method, args, useJsonRpc);
    }

    if (!response.ok) {
      throw Error(response.statusText);
    }

    if (useJsonRpc) {
      const output = (await response.json()) as JsonRpcResponse<TArguments>;
      if ('error' in output) {
        throw Error(output.error.message);
      }
      return output as ProtocolRpcResponse<TArguments, TJsonRpc>;
    }

    const output = (await response.json()) as LegacyRpcResponse<TArguments>;
    if (output?.result !== 'success') {
      throw Error(String(output));
    }

    return output as ProtocolRpcResponse<TArguments, TJsonRpc>;
  }

  getSession(fields: readonly SessionColumn[]): Promise<SessionData> {
    return this.rpcCall<SessionData, true>(
      'session_get',
      { fields },
      true
    ).then((response) => getResponseArguments(response, true));
  }

  setSession(
    data: SessionUpdate
  ): Promise<ProtocolRpcResponse<RpcArguments, true>> {
    return this.rpcCall<RpcArguments, true>('session_set', data, true);
  }

  getSessionStats(): Promise<JsonRpcSessionStats> {
    return this.rpcCall<JsonRpcSessionStats, true>(
      'session-stats',
      undefined,
      true
    ).then((response) => getResponseArguments(response, true));
  }

  updateBlocklist<TJsonRpc extends boolean = false>(
    data?: RpcArguments,
    jsonRpc?: TJsonRpc
  ): Promise<number | undefined> {
    return this.rpcCall<
      {
        'blocklist-size'?: number;
        'blocklist_size'?: number;
      },
      TJsonRpc
    >('blocklist-update', data, jsonRpc).then((response) => {
      const result = getResponseArguments(response, jsonRpc === true);
      return result?.['blocklist-size'] ?? result?.blocklist_size;
    });
  }

  getPortTest<TJsonRpc extends boolean = false>(
    jsonRpc?: TJsonRpc
  ): Promise<boolean | undefined> {
    return this.rpcCall<
      {
        'port-is-open'?: boolean;
        'port_is_open'?: boolean;
      },
      TJsonRpc
    >('port-test', undefined, jsonRpc).then((response) => {
      const result = getResponseArguments(response, jsonRpc === true);
      return result?.['port-is-open'] ?? result?.port_is_open;
    });
  }

  getTorrents(
    ids: 'recently_active',
    fields: string[],
    jsonRpc: true
  ): Promise<TorrentGetResponse>;
  getTorrents(
    ids: TorrentId[] | undefined,
    fields: string[],
    jsonRpc: true
  ): Promise<Torrent[]>;
  getTorrents(
    ids: 'recently_active' | TorrentId[] | undefined,
    fields: string[],
    jsonRpc: true
  ): Promise<Torrent[] | TorrentGetResponse> {
    return this.rpcCall<TorrentGetResponse, true>(
      'torrent-get',
      { ids, fields },
      jsonRpc
    ).then((response) => {
      const result = getResponseArguments(response, jsonRpc);
      if (ids === 'recently_active') {
        return result;
      }
      return result.torrents;
    });
  }

  setTorrents(
    ids: TorrentIds,
    data: TorrentSetData
  ): Promise<ProtocolRpcResponse<TorrentSetResponse, true>> {
    return this.rpcCall<TorrentSetResponse, true>(
      'torrent-set',
      { ...data, ids },
      true
    );
  }

  setTorrentsLocation<TJsonRpc extends boolean = false>(
    ids: TorrentIds,
    location: string,
    move: boolean,
    jsonRpc?: TJsonRpc
  ): Promise<ProtocolRpcResponse<RpcArguments, TJsonRpc>> {
    return this.rpcCall<RpcArguments, TJsonRpc>(
      'torrent-set-location',
      { ids, location, move },
      jsonRpc
    );
  }

  startTorrents<TJsonRpc extends boolean = false>(
    ids: TorrentIds = [],
    jsonRpc?: TJsonRpc
  ): Promise<ProtocolRpcResponse<RpcArguments, TJsonRpc>> {
    return this.rpcCall<RpcArguments, TJsonRpc>(
      'torrent-start',
      { ids },
      jsonRpc
    );
  }

  startNowTorrents<TJsonRpc extends boolean = false>(
    ids: TorrentIds = [],
    jsonRpc?: TJsonRpc
  ): Promise<ProtocolRpcResponse<RpcArguments, TJsonRpc>> {
    return this.rpcCall<RpcArguments, TJsonRpc>(
      'torrent-start-now',
      { ids },
      jsonRpc
    );
  }

  stopTorrents<TJsonRpc extends boolean = false>(
    ids: TorrentIds,
    jsonRpc?: TJsonRpc
  ): Promise<ProtocolRpcResponse<RpcArguments, TJsonRpc>> {
    return this.rpcCall<RpcArguments, TJsonRpc>(
      'torrent-stop',
      { ids },
      jsonRpc
    );
  }

  renamePath<TJsonRpc extends boolean = false>(
    ids: TorrentIds,
    path: string,
    name: string,
    jsonRpc?: TJsonRpc
  ): Promise<ProtocolRpcResponse<RpcArguments, TJsonRpc>> {
    return this.rpcCall<RpcArguments, TJsonRpc>(
      'torrent-rename-path',
      { ids, path, name },
      jsonRpc
    );
  }

  verifyTorrents<TJsonRpc extends boolean = false>(
    ids: TorrentIds,
    jsonRpc?: TJsonRpc
  ): Promise<ProtocolRpcResponse<RpcArguments, TJsonRpc>> {
    return this.rpcCall<RpcArguments, TJsonRpc>(
      'torrent-verify',
      { ids },
      jsonRpc
    );
  }

  reannounceTorrents<TJsonRpc extends boolean = false>(
    ids: TorrentIds,
    jsonRpc?: TJsonRpc
  ): Promise<ProtocolRpcResponse<RpcArguments, TJsonRpc>> {
    return this.rpcCall<RpcArguments, TJsonRpc>(
      'torrent-reannounce',
      { ids },
      jsonRpc
    );
  }

  getStats<TJsonRpc extends boolean = false>(
    jsonRpc?: TJsonRpc
  ): Promise<RpcArguments | undefined> {
    return this.rpcCall<RpcArguments, TJsonRpc>(
      'session-stats',
      undefined,
      jsonRpc
    ).then((response) => getResponseArguments(response, jsonRpc === true));
  }

  addTorrent<TJsonRpc extends boolean = false>(
    data: AddTorrentArguments,
    jsonRpc?: TJsonRpc
  ): Promise<ProtocolRpcResponse<TorrentAddResponse, TJsonRpc>> {
    const { filename, metainfo, ...other } = data;
    if (!filename && !metainfo) {
      throw new Error('Filename or metainfo is required.');
    }
    return this.rpcCall<TorrentAddResponse, TJsonRpc>(
      'torrent-add',
      { filename, metainfo, ...other },
      jsonRpc
    );
  }

  removeTorrents<TJsonRpc extends boolean = false>(
    { ids, deleteLocalData = false }: RemoveTorrentArguments,
    jsonRpc?: TJsonRpc
  ): Promise<ProtocolRpcResponse<RpcArguments, TJsonRpc>> {
    if (!ids || !ids.length) {
      throw new Error('At least one id is required.');
    }
    return this.rpcCall(
      'torrent-remove',
      {
        ids,
        'delete-local-data': deleteLocalData,
      },
      jsonRpc
    );
  }

  getFreeSpace<TJsonRpc extends boolean = false>(
    path: string,
    jsonRpc?: TJsonRpc
  ): Promise<ProtocolRpcResponse<FreeSpaceArguments, TJsonRpc>> {
    if (!path) {
      throw new Error('Path is required.');
    }

    return this.rpcCall<FreeSpaceArguments, TJsonRpc>(
      'free-space',
      { path },
      jsonRpc
    );
  }
}
