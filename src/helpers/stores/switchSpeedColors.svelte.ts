import { isBoolean } from '~helpers/checkHelper';
import config from '~helpers/configHelper';
import {
  ifValid,
  LocalStorageStore,
} from '~helpers/stores/localStorageStore.svelte';

export const switchSpeedColors = new LocalStorageStore(
  'switchSpeedColors',
  config.SWITCH_COLORS,
  ifValid(isBoolean)
);
