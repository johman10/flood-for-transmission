const MINUTES_PER_HOUR = 60;

const MS_PER_SECOND = 1000;
const MS_PER_MINUTE = MS_PER_SECOND * 60;
const MS_PER_HOUR = MS_PER_MINUTE * MINUTES_PER_HOUR;
const MS_PER_DAY = MS_PER_HOUR * 24;

// Ordered from large to small
const UNITS = [
  { name: 'day', duration: MS_PER_DAY },
  { name: 'hour', duration: MS_PER_HOUR },
  { name: 'minute', duration: MS_PER_MINUTE },
  { name: 'second', duration: MS_PER_SECOND },
] as const;

// The largest units of a duration in milliseconds, undefined for less than a second
function getDurationText(
  duration: number,
  unitCount: number
): string | undefined {
  let timeLeft = duration;

  const parts = UNITS.map(({ name, duration: unitDuration }) => {
    const count = Math.floor(timeLeft / unitDuration);
    timeLeft %= unitDuration;
    return { count, text: `${count} ${name}${count === 1 ? '' : 's'}` };
  });

  // Nothing is found for negative durations, since those counts are negative
  const largestIndex = parts.findIndex(({ count }) => count > 0);
  if (largestIndex === -1) return undefined;

  return parts
    .slice(largestIndex, largestIndex + unitCount)
    .filter(({ count }) => count > 0)
    .map((part) => part.text)
    .join(' and ');
}

export function relativeTime(timestamp: number, unitCount = 2): string {
  const text = getDurationText(Date.now() - timestamp, unitCount);
  return text ? `${text} ago` : 'now';
}

// Formats a duration in seconds, as used by Transmission
export function formatDuration(seconds: number): string {
  return getDurationText(seconds * MS_PER_SECOND, 2) ?? '-';
}

// Formats a timestamp in seconds that is still to come
export function timeUntil(timestamp: number, unitCount = 2): string {
  const text = getDurationText(
    timestamp * MS_PER_SECOND - Date.now(),
    unitCount
  );
  return text ? `in ${text}` : 'now';
}

const pad = (value: number): string => value.toString().padStart(2, '0');

// Formats a timestamp in seconds, as used by Transmission
export function formatDate(timestamp: number, notation24h: boolean): string {
  const date = new Date(timestamp * MS_PER_SECOND);
  const hours = date.getHours();
  const day = [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
  ].join('-');
  const minutes = pad(date.getMinutes());

  if (notation24h) return `${day} ${pad(hours)}:${minutes}`;

  // Both midnight and noon are 12
  const period = hours < 12 ? 'a.m.' : 'p.m.';
  return `${day} ${pad(hours % 12 || 12)}:${minutes} ${period}`;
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
