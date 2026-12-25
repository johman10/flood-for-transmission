<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { EventHandler } from 'svelte/elements';
  import Button from '~components/Button';
  import { alerts, modals } from '~helpers/stores';

  type Props = {
    // Used in the messages, for example "speed"
    name: string;
    // Saves the settings, throws when that fails
    onsubmit: () => void | Promise<void>;
    children: Snippet;
  };

  let { name, onsubmit, children }: Props = $props();

  let submitting = $state(false);

  const handleSubmit: EventHandler<SubmitEvent, HTMLFormElement> = async (
    event
  ) => {
    event.preventDefault();
    if (submitting) return;

    // The props are gone when another page is opened in the meantime
    const settingsName = name;
    submitting = true;
    try {
      await onsubmit();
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

<form onsubmit={handleSubmit}>
  {@render children()}

  <div class="buttons">
    <Button priority="tertiary" onclick={modals.close}>Cancel</Button>
    <Button type="submit" priority="primary" loading={submitting}>
      Save settings
    </Button>
  </div>
</form>

<style>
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
