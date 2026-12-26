<script lang="ts" generics="Column extends TransmissionColumn & keyof Torrent">
  import type { Snippet } from 'svelte';
  import Icon from '~components/Icon';
  import type { TransmissionColumn } from '~helpers/constants/columns';
  import { getTorrentDetails } from '~helpers/stores';
  import type { LoadedTorrent } from '~helpers/stores/torrentDetails.svelte';
  import { t } from '~helpers/translationHelper';
  import type { Torrent } from '~types/transmission';

  const torrentDetails = getTorrentDetails();

  type Props = {
    // Kept up to date for as long as this is visible
    columns: readonly Column[];
    // Shown once all the columns are loaded
    children: Snippet<[LoadedTorrent<Column>]>;
  };

  let { columns, children }: Props = $props();

  const torrent = $derived(torrentDetails.get(columns));

  $effect(() => torrentDetails.request(columns));
</script>

{#if torrent}
  {@render children(torrent)}
{:else}
  <div class="placeholder">
    {#if torrentDetails.loadingFailed}
      {t('common.loadingTorrentFailed')}
    {:else}
      <Icon name="SpinnerIcon" />
    {/if}
  </div>
{/if}

<style>
  .placeholder {
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--color-modal-text);
    font-size: 14px;
    fill: var(--color-modal-loading);
  }

  .placeholder > :global(.icon) {
    height: 30px;
    width: 30px;
  }
</style>
