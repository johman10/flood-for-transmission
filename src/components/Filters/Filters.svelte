<script lang="ts">
  import { torrents, filters, selectedTorrents } from '~helpers/stores';
  import {
    labelFilter,
    statusFilter,
    priorityFilter,
  } from '~helpers/filterHelper';
  import { UNLABELED } from '~helpers/constants/filters';
  import { t } from '~helpers/translationHelper';
  import FilterList from '~components/Filters/FilterList.svelte';
  import type { FilterOption, LabelFilter, StatusFilter } from '~types/filters';
  import type { Priority, Torrent } from '~types/transmission';

  // Including "All" and "Unlabeled"
  const LABELS_LIMIT = 5;
  // Including "All"
  const TRACKERS_LIMIT = 5;

  const allOption = $derived({
    label: t('filters.all'),
    value: null,
    count: torrents.value.length,
  });

  const statusOptions: FilterOption<StatusFilter>[] = $derived([
    { ...allOption, icon: 'All' },
    { label: t('filters.active'), icon: 'Active', ...getStatus('active') },
    {
      label: t('filters.downloading'),
      icon: 'DownloadSmall',
      ...getStatus('downloading'),
    },
    {
      label: t('filters.complete'),
      icon: 'Completed',
      ...getStatus('complete'),
    },
    { label: t('filters.stopped'), icon: 'StopIcon', ...getStatus('stopped') },
    {
      label: t('filters.checking'),
      icon: 'InformationIcon',
      ...getStatus('checking'),
    },
    { label: t('filters.seeding'), icon: 'SeedsIcon', ...getStatus('seeding') },
    { label: t('filters.error'), icon: 'ErrorIcon', ...getStatus('error') },
  ]);

  const priorityOptions: FilterOption<Priority>[] = $derived([
    allOption,
    { label: t('priorities.high'), ...getPriority(1) },
    { label: t('priorities.normal'), ...getPriority(0) },
    { label: t('priorities.low'), ...getPriority(-1) },
  ]);

  const labelOptions: FilterOption<LabelFilter>[] = $derived([
    allOption,
    { label: t('filters.unlabeled'), ...getLabel(UNLABELED) },
    ...includeSelected(torrents.labels, filters.value.label).map((label) => ({
      label,
      ...getLabel(label),
    })),
  ]);

  const trackerOptions: FilterOption<string>[] = $derived([
    allOption,
    ...includeSelected(torrents.trackers, filters.value.tracker).map(
      (tracker) => ({ label: tracker, ...getTracker(tracker) })
    ),
  ]);

  function getOption<Value>(
    value: Value,
    filter: (value: Value, torrent: Torrent) => boolean
  ) {
    const matches = torrents.value.filter((torrent) => filter(value, torrent));
    return { value, count: matches.length };
  }

  function getStatus(status: StatusFilter) {
    return getOption(status, statusFilter);
  }

  function getPriority(priority: Priority) {
    return getOption(priority, priorityFilter);
  }

  function getLabel(label: LabelFilter) {
    return getOption(label, labelFilter);
  }

  function getTracker(tracker: string) {
    return {
      value: tracker,
      count: torrents.trackerCounts.get(tracker) ?? 0,
    };
  }

  // The selected value can be gone from the torrents, but should still be shown
  function includeSelected(
    values: string[],
    selected: LabelFilter | null
  ): string[] {
    if (typeof selected !== 'string' || values.includes(selected)) {
      return values;
    }
    return [...values, selected];
  }

  const setFilter = <Key extends keyof typeof filters.value>(
    key: Key,
    value: (typeof filters.value)[Key]
  ) => {
    selectedTorrents.clear();
    filters.value[key] = value;
  };
</script>

<div class="wrapper">
  <FilterList
    title={t('filters.byStatus')}
    options={statusOptions}
    selected={filters.value.status}
    onselect={(status: StatusFilter | null) => setFilter('status', status)}
  />
  <FilterList
    title={t('filters.byPriority')}
    options={priorityOptions}
    selected={filters.value.priority}
    onselect={(priority: Priority | null) => setFilter('priority', priority)}
  />
  <FilterList
    title={t('filters.byLabel')}
    options={labelOptions}
    selected={filters.value.label}
    onselect={(label: LabelFilter | null) => setFilter('label', label)}
    limit={LABELS_LIMIT}
  />
  <FilterList
    title={t('filters.byTracker')}
    options={trackerOptions}
    selected={filters.value.tracker}
    onselect={(tracker: string | null) => setFilter('tracker', tracker)}
    limit={TRACKERS_LIMIT}
  />
</div>

<style>
  .wrapper {
    margin: 30px 20px 0;
    color: var(--color-panel-text);
    fill: currentColor;
  }
</style>
