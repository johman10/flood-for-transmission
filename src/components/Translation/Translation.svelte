<script lang="ts">
  import type { Snippet } from 'svelte';
  import { fillTemplate, getTemplate } from '~helpers/translationHelper';
  import type { TranslationKey, TranslationValues } from '~types/translations';

  type Props = {
    key: TranslationKey;
    values?: TranslationValues;
    // How to show each tag in the translation, for example `link` for
    // "<link>Flood</link>". Gets the text within the tag.
    tags: Record<string, Snippet<[string]>>;
  };

  let { key, values, tags }: Props = $props();

  // Every third part is the name of a tag, followed by the text within it.
  // The values are filled in later, so tags in those have no effect.
  const parts = $derived(getTemplate(key, values).split(/<(\w+)>(.*?)<\/\1>/));
</script>

<!-- The parts have nothing to identify them by -->
<!-- eslint-disable-next-line svelte/require-each-key -->
{#each parts as part, index}
  {#if index % 3 === 0}
    {fillTemplate(part, values)}
  {:else if index % 3 === 2}
    {const text = $derived(fillTemplate(part, values))}
    {const tag = $derived(tags[parts[index - 1]])}
    {#if tag}
      {@render tag(text)}
    {:else}
      {text}
    {/if}
  {/if}
{/each}
