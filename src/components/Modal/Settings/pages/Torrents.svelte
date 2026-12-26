<script lang="ts">
  import Checkbox from '~components/Checkbox';
  import Input from '~components/Input';
  import InputPath from '~components/InputPath';
  import Textarea from '~components/Textarea';
  import { SESSION_COLUMN } from '~helpers/constants/columns';
  import { MAX_IDLE_MINUTES } from '~helpers/constants/limits';
  import { getTrackerListError } from '~helpers/trackerHelper';
  import { t } from '~helpers/translationHelper';
  import type { SettingsValues } from '~types/settings';
  import Header from '~components/Modal/Settings/Header.svelte';
  import TransmissionSettingsForm from '~components/Modal/Settings/TransmissionSettingsForm.svelte';

  const COLUMNS = [
    SESSION_COLUMN.DOWNLOAD_DIR,
    SESSION_COLUMN.START_ADDED,
    SESSION_COLUMN.REMOVE_ADDED,
    SESSION_COLUMN.RENAME_PARTIAL_FILES,
    SESSION_COLUMN.INCOMPLETE_DIR_ENABLED,
    SESSION_COLUMN.INCOMPLETE_DIR,
    SESSION_COLUMN.SCRIPT_DONE_ENABLED,
    SESSION_COLUMN.SCRIPT_DONE,
    SESSION_COLUMN.SCRIPT_ADDED_ENABLED,
    SESSION_COLUMN.SCRIPT_ADDED,
    SESSION_COLUMN.SCRIPT_DONE_SEEDING_ENABLED,
    SESSION_COLUMN.SCRIPT_DONE_SEEDING,
    SESSION_COLUMN.SEQUENTIAL_DOWNLOAD,
    SESSION_COLUMN.DEFAULT_TRACKERS,
    SESSION_COLUMN.SEED_RATIO_LIMITED,
    SESSION_COLUMN.SEED_RATIO_LIMIT,
    SESSION_COLUMN.IDLE_SEEDING_LIMIT_ENABLED,
    SESSION_COLUMN.IDLE_SEEDING_LIMIT,
    SESSION_COLUMN.DOWNLOAD_QUEUE_ENABLED,
    SESSION_COLUMN.DOWNLOAD_QUEUE_SIZE,
    SESSION_COLUMN.SEED_QUEUE_ENABLED,
    SESSION_COLUMN.SEED_QUEUE_SIZE,
    SESSION_COLUMN.QUEUE_STALLED_ENABLED,
    SESSION_COLUMN.QUEUE_STALLED_MINUTES,
  ] as const;
  type Column = (typeof COLUMNS)[number];
</script>

<TransmissionSettingsForm
  savedKey="settings.torrents.saved"
  savingFailedKey="settings.torrents.savingFailed"
  columns={COLUMNS}
