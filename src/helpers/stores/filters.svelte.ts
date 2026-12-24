import type { LabelFilter, StatusFilter } from '~types/filters';
import type { Priority } from '~types/transmission';

type FilterState = {
  search: string | null;
  status: StatusFilter | null;
  label: LabelFilter | null;
  tracker: string | null;
  priority: Priority | null;
};

class FiltersStore {
  value = $state<FilterState>({
    search: null,
    status: null,
    label: null,
    tracker: null,
    priority: null,
  });

  set(value: FilterState): void {
    this.value = value;
  }
}

export const filters = new FiltersStore();
