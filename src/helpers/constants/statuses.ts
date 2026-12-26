import type { TranslationKey } from '~types/translations';

export const STATUS_STOPPED = 'Stopped' as const;
export const STATUS_CHECK_WAITING = 'Check waiting' as const;
export const STATUS_CHECKING = 'Checking' as const;
export const STATUS_DOWNLOAD_WAITING = 'Download waiting' as const;
export const STATUS_DOWNLOADING = 'Downloading' as const;
export const STATUS_SEED_WAITING = 'Seed waiting' as const;
export const STATUS_SEEDING = 'Seeding' as const;
export const STATUSES = [
  STATUS_STOPPED,
  STATUS_CHECK_WAITING,
  STATUS_CHECKING,
  STATUS_DOWNLOAD_WAITING,
  STATUS_DOWNLOADING,
  STATUS_SEED_WAITING,
  STATUS_SEEDING,
] as const;

export const STATUS_TRANSLATIONS: Record<
  (typeof STATUSES)[number],
  TranslationKey
> = {
  [STATUS_STOPPED]: 'statuses.stopped',
  [STATUS_CHECK_WAITING]: 'statuses.checkWaiting',
  [STATUS_CHECKING]: 'statuses.checking',
  [STATUS_DOWNLOAD_WAITING]: 'statuses.downloadWaiting',
  [STATUS_DOWNLOADING]: 'statuses.downloading',
  [STATUS_SEED_WAITING]: 'statuses.seedWaiting',
  [STATUS_SEEDING]: 'statuses.seeding',
};
