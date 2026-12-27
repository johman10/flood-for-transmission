import type { TranslationKey } from '~types/translations';
import type { SessionColumn } from '~types/transmission';

export const TRANSMISSION_COLUMN = {
  ACTIVITY_DATE: 'activity_date',
  ADDED: 'added_date',
  COMMENT: 'comment',
  CREATED: 'date_created',
  DONE: 'done_date',
  DOWNLOAD_DIR: 'download_dir',
  DOWNLOAD_PROGRESS: 'percent_done',
  DOWNLOAD_RATE: 'rate_download',
  DOWNLOADED: 'downloaded_ever',
  DOWNLOADING_FROM: 'peers_sending_to_us',
  ERROR_STRING: 'error_string',
  ERROR: 'error',
  ETA: 'eta',
  FILE_STATS: 'file_stats',
  FILES: 'files',
  HASH: 'hash_string',
  ID: 'id',
  LABELS: 'labels',
  MAGNET_LINK: 'magnet_link',
  METADATA_PROGRESS: 'metadata_percent_complete',
  NAME: 'name',
  PEERS_CONNECTED: 'peers_connected',
  PEERS: 'peers',
  PRIORITY: 'bandwidth_priority',
  PRIVATE: 'is_private',
  QUEUE_POSITION: 'queue_position',
  RATIO: 'upload_ratio',
  RECHECK_PROGRESS: 'recheck_progress',
  SEEDING_TO: 'peers_getting_from_us',
  SIZE: 'size_when_done',
  STATUS: 'status',
  TRACKER_STATS: 'tracker_stats',
  TRACKERS: 'trackers',
  UPLOAD_RATE: 'rate_upload',
  UPLOADED: 'uploaded_ever',
  AVAILABLE: 'desired_available',
  CORRUPT: 'corrupt_ever',
  CREATOR: 'creator',
  FILE_COUNT: 'file_count',
  LEFT_UNTIL_DONE: 'left_until_done',
  PEERS_FROM: 'peers_from',
  PIECE_COUNT: 'piece_count',
  PIECE_SIZE: 'piece_size',
  SECONDS_DOWNLOADING: 'seconds_downloading',
  SECONDS_SEEDING: 'seconds_seeding',
  TOTAL_SIZE: 'total_size',
  DOWNLOAD_LIMIT: 'download_limit',
  DOWNLOAD_LIMIT_ENABLED: 'download_limited',
  UPLOAD_LIMIT: 'upload_limit',
  UPLOAD_LIMIT_ENABLED: 'upload_limited',
  HONORS_SESSION_LIMITS: 'honors_session_limits',
  PEER_LIMIT: 'peer_limit',
  SEED_IDLE_LIMIT: 'seed_idle_limit',
  SEED_IDLE_MODE: 'seed_idle_mode',
  SEED_RATIO_LIMIT: 'seed_ratio_limit',
  SEED_RATIO_MODE: 'seed_ratio_mode',
  SEQUENTIAL_DOWNLOAD: 'sequential_download',
} as const;

export type TransmissionColumn =
  (typeof TRANSMISSION_COLUMN)[keyof typeof TRANSMISSION_COLUMN];

