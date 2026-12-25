import { isListOf, isString } from '~helpers/checkHelper';
import config from '~helpers/configHelper';
import { LocalStorageStore } from '~helpers/stores/localStorageStore.svelte';

const PATHS_STORAGE_KEY = 'paths';

const isPathList = isListOf(isString);

// Without empty and duplicate paths
const cleanPaths = (paths: string[]): string[] => [
  ...new Set(paths.filter(Boolean)),
];

class PathsStore extends LocalStorageStore<string[]> {
  constructor() {
    super(PATHS_STORAGE_KEY, cleanPaths(config.COMMON_PATH), (value) =>
      isPathList(value) ? cleanPaths(value) : undefined
    );
  }

  override set(paths: string[]): void {
    super.set(cleanPaths(paths));
  }
}

export const paths = new PathsStore();
