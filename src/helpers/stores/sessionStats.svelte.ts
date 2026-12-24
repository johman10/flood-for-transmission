import Transmission from '~helpers/Transmission';
import type { JsonRpcSessionStats } from '~types/transmission';

const transmission = new Transmission();
const SESSION_STATS_REQUEST_INTERVAL = 10000;

class SessionStatsStore {
  // Always replaced as a whole and never mutated, so deep reactivity is not needed.
  #state = $state.raw<JsonRpcSessionStats>({});
  #updateSessionTimeout: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    this.#updateSessionStats();
  }

  get value(): JsonRpcSessionStats {
    return this.#state;
  }

  #updateSessionStats = (): void => {
    if (this.#updateSessionTimeout) {
      clearTimeout(this.#updateSessionTimeout);
    }

    transmission
      .getSessionStats()
      .then((result) => {
        this.#state = result;
      })
      // TODO: Error handling
      .catch(console.error)
      .finally(() => {
        this.#updateSessionTimeout = setTimeout(
          this.#updateSessionStats,
          SESSION_STATS_REQUEST_INTERVAL
        );
      });
  };
}

export const sessionStats = new SessionStatsStore();
