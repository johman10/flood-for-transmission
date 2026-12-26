<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { EventHandler } from 'svelte/elements';
  import Button from '~components/Button';
  import Icon from '~components/Icon';
  import { alerts, modals } from '~helpers/stores';
  import { t } from '~helpers/translationHelper';

  type Result = void | { keepOpen: boolean };

  type Props = {
    title: string;
    submitLabel: string;
    // Shown when submitting fails
    errorMessage: string;
    // Closes the modal afterwards, unless it should be kept open
    onsubmit: () => Result | Promise<Result>;
    // Hides the fields until their values are loaded
    loading?: boolean;
    // Between the title and the fields
    header?: Snippet;
    // Next to the buttons
    options?: Snippet;
    children: Snippet;
  };

  let {
    title,
    submitLabel,
    errorMessage,
    onsubmit,
    loading = false,
    header,
    options,
    children,
  }: Props = $props();

  let submitting = $state(false);

  // Another modal can be open by the time that submitting is done
  const modal = modals.value;
  const close = () => {
    if (modals.value === modal) modals.close();
  };

  const handleSubmit: EventHandler<SubmitEvent, HTMLFormElement> = async (
    event
  ) => {
    event.preventDefault();
    if (submitting) return;

    submitting = true;
    // The props are gone when the modal is closed in the meantime
    const message = errorMessage;
    try {
      const result = await onsubmit();
      if (!result?.keepOpen) close();
    } catch (error) {
      console.error(error);
      alerts.add(message, 'negative');
    } finally {
      submitting = false;
    }
  };
</script>

<h1>{title}</h1>
{@render header?.()}

<div class={['content', { loading }]}>
  {#if loading}<Icon name="SpinnerIcon" />{/if}
  <form onsubmit={handleSubmit}>
    {@render children()}
    <div class="button-group">
      {@render options?.()}
      <Button priority="tertiary" onclick={close}>{t('common.cancel')}</Button>
      <Button priority="primary" loading={submitting} type="submit">
        {submitLabel}
      </Button>
    </div>
  </form>
</div>

<style>
  h1 {
    color: var(--color-modal-header);
    font-size: 20px;
    font-weight: 500;
    padding: 20px 25px 0;
  }

  .content {
    overflow-y: auto;
    padding: 20px 25px 20px 25px;
    color: var(--color-modal-text);
    position: relative;
  }

  .content.loading {
    display: flex;
    align-items: center;
    justify-content: center;
    fill: var(--color-modal-loading);
  }

  .content > :global(.icon) {
    position: absolute;
    height: 30px;
    width: 30px;
  }

  .content.loading form {
    visibility: hidden;
  }

  .button-group {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    flex-wrap: wrap;
    margin-top: 25px;
    gap: 10px;
  }
</style>
