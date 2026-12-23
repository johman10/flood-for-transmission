import { LocalStorageStore } from '~helpers/stores/localStorageStore.svelte';
import config from '~helpers/configHelper';
import { wrapHeaderSchema } from '~helpers/configSchemas';

const LOCAL_STORAGE_KEY = 'tableHeaderConfig';
const schema = wrapHeaderSchema.default(config.WRAP_HEADER);

class TableHeaderConfigStore extends LocalStorageStore<typeof schema> {
  constructor() {
    super(LOCAL_STORAGE_KEY, schema);
  }
}

export const tableHeaderConfig = new TableHeaderConfigStore();
