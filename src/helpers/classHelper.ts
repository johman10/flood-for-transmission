import {
  STATUSES,
  STATUS_STOPPED,
  STATUS_DOWNLOADING,
  STATUS_SEEDING,
} from '~helpers/constants/statuses';
import {
  TRANSMISSION_COLUMN_DOWNLOAD_PROGRESS,
  TRANSMISSION_COLUMN_ERROR,
  TRANSMISSION_COLUMN_METADATA_PROGRESS,
  TRANSMISSION_COLUMN_STATUS,
} from '~helpers/constants/columns';
import type { Torrent } from '~types/transmission';

type ProgressClass = '' | 'completed ' | 'metadata ';
type StatusClass = 'error' | 'stopped' | 'active' | 'checking';
type SelectedClass = '' | ' selected';

export type TorrentStatusClass =
  `${ProgressClass} ${StatusClass} ${SelectedClass}`;

function getProgressClass(torrent: Torrent): ProgressClass {
  if (torrent[TRANSMISSION_COLUMN_DOWNLOAD_PROGRESS] === 1) return 'completed ';
  if (torrent[TRANSMISSION_COLUMN_METADATA_PROGRESS] < 1) return 'metadata ';
  return '';
}

function getStatusClass(torrent: Torrent): StatusClass {
  if (torrent[TRANSMISSION_COLUMN_ERROR] > 1) return 'error';

  switch (STATUSES[torrent[TRANSMISSION_COLUMN_STATUS]]) {
    case STATUS_STOPPED:
      return 'stopped';
    case STATUS_DOWNLOADING:
    case STATUS_SEEDING:
      return 'active';
    default:
      return 'checking';
  }
}

export function generateTorrentStatusClass(
  torrent: Torrent,
  selected = false
): TorrentStatusClass {
  const selectedClass: SelectedClass = selected ? ' selected' : '';

  return `${getProgressClass(torrent)} ${getStatusClass(torrent)} ${selectedClass}`;
}
