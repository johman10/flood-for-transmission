<script lang="ts">
  import Button from '~components/Button';
  import Checkbox from '~components/Checkbox';
  import Icon from '~components/Icon';
  import InputMultiple from '~components/InputMultiple';
  import Select from '~components/Select';
  import { orderable } from '~helpers/attachments';
  import { DATE_FORMATS, TIME_FORMATS } from '~helpers/constants/dateFormats';
  import { LANGUAGES } from '~helpers/constants/languages';
  import {
    TRANSFER_TOTALS,
    TRANSFER_TOTALS_NAMES,
  } from '~helpers/constants/transferTotals';
  import { PATH_VALIDATION_REGEX } from '~helpers/constants/paths';
  import {
    columns,
    darkMode,
    dateFormat,
    deleteDataByDefault,
    diskUsage,
    freeSpaces,
    language,
    modals,
    paths,
    sorting,
    switchSpeedColors,
    tableHeaderConfig,
    timeFormat,
    transferTotals,
  } from '~helpers/stores';
  import { formatDate, formatTime } from '~helpers/timeHelper';
  import { t } from '~helpers/translationHelper';
  import Header from '~components/Modal/Settings/Header.svelte';
  import ResetInterface from '~components/Modal/Settings/ResetInterface.svelte';
  import SettingsForm from '~components/Modal/Settings/SettingsForm.svelte';

  const languageOptions = LANGUAGES.map(({ code, name }) => ({
    label: name,
    value: code,
  }));
  const darkModeOptions = $derived([
    { label: t('settings.userInterface.darkModeAuto'), value: 'auto' },
    { label: t('settings.userInterface.darkModeEnabled'), value: 'enabled' },
    { label: t('settings.userInterface.darkModeDisabled'), value: 'disabled' },
  ] as const);

  // Shows the difference between days and months, and between 12 and 24 hours
  const exampleDate = new Date(new Date().getFullYear(), 11, 31, 15, 4);
  const toFormatOption = <T,>(value: T, example: string) => ({
    label:
      value === 'auto'
        ? t('settings.userInterface.automaticFormat', { example })
        : example,
    value,
  });
  const dateFormatOptions = $derived(
    DATE_FORMATS.map((format) =>
      toFormatOption(format, formatDate(exampleDate, format))
    )
  );
  const timeFormatOptions = $derived(
    TIME_FORMATS.map((format) =>
      toFormatOption(format, formatTime(exampleDate, format))
    )
  );

  const transferTotalsOptions = $derived(
    TRANSFER_TOTALS.map((value) => ({
      label: t(TRANSFER_TOTALS_NAMES[value]),
      value,
    }))
  );

  // Copies, because changes only apply after saving
  let newLanguage = $state(language.value);
  let newDarkMode = $state(darkMode.value);
  let newSwitchSpeedColors = $state(switchSpeedColors.value);
  let newDateFormat = $state(dateFormat.value);
  let newTimeFormat = $state(timeFormat.value);
  let newTableHeaderConfig = $state(tableHeaderConfig.value);
  let newTransferTotals = $state(transferTotals.value);
  let newPaths = $state([...paths.value]);
  let newDiskUsage = $state(diskUsage.value);
  let newShowFreeSpace = $state(freeSpaces.value);
  let newDeleteDataByDefault = $state(deleteDataByDefault.value);
  let newColumns = $state(columns.value.map((column) => ({ ...column })));

  const moveColumn = (from: number, to: number) => {
    const [column] = newColumns.splice(from, 1);
    newColumns.splice(to, 0, column);
  };

  const save = async () => {
    // Saves nothing when this fails. The choice can change in the meantime.
    const savedLanguage = newLanguage;
    await language.load(savedLanguage);

    language.set(savedLanguage);
    darkMode.set(newDarkMode);
    switchSpeedColors.set(newSwitchSpeedColors);
    dateFormat.set(newDateFormat);
    timeFormat.set(newTimeFormat);
    tableHeaderConfig.set(newTableHeaderConfig);
    transferTotals.set(newTransferTotals);
    paths.set(newPaths);
    diskUsage.set(newDiskUsage);
    freeSpaces.set(newShowFreeSpace);
    deleteDataByDefault.set(newDeleteDataByDefault);
    columns.set(newColumns);
    sorting.resetIfHidden();

    // Without the empty and duplicate paths
    newPaths = [...paths.value];
  };
