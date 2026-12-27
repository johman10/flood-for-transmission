import config from '~helpers/configHelper';
import {
  columns,
  darkMode,
  dateFormat,
  deleteDataByDefault,
  diskUsage,
  freeSpaces,
  language,
  paths,
  sorting,
  switchSpeedColors,
  tableHeaderConfig,
  timeFormat,
  transferTotals,
} from '~helpers/stores';

// The stores of everything that can be set in config.json
const OPTIONS = [
  // Before the sorting, which depends on the visible columns
  columns,
  darkMode,
  dateFormat,
  deleteDataByDefault,
  diskUsage,
  freeSpaces,
  language,
  paths,
  sorting,
  switchSpeedColors,
  tableHeaderConfig,
  timeFormat,
  transferTotals,
];

// Forgets what was chosen in this browser, so that config.json applies again
export const resetOptions = async (): Promise<void> => {
  // Resets nothing when this fails
  await language.load(config.LANGUAGE);
  OPTIONS.forEach((option) => option.reset());
};
