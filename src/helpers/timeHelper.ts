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

export function relativeTime(timestamp: number): string {
  let timeLeft = Date.now() - timestamp;

  const parts = UNITS.map(({ name, duration }) => {
    const count = Math.floor(timeLeft / duration);
    timeLeft %= duration;
    return { count, text: `${count} ${name}${count === 1 ? '' : 's'}` };
  });

  // Nothing is found for times in the future, since those counts are negative
  const largestIndex = parts.findIndex(({ count }) => count > 0);
  if (largestIndex === -1) return 'now';

  const text = parts
    .slice(largestIndex, largestIndex + 2)
    .filter(({ count }) => count > 0)
    .map((part) => part.text)
    .join(' and ');
  return `${text} ago`;
}

// Converts minutes after midnight to HH:MM
export function minutesToTime(minutes: number): string {
  const hours = Math.floor(minutes / MINUTES_PER_HOUR);

  return [hours, minutes % MINUTES_PER_HOUR]
    .map((part) => part.toString().padStart(2, '0'))
    .join(':');
}

// Converts HH:MM to minutes after midnight
export function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map((part) => parseInt(part, 10));
  return hours * MINUTES_PER_HOUR + minutes;
}
