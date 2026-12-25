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
