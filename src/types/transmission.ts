export type RpcArguments = Record<string, unknown>;

export type JsonRpcSessionStats = RpcArguments & {
  cumulative_stats?: RpcArguments & {
    downloaded_bytes?: number;
    uploaded_bytes?: number;
  };
};

export type SessionUnits = {
  speed_units: string[];
  speed_bytes: number;
  size_units: string[];
  size_bytes: number;
  memory_units: string[];
  memory_bytes: number;
};

export type Session = {
  alt_speed_down: number;
  alt_speed_enabled: boolean;
  alt_speed_time_begin: number;
  alt_speed_time_day: number;
  alt_speed_time_enabled: boolean;
  alt_speed_time_end: number;
  alt_speed_up: number;
  anti_brute_force_enabled: boolean;
  blocklist_enabled: boolean;
  blocklist_size: number;
  blocklist_url: string;
  cache_size_mib: number;
  config_dir: string;
  default_trackers: string;
  dht_enabled: boolean;
  download_dir: string;
  download_dir_free_space: number;
  download_queue_enabled: boolean;
  download_queue_size: number;
  encryption: 'required' | 'preferred' | 'allowed';
  idle_seeding_limit: number;
  idle_seeding_limit_enabled: boolean;
  incomplete_dir: string;
  incomplete_dir_enabled: boolean;
  lpd_enabled: boolean;
  peer_limit_global: number;
  peer_limit_per_torrent: number;
  peer_port_random_on_start: boolean;
  peer_port: number;
  pex_enabled: boolean;
  port_forwarding_enabled: boolean;
  preferred_transports: string[];
  queue_stalled_enabled: boolean;
  queue_stalled_minutes: number;
  rename_partial_files: boolean;
  reqq: number;
  rpc_version_minimum: number;
  rpc_version_semver: string;
  rpc_version: number;
  script_torrent_added_enabled: boolean;
  script_torrent_added_filename: string;
  script_torrent_done_enabled: boolean;
  script_torrent_done_filename: string;
  script_torrent_done_seeding_enabled: boolean;
  script_torrent_done_seeding_filename: string;
  seed_queue_enabled: boolean;
  seed_queue_size: number;
  seed_ratio_limit: number;
  seed_ratio_limited: boolean;
  sequential_download: boolean;
  session_id: string;
  speed_limit_down: number;
  speed_limit_down_enabled: boolean;
  speed_limit_up: number;
  speed_limit_up_enabled: boolean;
  start_added_torrents: boolean;
  tcp_enabled: boolean;
  trash_original_torrent_files: boolean;
  units: SessionUnits;
  utp_enabled: boolean;
  version: string;
};
export type SessionColumn = keyof Session;

export type SessionData = Partial<Session>;
export type SessionUpdate = Partial<
  Omit<
    Session,
    | 'blocklist_size'
    | 'config_dir'
    | 'rpc_version_minimum'
    | 'rpc_version_semver'
    | 'rpc_version'
    | 'session_id'
    | 'tcp_enabled'
    | 'units'
    | 'version'
  >
>;

export type LegacyRpcRequest = {
  method: string;
  arguments?: RpcArguments;
};
export type LegacyRpcResponse<TArguments = RpcArguments> = {
  result: string;
  arguments?: TArguments;
};

export type JsonRpcRequest = {
  jsonrpc: '2.0';
  method: string;
  params?: RpcArguments;
  id: number;
};

export type JsonRpcError = {
  code: number;
  message: string;
  data?: unknown;
};

export type JsonRpcSuccessResponse<TResult = RpcArguments> = {
  jsonrpc: '2.0';
  result: TResult;
  id: number;
};

export type JsonRpcErrorResponse = {
  jsonrpc: '2.0';
  error: JsonRpcError;
  id: number;
};

export type JsonRpcResponse<TResult = RpcArguments> =
  JsonRpcSuccessResponse<TResult> | JsonRpcErrorResponse;

export type RpcResponse<TArguments = RpcArguments> =
  LegacyRpcResponse<TArguments> | JsonRpcSuccessResponse<TArguments>;

export type ProtocolRpcResponse<
  TArguments,
  TJsonRpc extends boolean,
> = TJsonRpc extends true
  ? JsonRpcSuccessResponse<TArguments>
  : LegacyRpcResponse<TArguments>;

export type TorrentId = number | string;
export type TorrentIds = TorrentId | TorrentId[];

// Low, normal and high
export type Priority = -1 | 0 | 1;

export type TorrentFile = {
  begin_piece: number;
  bytes_completed: number;
  end_piece: number;
  length: number;
  name: string;
};

export type TorrentFileStats = {
  bytes_completed: number;
  priority: Priority;
  wanted: boolean;
};

export type TorrentPeer = {
  address: string;
  bytes_to_client: number;
  bytes_to_peer: number;
  client_is_choked: boolean;
  client_is_interested: boolean;
  client_name: string;
  flag_str: string;
  is_downloading_from: boolean;
  is_encrypted: boolean;
  is_incoming: boolean;
  is_uploading_to: boolean;
  is_utp: boolean;
  peer_id: string;
  peer_is_choked: boolean;
  peer_is_interested: boolean;
  port: number;
  progress: number;
  rate_to_client: number;
  rate_to_peer: number;
  supports_holepunch?: boolean;
};

export type TorrentPeersFrom = {
  from_cache: number;
  from_dht: number;
  from_holepunch?: number;
  from_incoming: number;
  from_lpd: number;
  from_ltep: number;
  from_pex: number;
  from_tracker: number;
};

