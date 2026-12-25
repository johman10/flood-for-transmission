import { isBoolean } from '~helpers/checkHelper';
import config from '~helpers/configHelper';
import {
  ifValid,
  LocalStorageStore,
} from '~helpers/stores/localStorageStore.svelte';

export const timeConfig = new LocalStorageStore(
  'timeConfig',
  config.NOTATION_24H,
  ifValid(isBoolean)
);
