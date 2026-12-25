import type { UiColumnId } from '~helpers/constants/columns';

export type UiColumn = {
  id: UiColumnId;
  width: number;
  enabled: boolean;
};

export type Sorting = {
  id: UiColumnId;
  direction: 'asc' | 'desc';
};
