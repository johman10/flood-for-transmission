import { LocalStorageStore } from '~helpers/stores/localStorageStore.svelte';
import config from '~helpers/configHelper';
import { showDiskUsageSchema } from '~helpers/configSchemas';

const LOCAL_STORAGE_KEY = 'diskUsage';
const schema = showDiskUsageSchema.default(config.SHOW_DISK_USAGE);

class DiskUsageStore extends LocalStorageStore<typeof schema> {
  constructor() {
    super(LOCAL_STORAGE_KEY, schema);
  }
}

export const diskUsage = new DiskUsageStore();
