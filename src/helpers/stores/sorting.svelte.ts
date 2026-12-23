import { LocalStorageStore } from '~helpers/stores/localStorageStore.svelte';
import config from '~helpers/configHelper';
import { sortingSchema } from '~helpers/configSchemas';

const SORTING_STORAGE_KEY = 'torrent-sorting';
const schema = sortingSchema
  .partial()
  .transform((sorting) => ({
    ...config.SORTING,
    ...sorting,
  }))
  .default(config.SORTING);

class SortingStore extends LocalStorageStore<typeof schema> {
  constructor() {
    super(SORTING_STORAGE_KEY, schema);
  }

  updateToColumn(id: number): void {
    this.update((sorting) => ({
      id,
      direction:
        sorting.id === id && sorting.direction === 'desc' ? 'asc' : 'desc',
    }));
  }
}

export const sorting = new SortingStore();
