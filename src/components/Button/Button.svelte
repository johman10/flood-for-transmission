<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { MouseEventHandler } from 'svelte/elements';
  import Icon from '~components/Icon';

  type Props = {
    priority?: 'primary' | 'secondary' | 'tertiary' | 'quaternary';
    type?: 'button' | 'submit';
    loading?: boolean;
    disabled?: boolean;
    onclick?: MouseEventHandler<HTMLButtonElement>;
    children: Snippet;
  };

  let {
    priority = 'primary',
    type = 'button',
    loading = false,
    disabled = false,
    onclick,
    children,
  }: Props = $props();
</script>

<!-- Disabled while loading, so that a form can't be submitted twice -->
<button
  type={type}
  class={['button', priority, { disabled }]}
  disabled={disabled || loading}
  onclick={onclick}
>
  <!-- Keeps its space while loading. Otherwise the buttons next to it move, and
  the second click of a double click ends up on one of those. -->
  <span class={['label', { hidden: loading }]}>{@render children()}</span>
  {#if loading}
    <span class="spinner"><Icon name="SpinnerIcon" /></span>
  {/if}
</button>

<style>
  button {
    border-radius: 4px;
    border: solid 1px currentColor;
    color: #fff;
    font-size: 14px;
    font-weight: 500;
    height: 34px;
    padding: 0 12px;
    position: relative;
    user-select: none;
    fill: currentColor;
    white-space: nowrap;
  }

  button:focus-visible {
    outline: 2px solid var(--color-active);
    outline-offset: 2px;
  }

  button:disabled {
    cursor: default;
  }

  button.disabled {
    opacity: 0.5;
  }

  /* Lets other components lay out the contents, like Select */
  .label {
    display: contents;
  }

  .hidden {
    visibility: hidden;
  }

  .spinner {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  button :global(.icon) {
    width: 12px;
    height: 12px;
  }

  button.primary {
    background: var(--color-button-primary-background);
    border-color: var(--color-button-primary-border);
    text-shadow:
      0 1px 0 var(--color-button-primary-shadow-1),
      0 1px 2px var(--color-button-primary-shadow-2);
  }

  button.secondary {
    background: var(--color-button-secondary-background);
    border-color: var(--color-button-secondary-border);
    text-shadow:
      0 1px 0 var(--color-button-secondary-shadow-1),
      0 1px 2px var(--color-button-secondary-shadow-2);
  }

  button.tertiary {
    background: var(--color-button-tertiary-background);
    border-color: var(--color-button-tertiary-border);
    text-shadow:
      0 1px 0 var(--color-button-tertiary-shadow-1),
      0 1px 2px var(--color-button-tertiary-shadow-2);
  }

  /* TODO: consider removing this, only used in select can be put there instead? */
  button.quaternary {
    background: var(--color-button-quaternary-background);
    border-color: var(--color-button-quaternary-border);
    color: var(--color-button-quaternary-text);
  }
</style>
