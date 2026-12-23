import { LocalStorageStore } from '~helpers/stores/localStorageStore.svelte';
import config from '~helpers/configHelper';
import { switchColorsSchema } from '~helpers/configSchemas';

const LOCAL_STORAGE_KEY = 'switchSpeedColors';
const schema = switchColorsSchema.default(config.SWITCH_COLORS);

class SwitchSpeedColorsStore extends LocalStorageStore<typeof schema> {
  constructor() {
    super(LOCAL_STORAGE_KEY, schema);
  }
}

export const switchSpeedColors = new SwitchSpeedColorsStore();
