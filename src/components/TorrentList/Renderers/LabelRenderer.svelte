<script lang="ts">
  import Badge from '~components/Badge';
  import type { TorrentStatusClass } from '~helpers/classHelper';

  type Props = {
    value: string[];
    torrentStatusClass: TorrentStatusClass;
  };

  let { value, torrentStatusClass }: Props = $props();
</script>

<div class={['labels', torrentStatusClass]}>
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

  .labels.selected > :global(.badge) {
    background-color: var(--color-label-background-selected);
    color: var(--color-label-text-selected);
  }

  .labels.selected.error > :global(.badge) {
    background-color: var(--color-label-background-error);
    color: var(--color-label-text-error);
  }
</style>
