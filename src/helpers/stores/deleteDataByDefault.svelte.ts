import { isBoolean } from '~helpers/checkHelper';
import config from '~helpers/configHelper';
import {
  ifValid,
  LocalStorageStore,
} from '~helpers/stores/localStorageStore.svelte';

export const deleteDataByDefault = new LocalStorageStore(
  'deleteDataByDefault',
  config.DELETE_LOCAL_DATA_BY_DEFAULT,
  ifValid(isBoolean)
);
