import type { TorrentTrackerStats } from '~types/transmission';

const IPV4_REGEX = /^\d+(\.\d+){3}$/;
// Transmission sends this when a tracker didn't share its count
const UNKNOWN_COUNT = -1;
const TRACKER_PROTOCOLS = ['http:', 'https:', 'udp:'];

// Shortens the announce URL to its domain, or null when it isn't a valid URL.
// Transmission accepts and returns those too.
export function trackerStripper(trackerUrl: string): string | null {
  if (!URL.canParse(trackerUrl)) return null;

  const { hostname } = new URL(trackerUrl);
  if (!hostname) return null;

  // IPv6 addresses are wrapped in brackets
  if (hostname.startsWith('[')) return hostname.slice(1, -1);
  if (IPV4_REGEX.test(hostname)) return hostname;

  return hostname.split('.').slice(-2).join('.');
}

// The highest count of all trackers, or undefined when none of them knows it
export function getHighestPeerCount(
  trackerStats: TorrentTrackerStats[] | undefined,
  key: 'seeder_count' | 'leecher_count'
): number | undefined {
  const counts = (trackerStats ?? [])
    .map((stats) => stats[key])
    .filter((count) => count !== UNKNOWN_COUNT);
  return counts.length ? Math.max(...counts) : undefined;
}

// Checks a list with a tracker on every line and blank lines between the groups.
// Transmission silently ignores the whole list when one line is wrong.
export function getTrackerListError(list: string): string | undefined {
  const trackers = new Set<string>();

  for (const [index, line] of list.split('\n').entries()) {
    const tracker = line.trim();
    if (!tracker) continue;

    const url = URL.canParse(tracker) ? new URL(tracker) : undefined;
    if (!url?.hostname || !TRACKER_PROTOCOLS.includes(url.protocol)) {
      return `Line ${index + 1} isn't a valid tracker URL.`;
    }
    if (trackers.has(url.href)) {
      return `The tracker on line ${index + 1} is already in the list.`;
    }
    trackers.add(url.href);
  }
}
