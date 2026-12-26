<script lang="ts">
  import type { Snippet } from 'svelte';
  import { slide } from 'svelte/transition';
  import Translation from '~components/Translation';
  import type { TranslationKey } from '~types/translations';

  type Props = {
    selectedCount: number;
    // How many items are selected, with the count in a <strong> tag
    selectedKey: TranslationKey;
    children: Snippet;
    // Always visible below the content
    form?: Snippet;
    // Shown when something is selected
    actions: Snippet;
  };

  let { selectedCount, selectedKey, children, form, actions }: Props = $props();
</script>

<div class="container">
  <div class={['content', { selected: selectedCount > 0 || form }]}>
    {@render children()}
  </div>

  {#if form}
    <div class="bar-spacing">
      {@render form()}
    </div>
  {/if}

  {#if selectedCount > 0}
    <div class="action-bar bar-spacing" transition:slide={{ duration: 250 }}>
      <div class="text">
        {#snippet strong(text: string)}
          <span class="focus">{text}</span>
        {/snippet}
        <Translation
          key={selectedKey}
          values={{ count: selectedCount }}
          tags={{ strong }}
        />
      </div>

      {@render actions()}
    </div>
  {/if}
</div>

<style>
  .container {
    display: flex;
    flex-direction: column;
    height: 100%;
  }

  .content {
    flex-grow: 1;
    padding: 20px 25px;
    overflow-y: auto;
    transition: padding 0.25s;
  }

  .content.selected {
    padding: 20px 25px 5px;
  }

  .bar-spacing {
    padding: 9px 25px;
  }

  .action-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .text {
    color: var(--color-modal-text);
    font-size: 14px;
    flex-grow: 1;
  }

  .focus {
    color: var(--color-active);
    font-weight: 700;
  }
</style>
