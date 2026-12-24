<script lang="ts">
  import Checkbox from '~components/Checkbox';
  import Input from '~components/Input';
  import InputPath from '~components/InputPath';
  import { SESSION_COLUMN } from '~helpers/constants/columns';
  import { MAX_IDLE_MINUTES } from '~helpers/constants/limits';
  import Header from './Header.svelte';
  import TransmissionSettingsForm from './TransmissionSettingsForm.svelte';

  const COLUMNS = [
    SESSION_COLUMN.DOWNLOAD_DIR,
    SESSION_COLUMN.START_ADDED,
    SESSION_COLUMN.REMOVE_ADDED,
    SESSION_COLUMN.RENAME_PARTIAL_FILES,
    SESSION_COLUMN.INCOMPLETE_DIR_ENABLED,
    SESSION_COLUMN.INCOMPLETE_DIR,
    SESSION_COLUMN.SCRIPT_DONE_ENABLED,
    SESSION_COLUMN.SCRIPT_DONE,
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
</script>

<TransmissionSettingsForm name="torrent" columns={COLUMNS}>
  {#snippet children(values)}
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
    <Checkbox
      label="Run script when complete:"
      bind:checked={values[SESSION_COLUMN.SCRIPT_DONE_ENABLED]}
    />
    <!-- Can also be the name of a script in the PATH of Transmission -->
    <InputPath
      bind:value={values[SESSION_COLUMN.SCRIPT_DONE]}
      pattern={null}
      required={values[SESSION_COLUMN.SCRIPT_DONE_ENABLED]}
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
  {/snippet}
</TransmissionSettingsForm>