export const SESSION_COLUMN = {
  ALT_SPEED_DOWN: 'alt_speed_down',
  ALT_SPEED_ENABLED: 'alt_speed_enabled',
  ALT_SPEED_TIME_BEGIN: 'alt_speed_time_begin',
  ALT_SPEED_TIME_DAY: 'alt_speed_time_day',
  ALT_SPEED_TIME_ENABLED: 'alt_speed_time_enabled',
  ALT_SPEED_TIME_END: 'alt_speed_time_end',
  ALT_SPEED_UP: 'alt_speed_up',
  ANTI_BRUTE_FORCE_ENABLED: 'anti_brute_force_enabled',
  ANTI_BRUTE_FORCE_THRESHOLD: 'anti_brute_force_threshold',
  BLOCKLIST_ENABLED: 'blocklist_enabled',
  BLOCKLIST_SIZE: 'blocklist_size',
  BLOCKLIST_URL: 'blocklist_url',
  DEFAULT_TRACKERS: 'default_trackers',
  DHT_ENABLED: 'dht_enabled',
  DOWNLOAD_DIR: 'download_dir',
  DOWNLOAD_QUEUE_ENABLED: 'download_queue_enabled',
  DOWNLOAD_QUEUE_SIZE: 'download_queue_size',
  ENCRYPTION: 'encryption',
  IDLE_SEEDING_LIMIT_ENABLED: 'idle_seeding_limit_enabled',
  IDLE_SEEDING_LIMIT: 'idle_seeding_limit',
  INCOMPLETE_DIR_ENABLED: 'incomplete_dir_enabled',
  INCOMPLETE_DIR: 'incomplete_dir',
  LPD_ENABLED: 'lpd_enabled',
  PEER_LIMIT_GLOBAL: 'peer_limit_global',
  PEER_LIMIT_PER_TORRENT: 'peer_limit_per_torrent',
  PEER_PORT_RANDOM_ON_START: 'peer_port_random_on_start',
  PEER_PORT: 'peer_port',
  PEX_ENABLED: 'pex_enabled',
  PORT_FORWARDING_ENABLED: 'port_forwarding_enabled',
  PREFERRED_TRANSPORTS: 'preferred_transports',
  QUEUE_STALLED_ENABLED: 'queue_stalled_enabled',
  QUEUE_STALLED_MINUTES: 'queue_stalled_minutes',
  REMOVE_ADDED: 'trash_original_torrent_files',
  RENAME_PARTIAL_FILES: 'rename_partial_files',
  SCRIPT_ADDED: 'script_torrent_added_filename',
  SCRIPT_ADDED_ENABLED: 'script_torrent_added_enabled',
  SCRIPT_DONE_ENABLED: 'script_torrent_done_enabled',
  SCRIPT_DONE_SEEDING: 'script_torrent_done_seeding_filename',
  SCRIPT_DONE_SEEDING_ENABLED: 'script_torrent_done_seeding_enabled',
  SCRIPT_DONE: 'script_torrent_done_filename',
  SEED_QUEUE_ENABLED: 'seed_queue_enabled',
  SEED_QUEUE_SIZE: 'seed_queue_size',
  SEED_RATIO_LIMIT: 'seed_ratio_limit',
  SEED_RATIO_LIMITED: 'seed_ratio_limited',
  SEQUENTIAL_DOWNLOAD: 'sequential_download',
  SPEED_LIMIT_DOWN_ENABLED: 'speed_limit_down_enabled',
  SPEED_LIMIT_DOWN: 'speed_limit_down',
  SPEED_LIMIT_UP_ENABLED: 'speed_limit_up_enabled',
  SPEED_LIMIT_UP: 'speed_limit_up',
  START_ADDED: 'start_added_torrents',
  UNITS: 'units',
  VERSION: 'version',
} as const;

export const SESSION_BASE_COLUMNS = [
  SESSION_COLUMN.ALT_SPEED_DOWN,
  SESSION_COLUMN.ALT_SPEED_ENABLED,
  SESSION_COLUMN.ALT_SPEED_UP,
  SESSION_COLUMN.SPEED_LIMIT_DOWN_ENABLED,
  SESSION_COLUMN.SPEED_LIMIT_DOWN,
  SESSION_COLUMN.SPEED_LIMIT_UP_ENABLED,
  SESSION_COLUMN.SPEED_LIMIT_UP,
  SESSION_COLUMN.UNITS,
] as const satisfies readonly SessionColumn[];

export type SessionBaseColumn = (typeof SESSION_BASE_COLUMNS)[number];

export const SESSION_STATS_CUMULATIVE_STATS = 'cumulative_stats';
export const SESSION_STATS_CURRENT_STATS = 'current_stats';
export const SESSION_STATS_TOTAL_UPLOAD = 'uploaded_bytes';
export const SESSION_STATS_TOTAL_DOWNLOAD = 'downloaded_bytes';

