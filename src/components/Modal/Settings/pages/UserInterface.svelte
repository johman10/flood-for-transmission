<script lang="ts">
  import Button from '~components/Button';
  import Checkbox from '~components/Checkbox';
  import Icon from '~components/Icon';
  import InputMultiple from '~components/InputMultiple';
  import Select from '~components/Select';
  import { orderable } from '~helpers/attachments';
  import { PATH_VALIDATION_REGEX } from '~helpers/constants/paths';
  import {
    columns,
    darkMode,
    deleteDataByDefault,
    diskUsage,
    modals,
    paths,
    sorting,
    switchSpeedColors,
    tableHeaderConfig,
    timeConfig,
  } from '~helpers/stores';
  import Header from '~components/Modal/Settings/Header.svelte';
  import ResetInterface from '~components/Modal/Settings/ResetInterface.svelte';
  import SettingsForm from '~components/Modal/Settings/SettingsForm.svelte';

  const DARK_MODE_OPTIONS = [
    { label: 'Auto', value: 'auto' },
    { label: 'Enabled', value: 'enabled' },
    { label: 'Disabled', value: 'disabled' },
  ] as const;

  // Copies, because changes only apply after saving
  let newDarkMode = $state(darkMode.value);
  let newSwitchSpeedColors = $state(switchSpeedColors.value);
  let newTimeConfig = $state(timeConfig.value);
  let newTableHeaderConfig = $state(tableHeaderConfig.value);
  let newPaths = $state([...paths.value]);
  let newDiskUsage = $state(diskUsage.value);
  let newDeleteDataByDefault = $state(deleteDataByDefault.value);
  let newColumns = $state(columns.value.map((column) => ({ ...column })));

  const moveColumn = (from: number, to: number) => {
    const [column] = newColumns.splice(from, 1);
    newColumns.splice(to, 0, column);
  };

  const save = () => {
    darkMode.set(newDarkMode);
    switchSpeedColors.set(newSwitchSpeedColors);
    timeConfig.set(newTimeConfig);
    tableHeaderConfig.set(newTableHeaderConfig);
    paths.set(newPaths);
    diskUsage.set(newDiskUsage);
    deleteDataByDefault.set(newDeleteDataByDefault);
    columns.set(newColumns);
    sorting.resetIfHidden();

    // Without the empty and duplicate paths
    newPaths = [...paths.value];
  };
</script>

<SettingsForm name="user interface" onsubmit={save}>
  <Header text="Color scheme" />
  <Select
    options={DARK_MODE_OPTIONS}
    bind:value={newDarkMode}
    direction="below"
    label="Dark mode"
  />
  <Checkbox
    label="Switch speed colors"
    hint="This will switch the upload and download colors. Originally green for download and blue for upload."
    bind:checked={newSwitchSpeedColors}
  />

  <Header text="Format" />
  <Checkbox
    label="24-hour notation"
    hint="Will represent time with 24 hours if enabled and 12 hours if disabled"
    bind:checked={newTimeConfig}
  />
  <Checkbox
    label="Wrap overflowing text in table headers"
    hint="Will wrap text in header columns when enabled"
    bind:checked={newTableHeaderConfig}
  />

  <Header text="Common paths" />
  <p class="hint">
    These paths will be shown behind the magnifier where you can select a path.
  </p>
  <InputMultiple
    bind:values={newPaths}
    pattern={PATH_VALIDATION_REGEX}
    validationMessage="This must be an absolute path."
  />
  <Checkbox
    label="Show disk usage"
    hint="Shows disk usage in the sidepanel based on the common paths"
    bind:checked={newDiskUsage}
  />

  <Header text="Removing torrents" />
  <Checkbox
    label="Delete local data by default"
    hint="You can still change this every time you remove torrents"
    bind:checked={newDeleteDataByDefault}
  />

  <Header text="Torrent Columns" />
  <div
    class="columns"
    {@attach orderable({ handle: '.handle', onmove: moveColumn })}
  >
    {#each newColumns as column (column.id)}
      <div class="column">
        <div class="handle"><Icon name="DragHandle" /></div>
        <span class="name">{columns.getColumnLabel(column.id)}</span>
        <Checkbox bind:checked={column.enabled} label="Enabled" />
      </div>
    {/each}
  </div>

  <Header text="Reset" />
  <p class="hint">
    Go back to the default interface settings for this browser. Other browsers
    keep their own settings.
  </p>
  <div class="reset">
    <Button
      priority="tertiary"
      onclick={() => modals.open({ component: ResetInterface })}
    >
      Reset to defaults
    </Button>
  </div>
</SettingsForm>

<style>
  .hint {
    font-size: 12px;
    line-height: 1.5;
    margin-bottom: 8px;
  }

  .reset {
    margin-bottom: 25px;
  }

  .columns {
    margin-bottom: 15px;
    border-radius: 3px;
    overflow: hidden;
  }

  .column {
    display: flex;
    align-items: center;
    background: var(--color-modal-user-interface-column-background);
    border: 1px solid var(--color-modal-user-interface-column-border);
    cursor: move;
    height: 30px;
    padding-right: 5px;
    font-size: 13px;
    user-select: none;
  }

  .handle {
    align-self: stretch;
    display: flex;
    align-items: center;
    padding: 0 8px;
    fill: currentColor;
    /* Otherwise dragging the handle on a touch screen scrolls the page */
    touch-action: none;
  }

  .handle > :global(.icon) {
    width: 12px;
    height: 12px;
  }

  .name {
    flex-grow: 1;
  }

  .column > :global(.checkbox) {
    margin-bottom: 0;
  }

  .column > :global(.checkbox) :global(.indicator) {
    background: var(--color-checkbox-background-dark);
    border-color: var(--color-checkbox-border-dark);
  }
</style>
