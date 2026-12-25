<script lang="ts" generics="Value extends string | number">
  import { fly } from 'svelte/transition';
  import { clickOutside, escapeKey } from '~helpers/attachments';
  import Icon from '~components/Icon';
  import Button from '~components/Button';

  type Option = {
    label: string;
    value: Value;
  };

  type Props = {
    options: readonly Option[];
    // Leave out to use the select as a trigger, it then always shows the placeholder
    value?: Value | null;
    onchange?: (value: Value) => void;
    placeholder?: string;
    direction?: 'above' | 'below';
    label?: string;
    hint?: string;
  };

  let {
    options,
    value = $bindable(),
    onchange,
    placeholder = '',
    direction = 'above',
    label,
    hint,
  }: Props = $props();

  let open = $state(false);
  let position = $state({ left: 0, top: 0, width: 0 });
  let selectElement: HTMLElement;

  const selectedLabel = $derived(
    options.find((option) => option.value === value)?.label
  );

  const close = () => {
    open = false;
  };

  const toggle = () => {
    if (!open) {
      const { left, top, bottom, width } =
        selectElement.getBoundingClientRect();
      position = { left, top: direction === 'above' ? top : bottom, width };
    }
    open = !open;
  };

  const handleSelect = (newValue: Value) => {
    close();
    if (value !== undefined) value = newValue;
    onchange?.(newValue);
  };
</script>

<svelte:window onresize={close} onscrollcapture={close} />

<div
  class={['select', { open }]}
  bind:this={selectElement}
  {@attach clickOutside(close)}
  {@attach open && escapeKey(close)}
>
  {#if label}
    <div class="label" onclick={toggle}>{label}</div>
  {/if}

  <Button onclick={toggle} priority="quaternary">
    <div class="content">
      {selectedLabel ?? placeholder}
    </div>
    <div class={['arrow', { open }]}>
      <Icon name="Chevron" />
    </div>
  </Button>

  {#if open}
    <!-- A popover is not cut off by the modal around it -->
    <div
      popover="manual"
      class={['options', direction]}
      style:left="{position.left}px"
      style:top="{position.top}px"
      style:width="{position.width}px"
      {@attach (node: HTMLElement) => node.showPopover()}
      transition:fly={{ duration: 125, y: -20 }}
    >
      {#each options as option (option.value)}
        <button
          type="button"
          class="option"
          onclick={() => handleSelect(option.value)}
        >
          {option.label}
        </button>
      {/each}
    </div>
  {/if}

  {#if hint}<span class="hint">{hint}</span>{/if}
</div>

<style>
  .select {
    position: relative;
  }

  .select > :global(.button) {
    fill: var(--color-select-icon);
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0;
    width: 100%;
    transition-property: background-color, border-color, color;
    transition-duration: 0.25s;
    transition-timing-function: ease-in-out;
  }

  /* Looks like an input that has the focus */
  .select.open > :global(.button),
  .select > :global(.button:focus-visible) {
    background-color: var(--color-input-background-active);
    border-color: var(--color-input-border-active);
    color: var(--color-input-text-active);
    outline: none;
  }

  .label {
    display: block;
    font-size: 13px;
    margin-bottom: 3px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    cursor: pointer;
  }

  .hint {
    font-size: 12px;
    display: block;
    margin-top: 5px;
  }

  .content {
    padding: 5px 12px;
  }

  .arrow {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 34px;
    height: 100%;
    border-left: solid 1px var(--color-select-border);
    transition: transform 250ms;
  }

  .arrow.open {
    transform: rotate(180deg);
  }

  .options {
    position: fixed;
    inset: auto;
    margin: 0;
    border: 0;
    background-color: var(--color-select-option-background);
    color: #fff;
    padding: 9px 0;
    border-radius: 5px;
  }

  .options.above {
    transform: translateY(calc(-100% - 5px));
  }

  .options.below {
    transform: translateY(5px);
  }

  .option {
    display: block;
    width: 100%;
    padding: 6px 12px;
    transition: background-color 0.125s;
    font-size: 14px;
  }

  .option:hover {
    background-color: var(--color-select-option-background-hover);
  }
</style>
