import { LocalStorageStore } from '~helpers/stores/localStorageStore.svelte';
import config from '~helpers/configHelper';
import { notation24hSchema } from '~helpers/configSchemas';

const LOCAL_STORAGE_KEY = 'timeConfig';
const schema = notation24hSchema.default(config.NOTATION_24H);

class TimeConfigStore extends LocalStorageStore<typeof schema> {
  constructor() {
    super(LOCAL_STORAGE_KEY, schema);
  }
}

export const timeConfig = new TimeConfigStore();
