import {
  STATUS_STOPPED,
  STATUS_CHECK_WAITING,
  STATUS_CHECKING,
  STATUS_DOWNLOAD_WAITING,
  STATUS_DOWNLOADING,
  STATUS_SEED_WAITING,
  STATUS_SEEDING,
  STATUSES,
} from '~helpers/constants/statuses';
import {
  TRANSMISSION_COLUMN_DOWNLOAD_PROGRESS,
  TRANSMISSION_COLUMN_STATUS,
  TRANSMISSION_COLUMN_ERROR,
  TRANSMISSION_COLUMN_NAME,
  TRANSMISSION_COLUMN_LABELS,
  TRANSMISSION_COLUMN_TRACKERS,
  TRANSMISSION_COLUMN_DOWNLOAD_RATE,
  TRANSMISSION_COLUMN_UPLOAD_RATE,
  TRANSMISSION_COLUMN_PRIORITY,
} from '~helpers/constants/columns';
import { UNLABELED } from '~helpers/constants/filters';
import { trackerStripper } from '~helpers/trackerHelper';
import type { LabelFilter, StatusFilter } from '~types/filters';
import type { Priority, Torrent } from '~types/transmission';

export function statusFilter(
  status: StatusFilter | null,
  torrent: Torrent
): boolean {
  const torrentStatus = torrent[TRANSMISSION_COLUMN_STATUS];
  const isDownloading = torrent[TRANSMISSION_COLUMN_DOWNLOAD_RATE] > 0;
  const isUploading = torrent[TRANSMISSION_COLUMN_UPLOAD_RATE] > 0;
  const isChecking = torrentStatus === STATUSES.indexOf(STATUS_CHECKING);

  switch (status) {
    case 'active':
      return isDownloading || isUploading || isChecking;
    case 'downloading':
      return [
        STATUSES.indexOf(STATUS_DOWNLOADING),
        STATUSES.indexOf(STATUS_DOWNLOAD_WAITING),
      ].includes(torrentStatus);
    case 'complete':
      return torrent[TRANSMISSION_COLUMN_DOWNLOAD_PROGRESS] === 1;
    case 'stopped':
      return torrentStatus === STATUSES.indexOf(STATUS_STOPPED);
    case 'checking':
      return [
        STATUSES.indexOf(STATUS_CHECKING),
        STATUSES.indexOf(STATUS_CHECK_WAITING),
      ].includes(torrentStatus);
    case 'seeding':
      return [
        STATUSES.indexOf(STATUS_SEEDING),
        STATUSES.indexOf(STATUS_SEED_WAITING),
      ].includes(torrentStatus);
    case 'error':
      return !!torrent[TRANSMISSION_COLUMN_ERROR];
    default:
      return true;
  }
}

export function searchFilter(query: string | null, torrent: Torrent): boolean {
  if (!query) return true;

  // eslint-disable-next-line no-useless-escape
  const replaceRegex = /[ \[\]\.·_-]/g;
  const searchValue = query.toLowerCase().replace(replaceRegex, '');
  const value = torrent[TRANSMISSION_COLUMN_NAME].toLowerCase().replace(
    replaceRegex,
    ''
  );
  return value.includes(searchValue);
}

export function labelFilter(
  label: LabelFilter | null,
  torrent: Torrent
): boolean {
  if (!label) return true;

  if (label === UNLABELED) {
    return !torrent[TRANSMISSION_COLUMN_LABELS].length;
  }

  return torrent[TRANSMISSION_COLUMN_LABELS].includes(label);
}

export function trackerFilter(
  tracker: string | null,
  torrent: Torrent
): boolean {
  if (!tracker) return true;

  return torrent[TRANSMISSION_COLUMN_TRACKERS].some(
    ({ announce }) => trackerStripper(announce) === tracker
  );
}

export function priorityFilter(
  priority: Priority | null,
  torrent: Torrent
): boolean {
  if (priority === null) return true;

  return torrent[TRANSMISSION_COLUMN_PRIORITY] === priority;
}
