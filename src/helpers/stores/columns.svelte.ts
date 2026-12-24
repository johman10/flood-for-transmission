import { LocalStorageStore } from '~helpers/stores/localStorageStore.svelte';
import config from '~helpers/configHelper';
import { uiColumnSchema, type UiColumn } from '~helpers/configSchemas';
import type {
  TransmissionColumn,
  UiColumnDefinition,
} from '~helpers/constants/columns';
import * as columnConstants from '~helpers/constants/columns';
import { z } from 'zod';

const { TRANSMISSION_BASE_COLUMNS, COLUMN_MAP, UI_COLUMN } = columnConstants;

const UI_COLUMNS_STORAGE_KEY = 'ui-columns';

const uiColumnValues: UiColumnDefinition[] = Object.values(UI_COLUMN);
const schema = z.array(uiColumnSchema).default(config.COLUMNS);

class ColumnsStore extends LocalStorageStore<typeof schema> {
  constructor() {
    super(UI_COLUMNS_STORAGE_KEY, schema);
  }

  get active(): UiColumn[] {
    return this.value.filter((column) => column.enabled);
  }

  get totalSize(): number {
    return this.active.reduce((total, column) => total + column.width, 0);
  }

  override set(value: unknown): void {
    const columns = schema.parse(value);
    super.set(columns);
  }

  setWidth(id: number, width: number): void {
    this.update((columns) =>
      columns.map((column) =>
        column.id === id ? { ...column, width } : column
      )
    );
  }

  getColumnLabel(id: number): string | undefined {
    return uiColumnValues.find((column) => column.id === id)?.label;
  }

  get transmissionColumns(): Set<TransmissionColumn> {
    const mappedColumns = this.active.flatMap(
      (column) => COLUMN_MAP[column.id]
    );
    return new Set([...mappedColumns, ...TRANSMISSION_BASE_COLUMNS]);
  }
}

export const columns = new ColumnsStore();
