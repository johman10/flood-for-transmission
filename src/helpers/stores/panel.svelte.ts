import { LocalStorageStore } from '~helpers/stores/localStorageStore.svelte';
import { PANEL_SHOWN_DEFAULT } from '~helpers/configHelper';
import { panelShownSchema } from '~helpers/configSchemas';

const PANEL_SHOWN_STORAGE_KEY = 'panel-shown';
const schema = panelShownSchema.default(PANEL_SHOWN_DEFAULT);

class PanelStore extends LocalStorageStore<typeof schema> {
  constructor() {
    super(PANEL_SHOWN_STORAGE_KEY, schema);
  }

  toggle(): void {
    this.update((value) => !value);
  }

  close(): void {
    this.set(false);
  }
}

export const panel = new PanelStore();
