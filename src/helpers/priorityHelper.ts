import type { FilePriority } from '~types/priority';
import type { Priority, TorrentFileStats } from '~types/transmission';

export const PRIORITY_LABELS: Record<FilePriority, string> = {
  unwanted: "Don't download",
  [-1]: 'Low',
  0: 'Normal',
  1: 'High',
};

const NEXT_PRIORITY: Record<Priority, Priority> = {
  [-1]: 0,
  0: 1,
  1: -1,
};

const NEXT_FILE_PRIORITY: Record<FilePriority, FilePriority> = {
  ...NEXT_PRIORITY,
  1: 'unwanted',
  unwanted: -1,
};

export const getNextPriority = (priority: Priority): Priority =>
  NEXT_PRIORITY[priority];

export const getNextFilePriority = (priority: FilePriority): FilePriority =>
  NEXT_FILE_PRIORITY[priority];

export const getFilePriority = ({
  wanted,
  priority,
}: TorrentFileStats): FilePriority => (wanted ? priority : 'unwanted');
