import config, { isTransferTotals } from '~helpers/configHelper';
import {
  ifValid,
  LocalStorageStore,
} from '~helpers/stores/localStorageStore.svelte';

export const transferTotals = new LocalStorageStore(
  'transferTotals',
  config.TRANSFER_TOTALS,
  ifValid(isTransferTotals)
);
