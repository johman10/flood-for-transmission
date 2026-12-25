import {
  ifValid,
  LocalStorageStore,
} from '~helpers/stores/localStorageStore.svelte';
import { isBoolean } from '~helpers/checkHelper';
import { PANEL_SHOWN_DEFAULT } from '~helpers/configHelper';

const PANEL_SHOWN_STORAGE_KEY = 'panel-shown';

class PanelStore extends LocalStorageStore<boolean> {
  constructor() {
    super(PANEL_SHOWN_STORAGE_KEY, PANEL_SHOWN_DEFAULT, ifValid(isBoolean));
  }

  toggle(): void {
    this.update((value) => !value);
  }

  close(): void {
    this.set(false);
  }
}

export const panel = new PanelStore();
