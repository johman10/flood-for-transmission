<script lang="ts">
  import type { FilePriority } from '~types/priority';
  import type { Priority } from '~types/transmission';
  import {
    PRIORITY_LABELS,
    getNextFilePriority,
    getNextPriority,
  } from '~helpers/priorityHelper';

  type Props = {
    showLabel?: boolean;
  } & (
    | {
        allowUnwanted?: false;
        value: Priority;
        onchange?: (priority: Priority) => void;
      }
    | {
        allowUnwanted: true;
        value: FilePriority;
        onchange?: (priority: FilePriority) => void;
      }
  );

  // Not destructured, because the type of value depends on allowUnwanted
  const props: Props = $props();

  const label = $derived(PRIORITY_LABELS[props.value]);

  const handleClick = () => {
    if (props.allowUnwanted) {
      props.onchange?.(getNextFilePriority(props.value));
    } else {
      props.onchange?.(getNextPriority(props.value));
    }
  };
</script>

<!-- Without onchange it only shows the priority -->
<svelte:element
  this={props.onchange ? 'button' : 'div'}
  type={props.onchange ? 'button' : undefined}
  class="priority-indicator"
  onclick={props.onchange && handleClick}
  style:--levels={props.allowUnwanted ? 4 : 3}
  title={props.showLabel ? undefined : label}
>
  <div class="slider level-{props.value}"></div>
  {#if props.showLabel}<span class="label">{label}</span>{/if}
</svelte:element>

<style>
  .priority-indicator {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  button {
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    cursor: pointer;
  }

  .slider {
    position: relative;
    height: 8px;
    min-width: 36px;
    transition: opacity 0.25s;
  }

  .slider::before {
    content: '';
    height: 2px;
    left: 0;
    top: 50%;
    transform: translateY(-50%);
    transition: background-color 0.25s;
    width: 100%;
    background-color: var(--color);
    opacity: 0.2;
    position: absolute;
  }

  .slider::after {
    content: '';
    height: 100%;
    top: 0;
    transition:
      background-color 0.25s,
      left 0.25s,
      transform 0.25s;
    transform: translateX(-50%);
    width: 2px;
    background-color: var(--color);
    position: absolute;
    left: 50%;
  }

  .slider.level-1 {
    --color: var(--color-priority-high);
  }

  .slider.level-0 {
    --color: var(--color-priority-normal);
  }

  .slider.level--1 {
    --color: var(--color-priority-low);
  }

  .slider.level-unwanted {
    --color: var(--color-priority-off);
  }

  .slider.level-1::after {
    left: calc(100% / (var(--levels) - 1) * (var(--levels) - 1));
    transform: translateX(-100%);
  }

  .slider.level-0::after {
    left: calc(100% / (var(--levels) - 1) * (var(--levels) - 2));
    transform: translateX(-50%);
  }

  .slider.level--1::after {
    left: calc(100% / (var(--levels) - 1) * (var(--levels) - 3));
    transform: translateX(0%);
  }

  .slider.level-unwanted::after {
    left: calc(100% / (var(--levels) - 1) * (var(--levels) - 4));
    transform: translateX(0%);
  }
</style>
