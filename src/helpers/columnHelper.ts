import {
  isBoolean,
  isList,
  isNumber,
  isRecord,
  isString,
} from '~helpers/checkHelper';
import {
  DEFAULT_COLUMN_WIDTH,
  UI_COLUMN,
  type UiColumnDefinition,
} from '~helpers/constants/columns';
import defaults from '~helpers/constants/defaultConfig.json';
import type { UiColumn } from '~types/config';

export const UI_COLUMNS: readonly UiColumnDefinition[] =
  Object.values(UI_COLUMN);

const getDefaultWidth = (label: string): number =>
  defaults.COLUMNS.find((column) => column.label === label)?.width ??
  DEFAULT_COLUMN_WIDTH;

const createColumn = (
  { id, configName }: UiColumnDefinition,
  { width, enabled }: { width?: unknown; enabled: boolean }
): UiColumn => ({
  id,
  width: isNumber(width) ? width : getDefaultWidth(configName),
  enabled,
});

// Every column once, the ones that aren't in the list are disabled at the end
const completeColumns = (columns: UiColumn[]): UiColumn[] => {
  const unique = columns.filter(
    ({ id }, index) => columns.findIndex((column) => column.id === id) === index
  );
  const missing = UI_COLUMNS.filter(
    ({ id }) => !unique.some((column) => column.id === id)
  ).map((definition) => createColumn(definition, { enabled: false }));
  return [...unique, ...missing];
};

const getConfigColumn = (entry: unknown): UiColumn | undefined => {
  // Only a name is enough when the defaults are fine
  const options = isString(entry) ? { label: entry } : entry;
  const { label, width, enabled } = isRecord(options) ? options : {};
  const definition = UI_COLUMNS.find((column) => column.configName === label);
  if (!definition) {
    console.warn(
      `COLUMNS in config.json has an unknown column: ${JSON.stringify(entry)}`
    );
    return undefined;
  }

  if (width !== undefined && !isNumber(width)) {
    console.warn(
      `The width of ${definition.configName} in config.json is invalid`
    );
  }
  if (enabled !== undefined && !isBoolean(enabled)) {
    console.warn(
      `"enabled" of ${definition.configName} in config.json is invalid, it should be true or false`
    );
  }
  return createColumn(definition, {
    width,
    enabled: isBoolean(enabled) ? enabled : true,
  });
};

export const getConfigColumns = (entries: unknown[]): UiColumn[] => {
  if (!entries.length) {
    console.warn('COLUMNS in config.json is empty, using its default value');
  }
  const columns = entries
    .map(getConfigColumn)
    .filter((column) => column !== undefined);
  // An empty list can't be used
  return columns.length
    ? completeColumns(columns)
    : getConfigColumns(defaults.COLUMNS);
};

// Columns can be added, changed or removed since they were stored
export const getStoredColumns = (entries: unknown): UiColumn[] | undefined => {
  if (!isList(entries)) return undefined;

  const columns = entries.filter(isRecord).flatMap((entry) => {
    const definition = UI_COLUMNS.find((column) => column.id === entry.id);
    if (!definition) return [];
    // Older versions added new columns without `enabled`, those were hidden
    const { width, enabled } = entry;
    return [createColumn(definition, { width, enabled: enabled === true })];
  });
  return columns.length ? completeColumns(columns) : undefined;
};
