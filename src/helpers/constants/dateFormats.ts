export const DATE_FORMATS = [
  'auto',
  'YYYY-MM-DD',
  'YYYY/MM/DD',
  'DD-MM-YYYY',
  'DD/MM/YYYY',
  'DD.MM.YYYY',
  'MM/DD/YYYY',
] as const;

export type DateFormat = (typeof DATE_FORMATS)[number];

export const TIME_FORMATS = ['auto', '24h', '12h'] as const;

export type TimeFormat = (typeof TIME_FORMATS)[number];
