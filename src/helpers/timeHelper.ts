import type { DateFormat, TimeFormat } from '~helpers/constants/dateFormats';
import { language } from '~helpers/stores/language.svelte';

const MINUTES_PER_HOUR = 60;

const MS_PER_SECOND = 1000;
const MS_PER_MINUTE = MS_PER_SECOND * 60;
const MS_PER_HOUR = MS_PER_MINUTE * MINUTES_PER_HOUR;
const MS_PER_DAY = MS_PER_HOUR * 24;

// Ordered from large to small
const UNITS = [
  { unit: 'day', duration: MS_PER_DAY },
  { unit: 'hour', duration: MS_PER_HOUR },
  { unit: 'minute', duration: MS_PER_MINUTE },
  { unit: 'second', duration: MS_PER_SECOND },
] as const;

// Formats the largest unit of a duration in milliseconds, for example
// "5 minutes ago" when the direction is -1 and "in 5 minutes" when it's 1
function formatRelative(duration: number, direction: 1 | -1): string {
  const largest = UNITS.find((unit) => duration >= unit.duration);
  if (!largest) {
    // This is "now", "always" would make it "in 0 seconds"
    const format = new Intl.RelativeTimeFormat(language.current.code, {
      numeric: 'auto',
    });
    return format.format(0, 'second');
  }

  const count = Math.floor(duration / largest.duration);
  const format = new Intl.RelativeTimeFormat(language.current.code, {
    numeric: 'always',
  });
  return format.format(count * direction, largest.unit);
}

// Formats a timestamp in milliseconds that has passed
export const relativeTime = (timestamp: number): string =>
  formatRelative(Date.now() - timestamp, -1);

// Formats a timestamp in seconds that is still to come
export const timeUntil = (timestamp: number): string =>
  formatRelative(timestamp * MS_PER_SECOND - Date.now(), 1);

// Formats a duration in seconds, as used by Transmission, with its two largest
// units
export function formatDuration(seconds: number): string {
  let timeLeft = seconds * MS_PER_SECOND;
  const parts = UNITS.map(({ unit, duration }) => {
    const count = Math.floor(timeLeft / duration);
    timeLeft %= duration;
    return { unit, count };
  });

  // Nothing is found for negative durations, since those counts are negative
  const largestIndex = parts.findIndex(({ count }) => count > 0);
  if (largestIndex === -1) return '-';

  const texts = parts
    .slice(largestIndex, largestIndex + 2)
    .filter(({ count }) => count > 0)
    .map(({ unit, count }) =>
      new Intl.NumberFormat(language.current.code, {
        style: 'unit',
        unit,
        unitDisplay: 'long',
        useGrouping: false,
      }).format(count)
    );
  return new Intl.ListFormat(language.current.code, {
    type: 'conjunction',
  }).format(texts);
}

// The short name of a day, where 0 is Sunday
export function getWeekdayName(weekday: number): string {
  // The first day of this month was a Sunday
  const date = new Date(Date.UTC(2023, 0, 1 + weekday));
  return new Intl.DateTimeFormat(language.current.code, {
    weekday: 'short',
    timeZone: 'UTC',
  }).format(date);
}

const pad = (value: number): string => value.toString().padStart(2, '0');

// The browser knows the region, which the language of the interface doesn't.
// Created once, because the torrent list can have a lot of dates.
const browserDate = new Intl.DateTimeFormat(navigator.language, {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});
const browserTime = new Intl.DateTimeFormat(navigator.language, {
  hour: '2-digit',
  minute: '2-digit',
});

export function formatDate(date: Date, format: DateFormat): string {
  if (format === 'auto') return browserDate.format(date);

  return format
    .replace('YYYY', date.getFullYear().toString())
    .replace('MM', pad(date.getMonth() + 1))
    .replace('DD', pad(date.getDate()));
}

export function formatTime(date: Date, format: TimeFormat): string {
  if (format === 'auto') return browserTime.format(date);

  const hours = date.getHours();
  const minutes = pad(date.getMinutes());
  if (format === '24h') return `${pad(hours)}:${minutes}`;

  // Both midnight and noon are 12
  const period = hours < 12 ? 'a.m.' : 'p.m.';
  return `${pad(hours % 12 || 12)}:${minutes} ${period}`;
}

// Converts minutes after midnight to HH:MM
export function minutesToTime(minutes: number): string {
  const hours = Math.floor(minutes / MINUTES_PER_HOUR);

  return [hours, minutes % MINUTES_PER_HOUR].map(pad).join(':');
}

// Converts HH:MM to minutes after midnight
export function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map((part) => parseInt(part, 10));
  return hours * MINUTES_PER_HOUR + minutes;
}
