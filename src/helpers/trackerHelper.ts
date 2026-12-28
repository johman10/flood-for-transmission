import { relativeTime, timeUntil } from '~helpers/timeHelper';
import { t } from '~helpers/translationHelper';
import type { TranslationKey } from '~types/translations';
import type { TorrentTracker, TorrentTrackerStats } from '~types/transmission';

const IPV4_REGEX = /^\d+(\.\d+){3}$/;
// Transmission sends this when a tracker didn't share its count
const UNKNOWN_COUNT = -1;
const TRACKER_PROTOCOLS = ['http:', 'https:', 'udp:'];

const MAX_TRACKER_CACHE_SIZE = 10000;
const trackerDomainCache = new Map<string, string | null>();

export function trackerStripper(trackerUrl: string): string | null {
  const cached = trackerDomainCache.get(trackerUrl);
  if (cached !== undefined) return cached;

  const domain = extractTrackerDomain(trackerUrl);

  if (trackerDomainCache.size >= MAX_TRACKER_CACHE_SIZE) {
    trackerDomainCache.clear();
  }

  trackerDomainCache.set(trackerUrl, domain);
  return domain;
}

// Shortens the announce URL to its domain, or null when it isn't a valid URL.
// Transmission accepts and returns those too.
function extractTrackerDomain(trackerUrl: string): string | null {
  if (!URL.canParse(trackerUrl)) return null;

  const { hostname } = new URL(trackerUrl);
  if (!hostname) return null;

  // IPv6 addresses are wrapped in brackets
  if (hostname.startsWith('[')) return hostname.slice(1, -1);
  if (IPV4_REGEX.test(hostname)) return hostname;

  return hostname.split('.').slice(-2).join('.');
}

// The domain of every tracker once. Transmission returns the trackers by
// priority, so the most important one is first.
export function getTrackerDomains(trackers: TorrentTracker[]): string[] {
  const domains = trackers
    .map(({ announce }) => trackerStripper(announce))
    .filter((domain) => domain !== null);
  return [...new Set(domains)];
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

// Returns the URL in a form that can be compared, undefined when it isn't valid
function normalizeTracker(tracker: string): string | undefined {
  const url = URL.canParse(tracker) ? new URL(tracker) : undefined;
  if (!url?.hostname || !TRACKER_PROTOCOLS.includes(url.protocol)) {
    return undefined;
  }
  return url.href;
}

// Checks a list with a tracker on every line and blank lines between the tiers.
// Transmission silently ignores the whole list when one line is wrong.
export function getTrackerListError(list: string): string | undefined {
  const trackers = new Set<string>();

  for (const [index, line] of list.split('\n').entries()) {
    if (!line.trim()) continue;

    const tracker = normalizeTracker(line.trim());
    if (!tracker) return t('trackers.invalidLine', { line: index + 1 });
    if (trackers.has(tracker)) {
      return t('trackers.duplicateLine', { line: index + 1 });
    }
    trackers.add(tracker);
  }
}

// Checks a tracker that is about to be added to the others
export function getNewTrackerError(
  newTracker: string,
  trackers: TorrentTracker[]
): string | undefined {
  // An empty field is reported by the browser
  if (!newTracker.trim()) return undefined;

  const tracker = normalizeTracker(newTracker.trim());
  if (!tracker) return t('trackers.invalid');
  if (trackers.some(({ announce }) => normalizeTracker(announce) === tracker)) {
    return t('trackers.duplicate');
  }
}

// The opposite of what getTrackerListError checks: a tracker on every line and
// blank lines between the tiers
export function getTrackerList(trackers: TorrentTracker[]): string {
  const tiers = new Map<number, string[]>();
  trackers.forEach(({ tier, announce }) =>
    tiers.set(tier, [...(tiers.get(tier) ?? []), announce])
  );
  return [...tiers.values()].map((tier) => tier.join('\n')).join('\n\n');
}

// The values of announce_state
const ANNOUNCE_INACTIVE = 0;
const ANNOUNCE_QUEUED = 2;
const ANNOUNCE_ACTIVE = 3;

export type TrackerStatus = {
  text: string;
  failed: boolean;
  // Counts and times, as far as the tracker shared those
  details: string[];
};

function getStatusText(stats: TorrentTrackerStats): string {
  // Only used when the other trackers in its tier fail
  if (stats.is_backup) return t('trackers.backup');
  if (stats.announce_state === ANNOUNCE_ACTIVE) return t('trackers.announcing');
  if (stats.has_announced && !stats.last_announce_succeeded) {
    if (stats.last_announce_timed_out) return t('trackers.timedOut');
    return stats.last_announce_result || t('trackers.failed');
  }
  if (stats.announce_state === ANNOUNCE_INACTIVE) return t('trackers.inactive');
  if (stats.announce_state === ANNOUNCE_QUEUED) return t('trackers.queued');
  return stats.has_announced
    ? t('trackers.working')
    : t('trackers.notContacted');
}

const getCount = (count: number, key: TranslationKey): string | undefined =>
  count === UNKNOWN_COUNT ? undefined : t(key, { count });

export function getTrackerStatus(stats: TorrentTrackerStats): TrackerStatus {
  const { is_backup, announce_state, has_announced, next_announce_time } =
    stats;
  const failed =
    !is_backup &&
    announce_state !== ANNOUNCE_ACTIVE &&
    has_announced &&
    !stats.last_announce_succeeded;

  const details = [
    getCount(stats.seeder_count, 'trackers.seeds'),
    getCount(stats.leecher_count, 'trackers.leechers'),
    getCount(stats.download_count, 'trackers.downloads'),
    !is_backup && has_announced
      ? t('trackers.lastAnnounce', {
          time: relativeTime(stats.last_announce_time * 1000),
        })
      : undefined,
    next_announce_time > 0
      ? t('trackers.nextAnnounce', { time: timeUntil(next_announce_time) })
      : undefined,
  ].filter((detail) => detail !== undefined);

  return { text: getStatusText(stats), failed, details };
}
