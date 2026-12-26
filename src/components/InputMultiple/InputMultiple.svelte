<script lang="ts">
  import type { InputAddon, TextInputProps } from '~types/input';
  import Input from '~components/Input';
  import { t } from '~helpers/translationHelper';

  type Props = Omit<
    TextInputProps,
    'value' | 'id' | 'addons' | 'input' | 'onpaste'
  > & {
    values: string[];
  };

  const id = $props.id();

  let { values = $bindable(), label, ...rest }: Props = $props();

  // Always show at least one row, without changing the values of the parent
  const rows = $derived(values.length ? values : ['']);

  const setRow = (index: number, value: string | null) => {
    values = rows.map((row, i) => (i === index ? (value ?? '') : row));
  };

  const addEmptyRow = (index: number) => {
    values = [...rows.slice(0, index + 1), '', ...rows.slice(index + 1)];
  };

  const removeRow = (index: number) => {
    values = rows.filter((_, i) => i !== index);
  };

  const handlePaste = (index: number, event: ClipboardEvent) => {
    // Prevent the original value from actually being pasted
    event.preventDefault();

    const pastedValues = (event.clipboardData?.getData('text') ?? '')
      .split('\n')
      .map((value) => value.trim())
      .filter(Boolean);
    // Keep the current row when it's filled, replace it when it's empty
    const keepUntil = rows[index] ? index + 1 : index;
    values = [
      ...rows.slice(0, keepUntil),
      ...pastedValues,
      ...rows.slice(index + 1),
    ];
  };

  const getAddons = (index: number): InputAddon[] => {
    const addAddon: InputAddon = {
      iconName: 'Add',
      label: t('fields.addRow'),
      onclick: () => addEmptyRow(index),
      iconSize: '14px',
    };
    if (index === 0) return [addAddon];

    return [
      {
        iconName: 'Remove',
        label: t('fields.removeRow'),
        onclick: () => removeRow(index),
        iconSize: '14px',
      },
      addAddon,
    ];
  };
</script>

<div class="list">
  {#if label}
    <label class="label" for="{id}-{rows.length - 1}">
      {label}
    </label>
  {/if}
  <!-- Rows are plain text, so there is nothing to identify them by -->
  <!-- eslint-disable-next-line svelte/require-each-key -->
  {#each rows as row, index}
    <Input
      {...rest}
      id="{id}-{index}"
      bind:value={() => row, (value: string | null) => setRow(index, value)}
      addons={getAddons(index)}
      onpaste={(event: ClipboardEvent) => handlePaste(index, event)}
    />
  {/each}
</div>

<style>
  label {
    display: block;
    font-size: 13px;
    margin-bottom: 3px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .list > :global(.input-container) {
    margin: 0 0 8px;
  }
</style>
