import config, { fromNotation24h, isTimeFormat } from '~helpers/configHelper';
import {
  ifValid,
  LocalStorageStore,
} from '~helpers/stores/localStorageStore.svelte';

const STORAGE_KEY = 'timeFormat';
const OLD_STORAGE_KEY = 'timeConfig';

// Older versions stored if the 24-hour notation was on
const migrate = () => {
  const oldValue = window.localStorage.getItem(OLD_STORAGE_KEY);
  if (oldValue === null) return;

  if (['true', 'false'].includes(oldValue)) {
    const format = fromNotation24h(oldValue === 'true');
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(format));
  }
  window.localStorage.removeItem(OLD_STORAGE_KEY);
};

migrate();

export const timeFormat = new LocalStorageStore(
  STORAGE_KEY,
  config.TIME_FORMAT,
  ifValid(isTimeFormat)
);
