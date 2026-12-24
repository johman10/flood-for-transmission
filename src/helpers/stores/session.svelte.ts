import Transmission from '~helpers/Transmission';
import {
  SESSION_BASE_COLUMNS,
  SESSION_COLUMN,
  SessionBaseColumn,
} from '~helpers/constants/columns';
import type {
  Session,
  SessionColumn,
  SessionData,
  SessionUpdate,
} from '~types/transmission';
import type { SpeedDirection } from '~types/speed';

const transmission = new Transmission();
const SESSION_REQUEST_INTERVAL = 2000;

type SessionState = Pick<Session, SessionBaseColumn> &
  Partial<Omit<Session, SessionBaseColumn>>;

class SessionStore {
  // Always replaced as a whole and never mutated, so deep reactivity is not needed.
  #state = $state.raw<SessionData>({});
  #hasBaseColumns = $state(false);
  #updateSessionTimeout: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    this.updateSession();
  }

  get value(): SessionState | undefined {
    return this.#hasBaseColumns ? (this.#state as SessionState) : undefined;
  }

  set(value: SessionState): void {
    this.#state = value;
    this.#hasBaseColumns = true;
  }

  async addColumns(columns: SessionColumn[]): Promise<SessionData> {
    const result = await transmission.getSession(columns);
    this.#state = { ...this.#state, ...result };
    return this.#state;
  }

  speedLimit(direction: SpeedDirection): number | null | undefined {
    if (!this.#hasBaseColumns) return null;

    const state = this.#state;

    if (state[SESSION_COLUMN.ALT_SPEED_ENABLED]) {
      return state[
        direction === 'upload'
          ? SESSION_COLUMN.ALT_SPEED_UP
          : SESSION_COLUMN.ALT_SPEED_DOWN
      ];
    }

    if (
      direction === 'upload' &&
      state[SESSION_COLUMN.SPEED_LIMIT_UP_ENABLED]
    ) {
      return state[SESSION_COLUMN.SPEED_LIMIT_UP];
    }

    if (
      direction === 'download' &&
      state[SESSION_COLUMN.SPEED_LIMIT_DOWN_ENABLED]
    ) {
      return state[SESSION_COLUMN.SPEED_LIMIT_DOWN];
    }

    return null;
  }

  // Changes the alternative speeds while those are enabled. A limit of null means
  // unlimited, for which the limit itself is left as it is.
  updateSpeedLimit(direction: SpeedDirection, limit: number | null): void {
    const state = this.#state;
    const altSpeed = state[SESSION_COLUMN.ALT_SPEED_ENABLED];
    const enabledKey = altSpeed
      ? SESSION_COLUMN.ALT_SPEED_ENABLED
      : direction === 'upload'
        ? SESSION_COLUMN.SPEED_LIMIT_UP_ENABLED
        : SESSION_COLUMN.SPEED_LIMIT_DOWN_ENABLED;
    const limitKey = altSpeed
      ? direction === 'upload'
        ? SESSION_COLUMN.ALT_SPEED_UP
        : SESSION_COLUMN.ALT_SPEED_DOWN
      : direction === 'upload'
        ? SESSION_COLUMN.SPEED_LIMIT_UP
        : SESSION_COLUMN.SPEED_LIMIT_DOWN;
    const data: SessionUpdate =
      limit === null
        ? { [enabledKey]: false }
        : { [enabledKey]: true, [limitKey]: limit };

    this.#state = { ...state, ...data };
    transmission.setSession(data).catch(() => {
      this.#state = state;
    });
  }

  toggleAltSpeeds(enabled: boolean): void {
    const state = this.#state;
    const data: SessionUpdate = {
      [SESSION_COLUMN.ALT_SPEED_ENABLED]: enabled,
    };

    this.#state = { ...state, ...data };
    transmission.setSession(data).catch(() => {
      this.#state = state;
    });
  }

  getPortTest(): Promise<boolean> {
    return transmission.getPortTest();
  }

  async updateBlocklist(): Promise<void> {
    const size = await transmission.updateBlocklist();
    this.#state = { ...this.#state, [SESSION_COLUMN.BLOCKLIST_SIZE]: size };
  }

  async update(data: SessionUpdate): Promise<void> {
    await transmission.setSession(data);
    this.#state = { ...this.#state, ...data };
  }

  private updateSession = (): void => {
    if (this.#updateSessionTimeout) {
      clearTimeout(this.#updateSessionTimeout);
    }

    transmission
      .getSession(SESSION_BASE_COLUMNS)
      .then((result) => {
        this.#state = {
          ...this.#state,
          ...result,
        };
        this.#hasBaseColumns = true;
      })
      .catch(console.error)
      .finally(() => {
        this.#updateSessionTimeout = setTimeout(
          this.updateSession,
          SESSION_REQUEST_INTERVAL
        );
      });
  };
}

export const session = new SessionStore();
