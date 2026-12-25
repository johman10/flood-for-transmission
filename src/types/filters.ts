import type { UNLABELED } from '~helpers/constants/filters';
import type { IconName } from '~types/icons';

export type StatusFilter =
  | 'active'
  | 'downloading'
  | 'complete'
  | 'stopped'
  | 'checking'
  | 'seeding'
  | 'error';

export type LabelFilter = string | typeof UNLABELED;

export type FilterOption<Value> = {
  label: string;
  // Null means that nothing is filtered
  value: Value | null;
  count: number;
  icon?: IconName;
};
