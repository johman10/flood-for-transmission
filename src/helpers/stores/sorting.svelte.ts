import { isOneOf, isRecord } from '~helpers/checkHelper';
import { UI_COLUMNS } from '~helpers/columnHelper';
import config, { isSortDirection } from '~helpers/configHelper';
import type { UiColumnId } from '~helpers/constants/columns';
import { columns } from '~helpers/stores/columns.svelte';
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

// Sorting by a hidden column looks random, because nothing shows how it's sorted
const getVisibleSorting = (sorting: Sorting): Sorting => {
  const ids = columns.active.map(({ id }) => id);
  if (ids.includes(sorting.id)) return sorting;
  if (ids.includes(config.SORTING.id)) return config.SORTING;
  return { ...config.SORTING, id: ids[0] ?? config.SORTING.id };
};

class SortingStore extends LocalStorageStore<Sorting> {
  constructor() {
    super(SORTING_STORAGE_KEY, getVisibleSorting(config.SORTING), (value) => {
      const sorting = getStoredSorting(value);
      return sorting && getVisibleSorting(sorting);
    });
  }

  override reset(): void {
    // Other columns can be visible than when the app started
    super.reset(getVisibleSorting(config.SORTING));
  }

  // Call this after changing which columns are visible
  resetIfHidden(): void {
    this.update(getVisibleSorting);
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
