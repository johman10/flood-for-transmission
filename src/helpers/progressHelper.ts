import { STATUSES, STATUS_CHECKING } from '~helpers/constants/statuses';
import { TRANSMISSION_COLUMN } from '~helpers/constants/columns';
import type { Torrent } from '~types/transmission';

export type TorrentProgress = Pick<
  Torrent,
  'status' | 'percent_done' | 'metadata_percent_complete' | 'recheck_progress'
>;

// The progress, from 0 to 1, of what the torrent is currently doing
export function getProgress(torrent: TorrentProgress): number {
  if (STATUSES[torrent[TRANSMISSION_COLUMN.STATUS]] === STATUS_CHECKING) {
    return torrent[TRANSMISSION_COLUMN.RECHECK_PROGRESS] ?? 0;
  }
  if (torrent[TRANSMISSION_COLUMN.METADATA_PROGRESS] < 1) {
    return torrent[TRANSMISSION_COLUMN.METADATA_PROGRESS];
  }
  return torrent[TRANSMISSION_COLUMN.DOWNLOAD_PROGRESS];
}
