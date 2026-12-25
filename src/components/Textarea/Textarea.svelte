<script lang="ts">
  import type { HTMLTextareaAttributes } from 'svelte/elements';

  type Props = Omit<HTMLTextareaAttributes, 'value' | 'oninput'> & {
    value: string | null;
    label?: string;
    hint?: string;
    // Returns a message when the value is invalid
    validate?: (value: string) => string | undefined;
  };

  const defaultId = $props.id();

  let {
    value = $bindable(),
    label,
    hint,
    validate,
    id = defaultId,
    class: className,
    ...rest
  }: Props = $props();

  let textarea: HTMLTextAreaElement;

  $effect(() => {
    textarea.setCustomValidity(validate?.(value ?? '') ?? '');
  });
</script>

<div class="textarea-container">
  {#if label}<label for={id}>{label}</label>{/if}
  <textarea
    rows={4}
    {...rest}
    class={className}
    id={id}
    bind:this={textarea}
    bind:value={value}
  ></textarea>
  {#if hint}<span class="hint">{hint}</span>{/if}
</div>

<style>
  .textarea-container {
    margin-bottom: 15px;
  }

  label {
    display: block;
    font-size: 13px;
    margin-bottom: 3px;
  }

  textarea {
    background: var(--color-input-background);
    border: 1px solid var(--color-input-border);
    color: var(--color-input-text);
    display: block;
    width: 100%;
    font-family: inherit;
    font-size: 14px;
    line-height: 1.4;
    outline: none;
    padding: 7px 12px;
    border-radius: 4px;
    resize: vertical;
    transition-property: background-color, border-color, color;
    transition-duration: 0.25s;
    transition-timing-function: ease-in-out;
  }

  textarea::placeholder {
    color: var(--color-input-placeholder);
  }

  textarea:hover {
    border-color: var(--color-input-border-hover);
    color: var(--color-input-text-hover);
  }

  textarea:active,
  textarea:focus {
    background-color: var(--color-input-background-active);
    border-color: var(--color-input-border-active);
    color: var(--color-input-text-active);
  }

  .hint {
    font-size: 12px;
    display: block;
    margin-top: 5px;
  }
</style>