// The name in config.json never changes, people see the translation
export const UI_COLUMN = {
  ACTIVITY: {
    configName: 'Activity',
    translation: 'columns.activity',
    id: 26,
  },
  ADDED: {
    configName: 'Added',
    translation: 'columns.added',
    id: 1,
  },
  BASE_PATH: {
    configName: 'Base Path',
    translation: 'columns.basePath',
    id: 2,
  },
  COMMENT: {
    configName: 'Comment',
    translation: 'columns.comment',
    id: 3,
  },
  CREATION_DATE: {
    configName: 'Creation Date',
    translation: 'columns.creationDate',
    id: 4,
  },
  DONE: {
    configName: 'Done',
    translation: 'columns.done',
    id: 5,
  },
  DOWNLOAD_SPEED: {
    configName: 'Download Speed',
    translation: 'columns.downloadSpeed',
    id: 6,
  },
  DOWNLOADED: {
    configName: 'Downloaded',
    translation: 'columns.downloaded',
    id: 7,
  },
  ERROR: {
    configName: 'Error',
    translation: 'columns.error',
    id: 8,
  },
  ETA: {
    configName: 'ETA',
    translation: 'columns.eta',
    id: 9,
  },
  FILE_SIZE: {
    configName: 'File Size',
    translation: 'columns.fileSize',
    id: 10,
  },
  HASH: {
    configName: 'Hash',
    translation: 'columns.hash',
    id: 11,
  },
  LABELS: {
    configName: 'Labels',
    translation: 'columns.labels',
    id: 12,
  },
  NAME: {
    configName: 'Name',
    translation: 'columns.name',
    id: 13,
  },
  PEERS: {
    configName: 'Downloading from',
    translation: 'columns.peers',
    id: 14,
  },
  PERCENT_COMPLETE: {
    configName: 'Percent Complete',
    translation: 'columns.percentComplete',
    id: 27,
  },
  PROGRESS_BAR: {
    configName: 'Progress',
    translation: 'columns.progressBar',
    id: 15,
  },
  PRIVATE: {
    configName: 'Private',
    translation: 'columns.private',
    id: 16,
  },
  QUEUE_POSITION: {
    configName: 'Queue Position',
    translation: 'columns.queuePosition',
    id: 17,
  },
  RATIO: {
    configName: 'Ratio',
    translation: 'columns.ratio',
    id: 18,
  },
  SEEDS: {
    configName: 'Seeding to',
    translation: 'columns.seeds',
    id: 19,
  },
  STATUS: {
    configName: 'Status',
    translation: 'columns.status',
    id: 20,
  },
  TOTAL_LEECHERS: {
    configName: 'Total Leechers',
    translation: 'columns.totalLeechers',
    id: 24,
  },
  TOTAL_SEEDERS: {
    configName: 'Total Seeders',
    translation: 'columns.totalSeeders',
    id: 25,
  },
  TRACKERS: {
    configName: 'Trackers',
    translation: 'columns.trackers',
    id: 21,
  },
  UPLOAD_SPEED: {
    configName: 'Upload Speed',
    translation: 'columns.uploadSpeed',
    id: 22,
  },
  UPLOADED: {
    configName: 'Uploaded',
    translation: 'columns.uploaded',
    id: 23,
  },
} as const satisfies Record<
  string,
  { configName: string; translation: TranslationKey; id: number }
>;

export type UiColumnDefinition = (typeof UI_COLUMN)[keyof typeof UI_COLUMN];
export type UiColumnId = UiColumnDefinition['id'];

export const DEFAULT_COLUMN_WIDTH = 100;
export const DEFAULT_SORT_COLUMN_ID = 15;

export const TRANSMISSION_BASE_COLUMNS = [
  TRANSMISSION_COLUMN.DOWNLOAD_PROGRESS,
  TRANSMISSION_COLUMN.DOWNLOAD_RATE,
  TRANSMISSION_COLUMN.ERROR,
  TRANSMISSION_COLUMN.ID,
  TRANSMISSION_COLUMN.LABELS,
  TRANSMISSION_COLUMN.MAGNET_LINK,
  TRANSMISSION_COLUMN.METADATA_PROGRESS,
  TRANSMISSION_COLUMN.NAME,
  TRANSMISSION_COLUMN.PRIORITY,
  TRANSMISSION_COLUMN.STATUS,
  TRANSMISSION_COLUMN.TRACKERS,
  TRANSMISSION_COLUMN.UPLOAD_RATE,
] as const;

