import { vi } from 'vitest';
import type { SessionData, Torrent } from '~types/transmission';
import { setSession, setTorrents } from '~test/transmission';

type Data = { torrents?: Torrent[]; session?: SessionData };

// Also waits for the answers to the requests that are sent in that time
export async function passTime(milliseconds = 0): Promise<void> {
  await vi.advanceTimersByTimeAsync(milliseconds);
  // The first request also needs a session token
  await vi.advanceTimersByTimeAsync(0);
  await vi.advanceTimersByTimeAsync(0);
}

// New stores that received this data from Transmission
export async function loadStores({ torrents = [], session = {} }: Data = {}) {
  setTorrents(torrents);
  setSession(session);

  const stores = await import('~helpers/stores');
  await passTime();
  return stores;
}
