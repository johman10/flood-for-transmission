<script lang="ts" generics="Column extends keyof SessionUpdate">
  import type { Snippet } from 'svelte';
  import Button from '~components/Button';
  import Icon from '~components/Icon';
  import { session } from '~helpers/stores';
  import { t } from '~helpers/translationHelper';
  import type { SaveSettings, SettingsValues } from '~types/settings';
  import type { TranslationKey } from '~types/translations';
  import type { SessionColumn, SessionUpdate } from '~types/transmission';
  import SettingsForm from './SettingsForm.svelte';

  type Values = SettingsValues<Column>;

  type Props = {
    savedKey: TranslationKey;
    savingFailedKey: TranslationKey;
    columns: readonly Column[];
    // Also loaded into the session, but can't be changed
    readonlyColumns?: readonly SessionColumn[];
    onsave?: (changes: SessionUpdate) => void;
    children: Snippet<[Values, SaveSettings<Column>]>;
  };

  let {
    savedKey,
    savingFailedKey,
    columns,
    readonlyColumns = [],
    onsave,
    children,
  }: Props = $props();

  // What Transmission uses, as far as known
  let savedValues: Values | undefined;
  let values = $state<Values>();
  let loadingFailed = $state(false);

  const load = async () => {
    loadingFailed = false;
    try {
      const data = await session.addColumns([...columns, ...readonlyColumns]);
      // Transmission returns all the columns that were asked for
      savedValues = Object.fromEntries(
        columns.map((column) => [column, data[column]])
      ) as Values;
      values = { ...savedValues };
    } catch (error) {
      console.error(error);
      loadingFailed = true;
    }
  };
  void load();

  // Not by identity, because some settings are a list
  const isEqual = (a: unknown, b: unknown) =>
    JSON.stringify(a) === JSON.stringify(b);

  const save: SaveSettings<Column> = async (columnsToSave) => {
    if (!values || !savedValues) return;

    // The props are gone when another page is opened in the meantime
    const handleSave = onsave;
    const changes: Partial<Values> = {};
    for (const column of columnsToSave) {
      // Only settings that aren't in use can be empty, those stay as they were
      if (values[column] === null) values[column] = savedValues[column];
      // Unchanged settings could be changed somewhere else in the meantime
      if (!isEqual(values[column], savedValues[column])) {
        const value: unknown = $state.snapshot(values[column]);
        changes[column] = value as Values[Column];
      }
    }
    if (!Object.keys(changes).length) return;

    // The empty settings are already left out
    await session.update(changes as SessionUpdate);
    savedValues = { ...savedValues, ...changes };
    handleSave?.(changes as SessionUpdate);
  };
</script>

{#if values}
  <SettingsForm
    savedKey={savedKey}
    savingFailedKey={savingFailedKey}
    onsubmit={() => save(columns)}
  >
    {@render children(values, save)}
  </SettingsForm>
{:else}
  <div class="placeholder">
    {#if loadingFailed}
      <p>{t('settings.loadingFailed')}</p>
      <Button priority="tertiary" onclick={load}>{t('common.tryAgain')}</Button>
    {:else}
      <Icon name="SpinnerIcon" />
    {/if}
  </div>
{/if}

<style>
  .placeholder {
    min-height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 15px;
    color: var(--color-modal-text);
    font-size: 14px;
    fill: var(--color-modal-loading);
  }

  .placeholder > :global(.icon) {
    height: 30px;
    width: 30px;
  }
</style>
