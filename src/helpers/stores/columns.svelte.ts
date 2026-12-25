import { LocalStorageStore } from '~helpers/stores/localStorageStore.svelte';
import { sorting } from '~helpers/stores/sorting.svelte';
import config from '~helpers/configHelper';
import { getStoredColumns, UI_COLUMNS } from '~helpers/columnHelper';
import {
  COLUMN_MAP,
  TRANSMISSION_BASE_COLUMNS,
  type TransmissionColumn,
} from '~helpers/constants/columns';
import type { UiColumn } from '~types/config';

const UI_COLUMNS_STORAGE_KEY = 'ui-columns';

class ColumnsStore extends LocalStorageStore<UiColumn[]> {
  constructor() {
    super(UI_COLUMNS_STORAGE_KEY, config.COLUMNS, getStoredColumns);
  }

  get active(): UiColumn[] {
    return this.value.filter((column) => column.enabled);
  }

  get totalSize(): number {
    return this.active.reduce((total, column) => total + column.width, 0);
  }

  setWidth(id: number, width: number): void {
    this.update((columns) =>
      columns.map((column) =>
        column.id === id ? { ...column, width } : column
      )
    );
  }

  getColumnLabel(id: number): string | undefined {
    return UI_COLUMNS.find((column) => column.id === id)?.label;
  }

  get transmissionColumns(): Set<TransmissionColumn> {
    // The list can be sorted by a column that isn't shown
    const ids = [...this.active.map(({ id }) => id), sorting.value.id];
    const mappedColumns = ids.flatMap((id) => COLUMN_MAP[id]);
    return new Set([...mappedColumns, ...TRANSMISSION_BASE_COLUMNS]);
  }
}

export const columns = new ColumnsStore();
