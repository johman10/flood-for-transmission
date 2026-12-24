<script lang="ts" generics="Column extends keyof SessionUpdate">
  import type { Snippet } from 'svelte';
  import type { EventHandler } from 'svelte/elements';
  import Button from '~components/Button';
  import Icon from '~components/Icon';
  import { alerts, modals, session } from '~helpers/stores';
  import type { SettingsValues } from '~types/settings';
  import type { SessionColumn, SessionUpdate } from '~types/transmission';

  type Values = SettingsValues<Column>;
  // Saves the given settings, as far as those changed
  type Save = (columns: readonly Column[]) => Promise<void>;

  type Props = {
    // Used in the messages, for example "speed"
    name: string;
    columns: readonly Column[];
    // Also loaded into the session, but can't be changed
    readonlyColumns?: readonly SessionColumn[];
    onsave?: (changes: SessionUpdate) => void;
    children: Snippet<[Values, Save]>;
  };

  let {
    name,
    columns,
    readonlyColumns = [],
    onsave,
    children,
  }: Props = $props();

  // What Transmission uses, as far as known
  let savedValues: Values | undefined;
  let values = $state<Values>();
  let loadingFailed = $state(false);
  let submitting = $state(false);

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

  const save: Save = async (columnsToSave) => {
    if (!values || !savedValues) return;

    // The props are gone when another page is opened in the meantime
    const handleSave = onsave;
    const changes: Partial<Values> = {};
    for (const column of columnsToSave) {
      // Only settings that aren't in use can be empty, those stay as they were
      if (values[column] === null) values[column] = savedValues[column];
      // Unchanged settings could be changed somewhere else in the meantime
      if (values[column] !== savedValues[column]) {
        changes[column] = values[column];
      }
    }
    if (!Object.keys(changes).length) return;

    // The empty settings are already left out
    await session.update(changes as SessionUpdate);
    savedValues = { ...savedValues, ...changes };
    handleSave?.(changes as SessionUpdate);
  };

  const handleSubmit: EventHandler<SubmitEvent, HTMLFormElement> = async (
    event
  ) => {
    event.preventDefault();
    if (submitting) return;

    const settingsName = name;
    submitting = true;
    try {
      await save(columns);
      alerts.add(`Successfully saved ${settingsName} settings`);
    } catch (error) {
      console.error(error);
      alerts.add(
        `Failed saving ${settingsName} settings, please try again`,
        'negative'
      );
    } finally {
      submitting = false;
    }
  };
</script>

{#if values}
  <form onsubmit={handleSubmit}>
    {@render children(values, save)}

    <div class="buttons">
      <Button priority="tertiary" onclick={modals.close}>Cancel</Button>
      <Button type="submit" priority="primary" loading={submitting}>
        Save settings
      </Button>
    </div>
  </form>
{:else}
  <div class="placeholder">
    {#if loadingFailed}
      <p>The settings couldn't be loaded.</p>
      <Button priority="tertiary" onclick={load}>Try again</Button>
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

  form {
    min-height: 100%;
    display: flex;
    flex-direction: column;
    line-height: 1;
    color: var(--color-modal-text);
  }

  form :global(.checkbox),
  form :global(.select) {
    margin-bottom: 15px;
  }

  .buttons {
    flex-grow: 1;
    align-items: flex-end;
    display: flex;
    justify-content: flex-end;
    gap: 10px;
  }
</style>
