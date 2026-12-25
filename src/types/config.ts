import type { UiColumnId, UiColumnLabel } from '~helpers/constants/columns';

export type UiColumn = {
  id: UiColumnId;
  label: UiColumnLabel;
  width: number;
  enabled: boolean;
};

export type Sorting = {
  id: UiColumnId;
  direction: 'asc' | 'desc';
};
