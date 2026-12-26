<script lang="ts">
  import { untrack } from 'svelte';
  import Icon from '~components/Icon';
  import {
    alerts,
    createTorrentDetails,
    ipAddress,
    modals,
  } from '~helpers/stores';
  import { t } from '~helpers/translationHelper';
  import type { TorrentId } from '~types/transmission';
  import Header from './Header.svelte';
  import Details from './pages/Details.svelte';
  import Files from './pages/Files.svelte';
  import Peers from './pages/Peers.svelte';
  import Trackers from './pages/Trackers.svelte';

  const PAGES = [
    { name: 'torrentDetails.details.tab', component: Details },
    { name: 'torrentDetails.files.tab', component: Files },
    { name: 'torrentDetails.peers.tab', component: Peers },
    { name: 'torrentDetails.trackers.tab', component: Trackers },
  ] as const;

  type Props = {
    torrentId: TorrentId;
  };

  let { torrentId }: Props = $props();

  let page = $state.raw<(typeof PAGES)[number]>(PAGES[0]);
  const Page = $derived(page.component);

  // Another modal can be open by the time that the torrent is removed
  const modal = modals.value;
  const handleRemoved = () => {
    if (modals.value !== modal) return;
    alerts.add(t('torrentDetails.removed'), 'negative');
    modals.close();
  };

  // Every window is for one torrent, a modal is never reused for another one
  const torrentDetails = createTorrentDetails(
    untrack(() => torrentId),
    handleRemoved
  );

  $effect(() => torrentDetails.open());
  $effect(() => () => ipAddress.forgetUnknown());
</script>

{#if !torrentDetails.loaded}
  <div class="placeholder">
    {#if torrentDetails.loadingFailed}
      {t('common.loadingTorrentFailed')}
    {:else}
      <Icon name="SpinnerIcon" />
    {/if}
  </div>
{/if}

<!-- Already there while loading, because each part requests what it needs -->
<div class={['container', { hidden: !torrentDetails.loaded }]}>
  <Header />
  <div class="content">
    <nav>
      {#each PAGES as item (item.name)}
        <button
          type="button"
          class={{ active: item === page }}
          onclick={() => (page = item)}
        >
          {t(item.name)}
        </button>
      {/each}
    </nav>
    <div class="page-content">
      <Page />
    </div>
  </div>
</div>

<style>
  .container {
    display: flex;
    flex-direction: column;
    height: 100%;
  }

  .placeholder {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
    color: var(--color-modal-text);
    font-size: 14px;
    fill: var(--color-modal-loading);
  }

  .placeholder > :global(.icon) {
    height: 30px;
    width: 30px;
  }

  .hidden {
    display: none;
  }

  .content {
    display: flex;
    height: 100%;
    overflow: hidden;
  }

  nav {
    display: flex;
    flex-shrink: 0;
    flex-grow: 0;
    flex-direction: column;
    padding: 20px 0 0 0;
    flex-basis: 135px;
    box-shadow: inset -1px 0 var(--color-modal-torrent-details-shadow);
  }

  button {
    padding: 5px 10px 5px 25px;
    font-size: 13px;
    line-height: 1.25;
    font-weight: 500;
    color: var(--color-modal-tab-label);
    border-right: solid 1px transparent;
  }

  button.active {
    border-color: var(--color-modal-tab-label-active);
    color: var(--color-modal-tab-label-active);
    font-weight: 700;
  }

  .page-content {
    flex-shrink: 1;
    flex-grow: 1;
    min-width: 0;
    min-height: 0;
  }

  @media (max-width: 700px) {
    .content {
      flex-direction: column;
    }

    nav {
      flex-direction: row;
      flex-basis: auto;
      padding: 0 20px;
      box-shadow: inset 0 -1px 0 var(--color-modal-torrent-details-shadow);
    }

    button {
      border-right: 0;
      border-bottom: solid 1px transparent;
      padding: 5px;
    }
  }
</style>
