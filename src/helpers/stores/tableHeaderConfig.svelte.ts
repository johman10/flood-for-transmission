import { isBoolean } from '~helpers/checkHelper';
import config from '~helpers/configHelper';
import {
  ifValid,
  LocalStorageStore,
} from '~helpers/stores/localStorageStore.svelte';

export const tableHeaderConfig = new LocalStorageStore(
  'tableHeaderConfig',
  config.WRAP_HEADER,
  ifValid(isBoolean)
);