</script>

<SettingsForm
  savedKey="settings.userInterface.saved"
  savingFailedKey="settings.userInterface.savingFailed"
  onsubmit={save}
>
  <Header text={t('settings.userInterface.language')} />
  <Select
    options={languageOptions}
    bind:value={newLanguage}
    direction="below"
    label={t('settings.userInterface.interfaceLanguage')}
  />

  <Header text={t('settings.userInterface.colorScheme')} />
  <Select
    options={darkModeOptions}
    bind:value={newDarkMode}
    direction="below"
    label={t('settings.userInterface.darkMode')}
  />
  <Checkbox
    label={t('settings.userInterface.switchSpeedColors')}
    hint={t('settings.userInterface.switchSpeedColorsHint')}
    bind:checked={newSwitchSpeedColors}
  />

  <Header text={t('settings.userInterface.format')} />
  <Select
    options={dateFormatOptions}
    bind:value={newDateFormat}
    direction="below"
    label={t('settings.userInterface.dateFormat')}
  />
  <Select
    options={timeFormatOptions}
    bind:value={newTimeFormat}
    direction="below"
    label={t('settings.userInterface.timeFormat')}
  />
  <Checkbox
    label={t('settings.userInterface.wrapHeaders')}
    hint={t('settings.userInterface.wrapHeadersHint')}
    bind:checked={newTableHeaderConfig}
  />

  <Header text={t('settings.userInterface.panel')} />
  <Select
    options={transferTotalsOptions}
    bind:value={newTransferTotals}
    direction="below"
    label={t('settings.userInterface.transferTotals')}
  />
  <p class="hint">
    {t('settings.userInterface.transferTotalsHint')}
  </p>

  <Header text={t('settings.userInterface.paths')} />
  <p class="hint">
    {t('settings.userInterface.pathsHint')}
  </p>
  <InputMultiple
    bind:values={newPaths}
    pattern={PATH_VALIDATION_REGEX}
    validationMessage={t('common.absolutePath')}
  />
  <Checkbox
    label={t('settings.userInterface.diskUsage')}
    hint={t('settings.userInterface.diskUsageHint')}
    bind:checked={newDiskUsage}
  />
  <Checkbox
    label={t('settings.userInterface.freeSpace')}
    hint={t('settings.userInterface.freeSpaceHint')}
    bind:checked={newShowFreeSpace}
  />

  <Header text={t('settings.userInterface.removing')} />
  <Checkbox
    label={t('settings.userInterface.deleteData')}
    hint={t('settings.userInterface.deleteDataHint')}
    bind:checked={newDeleteDataByDefault}
  />

  <Header text={t('settings.userInterface.columns')} />
  <div
    class="columns"
    {@attach orderable({ handle: '.handle', onmove: moveColumn })}
  >
    {#each newColumns as column (column.id)}
      <div class="column">
        <div class="handle"><Icon name="DragHandle" /></div>
        <span class="name">{columns.getColumnLabel(column.id)}</span>
        <Checkbox
          bind:checked={column.enabled}
          label={t('settings.userInterface.columnEnabled')}
        />
      </div>
    {/each}
  </div>

  <Header text={t('settings.userInterface.reset')} />
  <p class="hint">
    {t('settings.userInterface.resetHint')}
  </p>
  <div class="reset">
    <Button
      priority="tertiary"
      onclick={() => modals.open({ component: ResetInterface })}
    >
      {t('settings.userInterface.resetButton')}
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
