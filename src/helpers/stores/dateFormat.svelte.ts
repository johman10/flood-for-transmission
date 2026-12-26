import config, { isDateFormat } from '~helpers/configHelper';
import {
  ifValid,
  LocalStorageStore,
} from '~helpers/stores/localStorageStore.svelte';

export const dateFormat = new LocalStorageStore(
  'dateFormat',
  config.DATE_FORMAT,
  ifValid(isDateFormat)
);
