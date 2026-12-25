import type {
  Torrent,
  TorrentFile,
  TorrentTracker,
  TorrentTrackerStats,
} from '~types/transmission';

// A torrent that is downloaded and seeding
export const createTorrent = (data: Partial<Torrent> = {}): Torrent => ({
  bandwidth_priority: 0,
  error: 0,
  id: 1,
  labels: [],
  magnet_link: 'magnet:?xt=urn:btih:1',
  metadata_percent_complete: 1,
  name: 'Torrent',
  percent_done: 1,
  rate_download: 0,
  rate_upload: 0,
  status: 6,
  trackers: [],
  ...data,
});

// Also has everything that the first page of the details window shows
export const createDetailedTorrent = (data: Partial<Torrent> = {}): Torrent =>
  createTorrent({
    activity_date: 0,
    added_date: 0,
    comment: '',
    corrupt_ever: 0,
    creator: '',
    date_created: 0,
    desired_available: 0,
    done_date: 0,
    download_dir: '/downloads',
    download_limit: 100,
    download_limited: false,
    downloaded_ever: 0,
    error_string: '',
    eta: -1,
    file_count: 1,
    hash_string: '1',
    honors_session_limits: true,
    is_private: false,
    left_until_done: 0,
    peer_limit: 50,
    peers_connected: 0,
    peers_getting_from_us: 0,
    peers_sending_to_us: 0,
    piece_count: 1,
    piece_size: 1,
    queue_position: 0,
    recheck_progress: 0,
    seconds_downloading: 0,
    seconds_seeding: 0,
    seed_idle_limit: 30,
    seed_idle_mode: 0,
    seed_ratio_limit: 2,
    seed_ratio_mode: 0,
    sequential_download: false,
    size_when_done: 1,
    total_size: 1,
    upload_limit: 100,
    upload_limited: false,
    upload_ratio: 0,
    uploaded_ever: 0,
    ...data,
  });

export const createTorrentFile = (
  data: Partial<TorrentFile> = {}
): TorrentFile => ({
  begin_piece: 0,
  bytes_completed: 0,
  end_piece: 1,
  length: 1,
  name: 'file.txt',
  ...data,
});

export const createTracker = (
  data: Partial<TorrentTracker> = {}
): TorrentTracker => ({
  announce: 'https://tracker.example.com/announce',
  id: 0,
  scrape: 'https://tracker.example.com/scrape',
  sitename: 'example',
  tier: 0,
  ...data,
});

// A working tracker that is waiting for its next announce
export const createTrackerStats = (
  data: Partial<TorrentTrackerStats> = {}
): TorrentTrackerStats => ({
  announce: 'https://tracker.example.com/announce',
  announce_state: 1,
  download_count: -1,
  downloader_count: -1,
  has_announced: true,
  has_scraped: true,
  host: 'tracker.example.com:443',
  id: 0,
  is_backup: false,
  last_announce_peer_count: 0,
  last_announce_result: 'Success',
  last_announce_start_time: 0,
  last_announce_succeeded: true,
  last_announce_time: 0,
  last_announce_timed_out: false,
  last_scrape_result: '',
  last_scrape_start_time: 0,
  last_scrape_succeeded: true,
  last_scrape_time: 0,
  last_scrape_timed_out: false,
  leecher_count: -1,
  next_announce_time: 0,
  next_scrape_time: 0,
  scrape: 'https://tracker.example.com/scrape',
  scrape_state: 1,
  seeder_count: -1,
  sitename: 'example',
  tier: 0,
  ...data,
});