>
  {#snippet children(values: SettingsValues<Column>)}
    <Header text={t('settings.torrents.downloading')} />
    <InputPath
      label={t('settings.torrents.downloadTo')}
      bind:value={values[SESSION_COLUMN.DOWNLOAD_DIR]}
      hint={t('settings.torrents.downloadToHint')}
      required
    />
    <Checkbox
      label={t('settings.torrents.start')}
      bind:checked={values[SESSION_COLUMN.START_ADDED]}
    />
    <Checkbox
      label={t('settings.torrents.sequential')}
      hint={t('settings.torrents.sequentialHint')}
      bind:checked={values[SESSION_COLUMN.SEQUENTIAL_DOWNLOAD]}
    />
    <Checkbox
      label={t('settings.torrents.removeFile')}
      bind:checked={values[SESSION_COLUMN.REMOVE_ADDED]}
    />
    <Checkbox
      label={t('settings.torrents.renamePartial')}
      bind:checked={values[SESSION_COLUMN.RENAME_PARTIAL_FILES]}
    />
    <Checkbox
      label={t('settings.torrents.incompleteDirectory')}
      bind:checked={values[SESSION_COLUMN.INCOMPLETE_DIR_ENABLED]}
    />
    <!-- Always required, because Transmission refuses an empty directory -->
    <InputPath
      bind:value={values[SESSION_COLUMN.INCOMPLETE_DIR]}
      hint={t('settings.torrents.incompleteDirectoryHint')}
      required
    />

    <Header text={t('settings.torrents.seeding')} />
    <Checkbox
      label={t('settings.torrents.stopAtRatio')}
      bind:checked={values[SESSION_COLUMN.SEED_RATIO_LIMITED]}
    />
    <Input
      bind:value={values[SESSION_COLUMN.SEED_RATIO_LIMIT]}
      type="number"
      step="0.01"
      required={values[SESSION_COLUMN.SEED_RATIO_LIMITED]}
    />
    <Checkbox
      label={t('settings.torrents.stopWhenIdle')}
      bind:checked={values[SESSION_COLUMN.IDLE_SEEDING_LIMIT_ENABLED]}
    />
    <Input
      bind:value={values[SESSION_COLUMN.IDLE_SEEDING_LIMIT]}
      type="number"
      max={MAX_IDLE_MINUTES}
      required={values[SESSION_COLUMN.IDLE_SEEDING_LIMIT_ENABLED]}
    />

    <Header text={t('settings.torrents.queue')} />
    <Checkbox
      label={t('settings.torrents.limitDownloads')}
      bind:checked={values[SESSION_COLUMN.DOWNLOAD_QUEUE_ENABLED]}
    />
    <Input
      bind:value={values[SESSION_COLUMN.DOWNLOAD_QUEUE_SIZE]}
      type="number"
      required={values[SESSION_COLUMN.DOWNLOAD_QUEUE_ENABLED]}
    />
    <Checkbox
      label={t('settings.torrents.limitSeeding')}
      bind:checked={values[SESSION_COLUMN.SEED_QUEUE_ENABLED]}
    />
    <Input
      bind:value={values[SESSION_COLUMN.SEED_QUEUE_SIZE]}
      type="number"
      required={values[SESSION_COLUMN.SEED_QUEUE_ENABLED]}
    />
    <Checkbox
      label={t('settings.torrents.inactiveAfter')}
      bind:checked={values[SESSION_COLUMN.QUEUE_STALLED_ENABLED]}
    />
    <Input
      bind:value={values[SESSION_COLUMN.QUEUE_STALLED_MINUTES]}
      type="number"
      hint={t('settings.torrents.inactiveAfterHint')}
      required={values[SESSION_COLUMN.QUEUE_STALLED_ENABLED]}
    />

    <Header text={t('settings.torrents.trackers')} />
    <Textarea
      bind:value={values[SESSION_COLUMN.DEFAULT_TRACKERS]}
      label={t('settings.torrents.defaultTrackers')}
      hint={t('settings.torrents.defaultTrackersHint')}
      validate={getTrackerListError}
    />

    <Header text={t('settings.torrents.scripts')} />
    <!-- Can also be the name of a script in the PATH of Transmission -->
    <Checkbox
      label={t('settings.torrents.scriptAdded')}
      bind:checked={values[SESSION_COLUMN.SCRIPT_ADDED_ENABLED]}
    />
    <InputPath
      bind:value={values[SESSION_COLUMN.SCRIPT_ADDED]}
      pattern={null}
      required={values[SESSION_COLUMN.SCRIPT_ADDED_ENABLED]}
    />
    <Checkbox
      label={t('settings.torrents.scriptDownloaded')}
      bind:checked={values[SESSION_COLUMN.SCRIPT_DONE_ENABLED]}
    />
    <InputPath
      bind:value={values[SESSION_COLUMN.SCRIPT_DONE]}
      pattern={null}
      required={values[SESSION_COLUMN.SCRIPT_DONE_ENABLED]}
    />
    <Checkbox
      label={t('settings.torrents.scriptSeeded')}
      bind:checked={values[SESSION_COLUMN.SCRIPT_DONE_SEEDING_ENABLED]}
    />
    <InputPath
      bind:value={values[SESSION_COLUMN.SCRIPT_DONE_SEEDING]}
      pattern={null}
      required={values[SESSION_COLUMN.SCRIPT_DONE_SEEDING_ENABLED]}
    />
  {/snippet}
</TransmissionSettingsForm>
