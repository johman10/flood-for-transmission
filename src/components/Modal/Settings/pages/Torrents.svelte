<script lang="ts">
  import Checkbox from '~components/Checkbox';
  import Input from '~components/Input';
  import InputPath from '~components/InputPath';
  import Textarea from '~components/Textarea';
  import { SESSION_COLUMN } from '~helpers/constants/columns';
  import { MAX_IDLE_MINUTES } from '~helpers/constants/limits';
  import { getTrackerListError } from '~helpers/trackerHelper';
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

<TransmissionSettingsForm name="torrent" columns={COLUMNS}>
  {#snippet children(values: SettingsValues<Column>)}
    <Header text="Downloading" />
    <InputPath
      label="Download to"
      bind:value={values[SESSION_COLUMN.DOWNLOAD_DIR]}
      hint="This will be used as the default location for Transmission when adding a new torrent."
      required
    />
    <Checkbox
      label="Start when added"
      bind:checked={values[SESSION_COLUMN.START_ADDED]}
    />
    <Checkbox
      label="Download pieces in order"
      hint="The default for new torrents, this doesn't change existing ones."
      bind:checked={values[SESSION_COLUMN.SEQUENTIAL_DOWNLOAD]}
    />
    <Checkbox
      label="Remove torrent file when added"
      bind:checked={values[SESSION_COLUMN.REMOVE_ADDED]}
    />
    <Checkbox
      label="Append &quot;.part&quot; to incomplete files' names"
      bind:checked={values[SESSION_COLUMN.RENAME_PARTIAL_FILES]}
    />
    <Checkbox
      label="Incomplete directory:"
      bind:checked={values[SESSION_COLUMN.INCOMPLETE_DIR_ENABLED]}
    />
    <!-- Always required, because Transmission refuses an empty directory -->
    <InputPath
      bind:value={values[SESSION_COLUMN.INCOMPLETE_DIR]}
      hint="Will default to the download directory when not enabled"
      required
    />

    <Header text="Seeding" />
    <Checkbox
      label="Stop seeding at ratio:"
      bind:checked={values[SESSION_COLUMN.SEED_RATIO_LIMITED]}
    />
    <Input
      bind:value={values[SESSION_COLUMN.SEED_RATIO_LIMIT]}
      type="number"
      step="0.01"
      required={values[SESSION_COLUMN.SEED_RATIO_LIMITED]}
    />
    <Checkbox
      label="Stop seeding if idle for (min):"
      bind:checked={values[SESSION_COLUMN.IDLE_SEEDING_LIMIT_ENABLED]}
    />
    <Input
      bind:value={values[SESSION_COLUMN.IDLE_SEEDING_LIMIT]}
      type="number"
      max={MAX_IDLE_MINUTES}
      required={values[SESSION_COLUMN.IDLE_SEEDING_LIMIT_ENABLED]}
    />

    <Header text="Queue" />
    <Checkbox
      label="Limit concurrent downloads:"
      bind:checked={values[SESSION_COLUMN.DOWNLOAD_QUEUE_ENABLED]}
    />
    <Input
      bind:value={values[SESSION_COLUMN.DOWNLOAD_QUEUE_SIZE]}
      type="number"
      required={values[SESSION_COLUMN.DOWNLOAD_QUEUE_ENABLED]}
    />
    <Checkbox
      label="Limit concurrent seeding:"
      bind:checked={values[SESSION_COLUMN.SEED_QUEUE_ENABLED]}
    />
    <Input
      bind:value={values[SESSION_COLUMN.SEED_QUEUE_SIZE]}
      type="number"
      required={values[SESSION_COLUMN.SEED_QUEUE_ENABLED]}
    />
    <Checkbox
      label="Consider inactive after (minutes):"
      bind:checked={values[SESSION_COLUMN.QUEUE_STALLED_ENABLED]}
    />
    <Input
      bind:value={values[SESSION_COLUMN.QUEUE_STALLED_MINUTES]}
      type="number"
      hint="Torrents that are inactive for this amount of minutes will not be considered as a concurrent download/seed."
      required={values[SESSION_COLUMN.QUEUE_STALLED_ENABLED]}
    />

    <Header text="Trackers" />
    <Textarea
      bind:value={values[SESSION_COLUMN.DEFAULT_TRACKERS]}
      label="Default trackers"
      hint="All public torrents use these on top of their own trackers. Enter one per line. Trackers directly below each other are backups of one another, a blank line starts a new tier."
      validate={getTrackerListError}
    />

    <Header text="Scripts" />
    <!-- Can also be the name of a script in the PATH of Transmission -->
    <Checkbox
      label="When a torrent is added:"
      bind:checked={values[SESSION_COLUMN.SCRIPT_ADDED_ENABLED]}
    />
    <InputPath
      bind:value={values[SESSION_COLUMN.SCRIPT_ADDED]}
      pattern={null}
      required={values[SESSION_COLUMN.SCRIPT_ADDED_ENABLED]}
    />
    <Checkbox
      label="When a torrent is downloaded:"
      bind:checked={values[SESSION_COLUMN.SCRIPT_DONE_ENABLED]}
    />
    <InputPath
      bind:value={values[SESSION_COLUMN.SCRIPT_DONE]}
      pattern={null}
      required={values[SESSION_COLUMN.SCRIPT_DONE_ENABLED]}
    />
    <Checkbox
      label="When a torrent is done seeding:"
      bind:checked={values[SESSION_COLUMN.SCRIPT_DONE_SEEDING_ENABLED]}
    />
    <InputPath
      bind:value={values[SESSION_COLUMN.SCRIPT_DONE_SEEDING]}
      pattern={null}
      required={values[SESSION_COLUMN.SCRIPT_DONE_SEEDING_ENABLED]}
    />
  {/snippet}
</TransmissionSettingsForm>
