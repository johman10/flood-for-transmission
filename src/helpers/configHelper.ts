import { z } from 'zod';
import {
  DEFAULT_COLUMN_WIDTH,
  DEFAULT_SORT_COLUMN_ID,
  UI_COLUMN,
} from '~helpers/constants/columns';
import {
  switchColorsSchema,
  wrapHeaderSchema,
  notation24hSchema,
  showDiskUsageSchema,
  columnEnabledSchema,
  columnWidthSchema,
  configurationSchema,
  darkModeSchema,
  sortDirectionSchema,
  sortingSchema,
  commonPathSchema,
  uiColumnLabelSchema,
  uiColumnSchema,
  unknownRecordSchema,
  type Configuration,
  type UiColumn,
} from '~helpers/configSchemas';
import defaults from '~helpers/constants/defaultConfig.json';

const uiColumns = Object.values(UI_COLUMN);
const uiColumnByLabel = new Map<string, (typeof uiColumns)[number]>(
  uiColumns.map((column) => [column.label, column] as const)
);

function parseConfigValue<T>(
  name: string,
  value: unknown,
  schema: z.ZodType<T>,
  fallback: T
): T {
  const result = schema.safeParse(value);
  if (result.success) {
    return result.data;
  }

  console.warn(
    `${name} in config.json is invalid; using its default value`,
    result.error
  );
  return fallback;
}

function getConfigValue<T>(
  config: Record<string, unknown>,
  name: string,
  schema: z.ZodType<T>,
  fallback: T
): T {
  if (!Object.hasOwn(config, name)) {
    return fallback;
  }

  return parseConfigValue(name, config[name], schema, fallback);
}

function normalizeColumns(configColumns: unknown[]): UiColumn[] {
  const configuredColumns = new Map<
    string,
    { column: UiColumn; index: number }
  >();

  configColumns.forEach((value, index) => {
    const columnResult = unknownRecordSchema.safeParse(value);
    if (!columnResult.success) {
      console.warn(
        `COLUMNS[${index}] in config.json is invalid; dropping the column`,
        columnResult.error
      );
      return;
    }

    const columnConfig = columnResult.data;
    const labelResult = z.string().safeParse(columnConfig.label);
    if (!labelResult.success) {
      console.warn(
        `COLUMNS[${index}].label in config.json is invalid; dropping the column`,
        labelResult.error
      );
      return;
    }

    const label = labelResult.data;
    const uiColumn = uiColumnByLabel.get(label);
    if (!uiColumn) {
      console.warn(
        `${label} in config.json is not recognized; dropping the column`
      );
      return;
    }

    if (configuredColumns.has(label)) {
      console.warn(
        `${label} appears more than once in config.json; dropping the duplicate`
      );
      return;
    }

    const defaultColumn = defaults.COLUMNS.find(
      (column) => column.label === label
    );
    const defaultWidth = defaultColumn?.width ?? DEFAULT_COLUMN_WIDTH;
    const defaultEnabled = defaultColumn?.enabled ?? true;
    const width = Object.hasOwn(columnConfig, 'width')
      ? parseConfigValue(
          `COLUMNS[${index}].width`,
          columnConfig.width,
          columnWidthSchema,
          defaultWidth
        )
      : defaultWidth;
    const enabled = Object.hasOwn(columnConfig, 'enabled')
      ? parseConfigValue(
          `COLUMNS[${index}].enabled`,
          columnConfig.enabled,
          columnEnabledSchema,
          defaultEnabled
        )
      : true;

    configuredColumns.set(label, {
      column: uiColumnSchema.parse({
        ...uiColumn,
        width,
        enabled,
      }),
      index,
    });
  });

  return uiColumns
    .map((uiColumn) => {
      const configuredColumn = configuredColumns.get(uiColumn.label);
      const defaultColumn = defaults.COLUMNS.find(
        (column) => column.label === uiColumn.label
      );

      return uiColumnSchema.parse({
        ...uiColumn,
        ...configuredColumn?.column,
        width:
          configuredColumn?.column.width ??
          defaultColumn?.width ??
          DEFAULT_COLUMN_WIDTH,
        enabled: configuredColumn?.column.enabled ?? false,
      });
    })
    .sort((a, b) => {
      const aIndex = configuredColumns.get(a.label)?.index ?? -1;
      const bIndex = configuredColumns.get(b.label)?.index ?? -1;
      return Number(b.enabled) - Number(a.enabled) || aIndex - bIndex;
    });
}

async function fetchUserConfig(): Promise<Record<string, unknown>> {
  try {
    const response = await fetch('./config.json');
    if (!response.ok) {
      console.info(
        'No config.json found, using default values:\nSee https://github.com/johman10/flood-for-transmission#beta-customization'
      );
      return {};
    }

    const result = unknownRecordSchema.safeParse(await response.json());
    if (!result.success) {
      console.warn(
        'config.json must be an object; using default values',
        result.error
      );
      return {};
    }

    return result.data;
  } catch (error) {
    console.error('Something went wrong while fetching config.json', error);
    return {};
  }
}

const userConfig = await fetchUserConfig();
const defaultSortColumnLabel = uiColumnLabelSchema.parse(defaults.SORT_COLUMN);
const defaultDarkMode = darkModeSchema.parse(defaults.DARK_MODE);
const defaultSortDirection = sortDirectionSchema.parse(defaults.SORT_DIRECTION);
const sortColumnLabel = getConfigValue(
  userConfig,
  'SORT_COLUMN',
  uiColumnLabelSchema,
  defaultSortColumnLabel
);

const configuration: Configuration = configurationSchema.parse({
  DARK_MODE: getConfigValue(
    userConfig,
    'DARK_MODE',
    darkModeSchema,
    defaultDarkMode
  ),
  SWITCH_COLORS: getConfigValue(
    userConfig,
    'SWITCH_COLORS',
    switchColorsSchema,
    defaults.SWITCH_COLORS
  ),
  NOTATION_24H: getConfigValue(
    userConfig,
    'NOTATION_24H',
    notation24hSchema,
    defaults.NOTATION_24H
  ),
  WRAP_HEADER: getConfigValue(
    userConfig,
    'WRAP_HEADER',
    wrapHeaderSchema,
    defaults.WRAP_HEADER
  ),
  COMMON_PATH: getConfigValue(
    userConfig,
    'COMMON_PATH',
    commonPathSchema,
    defaults.COMMON_PATH
  ),
  COLUMNS: normalizeColumns(
    getConfigValue(
      userConfig,
      'COLUMNS',
      z.array(z.unknown()),
      defaults.COLUMNS
    )
  ),
  SORTING: sortingSchema.parse({
    id: uiColumnByLabel.get(sortColumnLabel)?.id ?? DEFAULT_SORT_COLUMN_ID,
    direction: getConfigValue(
      userConfig,
      'SORT_DIRECTION',
      sortDirectionSchema,
      defaultSortDirection
    ),
  }),
  SHOW_DISK_USAGE: getConfigValue(
    userConfig,
    'SHOW_DISK_USAGE',
    showDiskUsageSchema,
    defaults.SHOW_DISK_USAGE
  ),
});

export const PANEL_SHOWN_DEFAULT = window.outerWidth > 550;

export default configuration;
