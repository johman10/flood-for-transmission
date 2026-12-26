<script lang="ts" generics="Value extends string | number | symbol">
  import { slide } from 'svelte/transition';
  import Icon from '~components/Icon';
  import Badge from '~components/Badge';
  import type { FilterOption } from '~types/filters';
  import { t } from '~helpers/translationHelper';

  type Props = {
    title: string;
    options: FilterOption<Value>[];
    selected: Value | null;
    onselect: (value: Value | null) => void;
    // The number of options that are shown until the user asks for all of them
    limit?: number;
  };

  let {
    title,
    options,
    selected,
    onselect,
    limit = Infinity,
  }: Props = $props();

  let showAll = $state(false);

  // The selected option is always shown, to prevent filtering without noticing
  const limitedOptions = $derived(
    options.filter(
      (option, index) => index < limit || option.value === selected
    )
  );
  const visibleOptions = $derived(showAll ? options : limitedOptions);
</script>

<h2>{title}</h2>
<ul>
  {#each visibleOptions as option (option.value)}
    <li
      class={{ active: option.value === selected }}
      onclick={() => onselect(option.value)}
      transition:slide={{ duration: 250 }}
    >
      {#if option.icon}
        <Icon name={option.icon} />
      {/if}
      {option.label}
      <Badge>{option.count}</Badge>
    </li>
  {/each}
  {#if limitedOptions.length < options.length}
    <li onclick={() => (showAll = !showAll)}>
      {showAll ? t('filters.hideSome') : t('filters.showAll')}
    </li>
  {/if}
</ul>

<style>
  h2 {
    font-size: 11px;
    font-weight: 500;
    text-transform: uppercase;
    color: var(--color-panel-header);
  }

  ul {
    list-style: none;
    margin-bottom: 30px;
  }

  li {
    cursor: pointer;
    font-weight: 400;
    padding: 3px 0;
    display: flex;
    align-items: center;
    transition:
      fill 0.25s,
      color 0.25s;
    font-size: 13px;
  }

  li:hover {
    color: var(--color-panel-hover);
  }

  li:hover > :global(.badge) {
    background-color: var(--color-panel-hover);
  }

  li.active {
    color: var(--color-panel-active);
    font-weight: 700;
  }

  li > :global(.icon) {
    height: 14px;
    margin-right: 7px;
  }

  li.active > :global(.badge) {
    background-color: var(--color-panel-active);
  }
</style>
