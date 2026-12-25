<script lang="ts" generics="Option extends { name: string; selected: boolean }">
  import type { Snippet } from 'svelte';
  import { fade } from 'svelte/transition';
  import { clickOutside, escapeKey } from '~helpers/attachments';

  type Props = {
    header: string;
    lists: Record<string, Option[]>;
    onselect: (option: Option) => void;
    trigger: Snippet;
    bottom?: Snippet;
  };

  let { header, lists, onselect, trigger, bottom }: Props = $props();

  let open = $state(false);

  const close = () => {
    open = false;
  };

  const toggle = () => {
    open = !open;
  };

  const handleSelect = (option: Option) => {
    close();
    if (!option.selected) onselect(option);
  };
</script>

<div
  class="wrapper"
  {@attach clickOutside(close)}
  {@attach open && escapeKey(close)}
>
  <button
    type="button"
    class="trigger"
    aria-label={header}
    aria-expanded={open}
    onclick={toggle}
  >
    {@render trigger()}
  </button>

  {#if open}
    <div class="menu" transition:fade={{ duration: 250 }}>
      <button type="button" class="header" onclick={toggle}>
        {@render trigger()}
        <span>{header}</span>
      </button>
      <div class="lists">
        {#each Object.entries(lists) as [listHeader, options] (listHeader)}
          <div class="list">
            <span class="list-header">{listHeader}</span>
            <ul>
              {#each options as option (option.name)}
                <li>
                  <button
                    type="button"
                    class={['option', { selected: option.selected }]}
                    onclick={() => handleSelect(option)}
                  >
                    {option.name}
                  </button>
                </li>
              {/each}
            </ul>
          </div>
        {/each}
      </div>
      {@render bottom?.()}
    </div>
  {/if}
</div>

<style>
  .wrapper {
    position: relative;
  }

  button {
    display: block;
    width: 100%;
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    fill: inherit;
    text-align: left;
    cursor: pointer;
  }

  .menu {
    position: absolute;
    background: rgba(255, 255, 255, 0.98);
    border-radius: 3px;
    color: var(--color-text);
    z-index: 1;
    min-width: 180px;
    top: 0;
    left: 0;
  }

  .header {
    display: flex;
    align-items: center;
    line-height: 1;
    opacity: 0.7;
    font-size: 13px;
    border-bottom: solid 1px rgba(41, 51, 65, 0.05);
    transition:
      color 250ms,
      fill 250ms;
  }

  .header:hover {
    color: var(--color-active);
  }

  .list-header {
    color: var(--color-dropdown-header);
    font-size: 9px;
    font-weight: 500;
    text-transform: uppercase;
    display: block;
    letter-spacing: 1px;
    padding: 0 15px;
  }

  .lists {
    display: flex;
    padding: 10px 0;
  }

  ul {
    list-style: none;
  }

  .option {
    padding: 5px 15px;
    font-size: 13px;
    transition:
      background-color 0.25s,
      color 0.25s;
  }

  .option:hover {
    background-color: rgba(233, 238, 242, 0.4);
  }

  .selected {
    color: var(--color-active);
  }
</style>