export type TorrentTracker = {
  announce: string;
  id: number;
  scrape: string;
  sitename: string;
  tier: number;
};

export type TorrentTrackerStats = {
  announce: string;
  announce_state: number;
  download_count: number;
  downloader_count: number;
  has_announced: boolean;
  has_scraped: boolean;
  host: string;
  id: number;
  is_backup: boolean;
  last_announce_peer_count: number;
  last_announce_result: string;
  last_announce_start_time: number;
  last_announce_succeeded: boolean;
  last_announce_time: number;
  last_announce_timed_out: boolean;
  last_scrape_result: string;
  last_scrape_start_time: number;
  last_scrape_succeeded: boolean;
  last_scrape_time: number;
  last_scrape_timed_out: boolean;
  leecher_count: number;
  next_announce_time: number;
  next_scrape_time: number;
  scrape: string;
  scrape_state: number;
  seeder_count: number;
  sitename: string;
  tier: number;
};

export type TorrentWebseed = {
  download_bytes_per_second: number;
  is_downloading: boolean;
  url: string;
};

// Transmission only returns the requested fields. The required ones are part of
// TRANSMISSION_BASE_COLUMNS and therefore always requested.
export type Torrent = {
  activity_date?: number;
  added_date?: number;
  availability?: number[];
  bandwidth_priority: Priority;
  bytes_completed?: number[];
  comment?: string;
  corrupt_ever?: number;
  creator?: string;
  date_created?: number;
  desired_available?: number;
  done_date?: number;
  download_dir?: string;
  download_limit?: number;
  download_limited?: boolean;
  downloaded_ever?: number;
  edit_date?: number;
  error: number;
  error_string?: string;
  eta?: number;
  eta_idle?: number;
  file_count?: number;
  file_stats?: TorrentFileStats[];
  files?: TorrentFile[];
  group?: string;
  hash_string?: string;
  have_unchecked?: number;
  have_valid?: number;
  honors_session_limits?: boolean;
  id: number;
  is_finished?: boolean;
  is_private?: boolean;
  is_stalled?: boolean;
  labels: string[];
  left_until_done?: number;
  magnet_link: string;
  manual_announce_time?: number;
  max_connected_peers?: number;
  metadata_percent_complete: number;
  name: string;
  peer_limit?: number;
  peers?: TorrentPeer[];
  peers_connected?: number;
  peers_from?: TorrentPeersFrom;
  peers_getting_from_us?: number;
  peers_sending_to_us?: number;
  percent_complete?: number;
  percent_done: number;
  pieces?: string;
  piece_count?: number;
  piece_size?: number;
  priorities?: Priority[];
  primary_mime_type?: string;
  queue_position?: number;
  rate_download: number;
  rate_upload: number;
  recheck_progress?: number;
  seconds_downloading?: number;
  seconds_seeding?: number;
  seed_idle_limit?: number;
  seed_idle_mode?: number;
  seed_ratio_limit?: number;
  seed_ratio_mode?: number;
  sequential_download?: boolean;
  sequential_download_from_piece?: number;
  size_when_done?: number;
  start_date?: number;
  status: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  torrent_file?: string;
  total_size?: number;
  tracker_list?: string;
  tracker_stats?: TorrentTrackerStats[];
  trackers: TorrentTracker[];
  upload_limit?: number;
  upload_limited?: boolean;
  upload_ratio?: number;
  uploaded_ever?: number;
  wanted?: boolean[];
  webseeds?: string[];
  webseeds_ex?: TorrentWebseed[];
  webseeds_sending_to_us?: number;
};

export type TorrentGetResponse = {
  torrents: Torrent[];
  removed?: number[];
};

export type TorrentSetData = {
  bandwidth_priority?: Priority;
  download_limit?: number;
  download_limited?: boolean;
  files_unwanted?: number[];
  files_wanted?: number[];
  group?: string;
  honors_session_limits?: boolean;
  labels?: string[];
  location?: string;
  peer_limit?: number;
  priority_high?: number[];
  priority_low?: number[];
  priority_normal?: number[];
  queue_position?: number;
  seed_idle_limit?: number;
  seed_idle_mode?: number;
  seed_ratio_limit?: number;
  seed_ratio_mode?: number;
  sequential_download?: boolean;
  sequential_download_from_piece?: number;
  tracker_add?: number[];
  tracker_list?: string;
  tracker_remove?: number[];
  tracker_replace?: number[];
  upload_limit?: number;
  upload_limited?: boolean;
};

export type TorrentSetResponse = Record<string, never>;

type AddTorrentSource =
  | { filename: string; metainfo?: never }
  | { filename?: never; metainfo: string };

export type AddTorrentArguments = AddTorrentSource & {
  bandwidth_priority?: Priority;
  cookies?: string;
  download_dir?: string;
  files_unwanted?: number[];
  files_wanted?: number[];
  labels?: string[];
  paused?: boolean;
  peer_limit?: number;
  priority_high?: number[];
  priority_low?: number[];
  priority_normal?: number[];
  sequential_download?: boolean;
  sequential_download_from_piece?: number;
};

export type AddedTorrent = Required<
  Pick<Torrent, 'id' | 'name' | 'hash_string'>
>;

export type TorrentAddResponse =
  | { torrent_added: AddedTorrent; torrent_duplicate?: never }
  | { torrent_added?: never; torrent_duplicate: AddedTorrent };

export type RemoveTorrentArguments = {
  ids: TorrentId[];
  deleteLocalData?: boolean;
};

export type FreeSpaceArguments = {
  'path': string;
  'size-bytes'?: number;
  'size_bytes'?: number;
  'total_size': number;
};
