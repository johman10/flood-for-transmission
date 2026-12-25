import { isOneOf, isRecord } from '~helpers/checkHelper';
import { UI_COLUMNS } from '~helpers/columnHelper';
import config, { isSortDirection } from '~helpers/configHelper';
import type { UiColumnId } from '~helpers/constants/columns';
import { LocalStorageStore } from '~helpers/stores/localStorageStore.svelte';
import type { Sorting } from '~types/config';

const SORTING_STORAGE_KEY = 'torrent-sorting';

const isColumnId = isOneOf(UI_COLUMNS.map((column) => column.id));

const getStoredSorting = (value: unknown): Sorting | undefined => {
  if (!isRecord(value)) return undefined;

  const { id, direction } = value;
  return {
    id: isColumnId(id) ? id : config.SORTING.id,
    direction: isSortDirection(direction)
      ? direction
      : config.SORTING.direction,
  };
};

class SortingStore extends LocalStorageStore<Sorting> {
  constructor() {
    super(SORTING_STORAGE_KEY, config.SORTING, getStoredSorting);
  }

  updateToColumn(id: UiColumnId): void {
    this.update((sorting) => ({
      id,
      direction:
        sorting.id === id && sorting.direction === 'desc' ? 'asc' : 'desc',
    }));
  }
}

export const sorting = new SortingStore();
