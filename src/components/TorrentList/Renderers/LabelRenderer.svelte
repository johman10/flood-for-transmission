<script lang="ts">
  import Badge from '~components/Badge';

  type Props = {
    value: string[];
  };

  let { value }: Props = $props();
</script>

<div class="labels">
  {#each value as label (label)}
    <Badge>{label}</Badge>
  {/each}
</div>

<style>
  .labels {
    display: flex;
  }

  .labels > :global(.badge) {
    background-color: var(--color-label-background);
    color: var(--color-label-text);
  }

  :global(tr.selected) .labels > :global(.badge) {
    background-color: var(--color-label-background-selected);
    color: var(--color-label-text-selected);
  }

  :global(tr.selected.error) .labels > :global(.badge) {
    background-color: var(--color-label-background-error);
    color: var(--color-label-text-error);
  }
</style>
