import {
  isBoolean,
  isList,
  isListOf,
  isOneOf,
  isRecord,
  isString,
  type Check,
} from '~helpers/checkHelper';
import { getConfigColumns, UI_COLUMNS } from '~helpers/columnHelper';
import { DEFAULT_SORT_COLUMN_ID } from '~helpers/constants/columns';
import {
  DATE_FORMATS,
  TIME_FORMATS,
  type TimeFormat,
} from '~helpers/constants/dateFormats';
import { LANGUAGES } from '~helpers/constants/languages';
import { TRANSFER_TOTALS } from '~helpers/constants/transferTotals';
import defaults from '~helpers/constants/defaultConfig.json';
import type { Sorting } from '~types/config';

export const isDarkMode = isOneOf(['auto', 'enabled', 'disabled']);
export const isLanguage = isOneOf(LANGUAGES.map(({ code }) => code));
export const isDateFormat = isOneOf(DATE_FORMATS);
export const isTimeFormat = isOneOf(TIME_FORMATS);
export const isTransferTotals = isOneOf(TRANSFER_TOTALS);
export const isSortDirection = isOneOf(['asc', 'desc']);

export const fromNotation24h = (isEnabled: boolean): TimeFormat =>
  isEnabled ? '24h' : '12h';

const fetchUserConfig = async (): Promise<Record<string, unknown>> => {
  try {
    const response = await fetch('./config.json');
    if (!response.ok) {
      console.info(
        'No config.json found, using default values:\nSee https://github.com/johman10/flood-for-transmission#customization'
      );
      return {};
    }

    const userConfig: unknown = await response.json();
    if (isRecord(userConfig)) return userConfig;
    console.warn('config.json must be an object, using default values');
  } catch (error) {
    console.error('Something went wrong while fetching config.json', error);
  }
  return {};
};

const userConfig = await fetchUserConfig();

Object.keys(userConfig)
  .filter((name) => !Object.hasOwn(defaults, name) && name !== 'NOTATION_24H')
  .forEach((name) => console.warn(`${name} in config.json is unknown`));

const getOption = <T>(name: keyof typeof defaults, check: Check<T>): T => {
  const value = userConfig[name];
  if (check(value)) return value;
  if (value !== undefined) {
    console.warn(`${name} in config.json is invalid, using its default value`);
  }

  const defaultValue: unknown = defaults[name];
  if (check(defaultValue)) return defaultValue;
  throw Error(`The default value of ${name} is invalid`);
};

// NOTATION_24H is the old name of TIME_FORMAT. Removing it is a breaking change.
const getTimeFormat = (): TimeFormat => {
  const { NOTATION_24H, TIME_FORMAT } = userConfig;
  if (NOTATION_24H !== undefined) {
    console.warn('NOTATION_24H in config.json is replaced by TIME_FORMAT');
  }
  return TIME_FORMAT === undefined && isBoolean(NOTATION_24H)
    ? fromNotation24h(NOTATION_24H)
    : getOption('TIME_FORMAT', isTimeFormat);
};

const getSorting = (): Sorting => {
  const label = getOption(
    'SORT_COLUMN',
    isOneOf(UI_COLUMNS.map((column) => column.configName))
  );
  return {
    id:
      UI_COLUMNS.find((column) => column.configName === label)?.id ??
      DEFAULT_SORT_COLUMN_ID,
    direction: getOption('SORT_DIRECTION', isSortDirection),
  };
};

export const PANEL_SHOWN_DEFAULT = window.outerWidth > 550;

export default {
  LANGUAGE: getOption('LANGUAGE', isLanguage),
  DARK_MODE: getOption('DARK_MODE', isDarkMode),
  SWITCH_COLORS: getOption('SWITCH_COLORS', isBoolean),
  DATE_FORMAT: getOption('DATE_FORMAT', isDateFormat),
  TIME_FORMAT: getTimeFormat(),
  WRAP_HEADER: getOption('WRAP_HEADER', isBoolean),
  COMMON_PATH: getOption('COMMON_PATH', isListOf(isString)),
  COLUMNS: getConfigColumns(getOption('COLUMNS', isList)),
  SORTING: getSorting(),
  SHOW_DISK_USAGE: getOption('SHOW_DISK_USAGE', isBoolean),
  SHOW_FREE_SPACE: getOption('SHOW_FREE_SPACE', isBoolean),
  TRANSFER_TOTALS: getOption('TRANSFER_TOTALS', isTransferTotals),
  DELETE_LOCAL_DATA_BY_DEFAULT: getOption(
    'DELETE_LOCAL_DATA_BY_DEFAULT',
    isBoolean
  ),
};
