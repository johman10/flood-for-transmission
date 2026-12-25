import {
  columns,
  darkMode,
  deleteDataByDefault,
  diskUsage,
  paths,
  sorting,
  switchSpeedColors,
  tableHeaderConfig,
  timeConfig,
} from '~helpers/stores';

// The stores of everything that can be set in config.json
const OPTIONS = [
  // Before the sorting, which depends on the visible columns
  columns,
  darkMode,
  deleteDataByDefault,
  diskUsage,
  paths,
  sorting,
  switchSpeedColors,
  tableHeaderConfig,
  timeConfig,
];

// Forgets what was chosen in this browser, so that config.json applies again
export const resetOptions = (): void => {
  OPTIONS.forEach((option) => option.reset());
};
