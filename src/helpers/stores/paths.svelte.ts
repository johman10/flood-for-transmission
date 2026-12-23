import { LocalStorageStore } from '~helpers/stores/localStorageStore.svelte';
import config from '~helpers/configHelper';
import { commonPathSchema } from '~helpers/configSchemas';

const PATHS_STORAGE_KEY = 'paths';
const schema = commonPathSchema.default(config.COMMON_PATH);

class PathsStore extends LocalStorageStore<typeof schema> {
  constructor() {
    super(PATHS_STORAGE_KEY, schema);
  }

  override set(value: unknown): void {
    super.set(schema.parse(value).filter(Boolean));
  }

  add(path: string): void {
    this.update((paths) => [...paths, path]);
  }

  remove(removingPath: string): void {
    this.update((paths) => paths.filter((path) => path !== removingPath));
  }
}

export const paths = new PathsStore();
