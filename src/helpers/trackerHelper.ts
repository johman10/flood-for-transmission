const IPV4_REGEX = /^\d+(\.\d+){3}$/;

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