// Order in value is important for sorting order, first item will be considered more important when sorting on the related UI column
export const COLUMN_MAP = {
  [UI_COLUMN.ACTIVITY.id]: [TRANSMISSION_COLUMN.ACTIVITY_DATE],
  [UI_COLUMN.ADDED.id]: [TRANSMISSION_COLUMN.ADDED],
  [UI_COLUMN.BASE_PATH.id]: [TRANSMISSION_COLUMN.DOWNLOAD_DIR],
  [UI_COLUMN.COMMENT.id]: [TRANSMISSION_COLUMN.COMMENT],
  [UI_COLUMN.CREATION_DATE.id]: [TRANSMISSION_COLUMN.CREATED],
  [UI_COLUMN.DONE.id]: [TRANSMISSION_COLUMN.DONE],
  [UI_COLUMN.DOWNLOAD_SPEED.id]: [TRANSMISSION_COLUMN.DOWNLOAD_RATE],
  [UI_COLUMN.DOWNLOADED.id]: [TRANSMISSION_COLUMN.DOWNLOADED],
  [UI_COLUMN.ERROR.id]: [TRANSMISSION_COLUMN.ERROR_STRING],
  [UI_COLUMN.ETA.id]: [TRANSMISSION_COLUMN.ETA],
  [UI_COLUMN.FILE_SIZE.id]: [TRANSMISSION_COLUMN.SIZE],
  [UI_COLUMN.HASH.id]: [TRANSMISSION_COLUMN.HASH],
  [UI_COLUMN.LABELS.id]: [TRANSMISSION_COLUMN.LABELS],
  [UI_COLUMN.NAME.id]: [TRANSMISSION_COLUMN.NAME],
  [UI_COLUMN.PEERS.id]: [
    TRANSMISSION_COLUMN.DOWNLOADING_FROM,
    TRANSMISSION_COLUMN.PEERS_CONNECTED,
  ],
  [UI_COLUMN.PERCENT_COMPLETE.id]: [
    TRANSMISSION_COLUMN.DOWNLOAD_PROGRESS,
    TRANSMISSION_COLUMN.METADATA_PROGRESS,
    TRANSMISSION_COLUMN.RECHECK_PROGRESS,
    TRANSMISSION_COLUMN.STATUS,
  ],
  [UI_COLUMN.PRIVATE.id]: [TRANSMISSION_COLUMN.PRIVATE],
  [UI_COLUMN.QUEUE_POSITION.id]: [TRANSMISSION_COLUMN.QUEUE_POSITION],
  [UI_COLUMN.RATIO.id]: [TRANSMISSION_COLUMN.RATIO],
  [UI_COLUMN.SEEDS.id]: [
    TRANSMISSION_COLUMN.SEEDING_TO,
    TRANSMISSION_COLUMN.PEERS_CONNECTED,
  ],
  [UI_COLUMN.STATUS.id]: [TRANSMISSION_COLUMN.STATUS],
  [UI_COLUMN.TOTAL_LEECHERS.id]: [TRANSMISSION_COLUMN.TRACKER_STATS],
  [UI_COLUMN.TOTAL_SEEDERS.id]: [TRANSMISSION_COLUMN.TRACKER_STATS],
  [UI_COLUMN.TRACKERS.id]: [TRANSMISSION_COLUMN.TRACKERS],
  [UI_COLUMN.UPLOAD_SPEED.id]: [TRANSMISSION_COLUMN.UPLOAD_RATE],
  [UI_COLUMN.UPLOADED.id]: [TRANSMISSION_COLUMN.UPLOADED],
  [UI_COLUMN.PROGRESS_BAR.id]: [
    TRANSMISSION_COLUMN.DOWNLOAD_PROGRESS,
    TRANSMISSION_COLUMN.METADATA_PROGRESS,
    TRANSMISSION_COLUMN.RECHECK_PROGRESS,
  ],
} as const satisfies Record<UiColumnId, readonly TransmissionColumn[]>;
