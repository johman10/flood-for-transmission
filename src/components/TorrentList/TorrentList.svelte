<script>
  import {
    uiColumns,
    selectedTorrents,
    torrents,
    modals,
    contextMenu,
  } from '~helpers/stores';
  import ColumnHeader from '~components/TorrentList/ColumnHeader.svelte';
  import Torrent from '~components/TorrentList/Torrent.svelte';
  import { Torrent as TorrentContextMenu } from '~components/ContextMenu';
  import { TRANSMISSION_COLUMN_ID } from '~helpers/constants/columns';
  import TorrentDropzone from './TorrentDropzone.svelte';

  const sortedTorrents = torrents.sorted;
  const activeColumns = uiColumns.active;
  const { totalSize } = uiColumns;

  const handleTorrentClick = ({
    detail: { torrent, modifierKey },
    deselect = true,
  }) => {
    if (modifierKey === 'shift') {
      // Unselect all text to prevent long selection because of shift click
      document.getSelection().removeAllRanges();
    }

    if (deselect && $selectedTorrents.includes(torrent.id)) {
      if (!modifierKey && $selectedTorrents.length === 1) {
        selectedTorrents.clear();
      } else if (!modifierKey) {
        selectedTorrents.set([torrent.id]);
      } else if (modifierKey === 'ctrl') {
        selectedTorrents.remove(torrent.id);
      }
      return;
    }

    if (
      !modifierKey ||
      (modifierKey === 'shift' && !$selectedTorrents.length)
    ) {
      selectedTorrents.set([torrent.id]);
    } else if (modifierKey === 'ctrl') {
      selectedTorrents.add([torrent.id]);
    } else if (modifierKey === 'shift') {
      const selectedIndex = $sortedTorrents.findIndex(
        (t) => t.id === $selectedTorrents.slice(-1)[0]
      );
      const clickedIndex = $sortedTorrents.findIndex(
        (t) => t.id === torrent.id
      );
      const startIndex = Math.min(selectedIndex, clickedIndex);
      const endIndex = Math.max(selectedIndex, clickedIndex);
      const addTorrents = $sortedTorrents
        .slice(startIndex, endIndex + 1)
        .map((t) => t.id);
      selectedTorrents.add(addTorrents);
    }
  };

  const handleTorrentRightClick = (event) => {
    const torrent = event.detail.torrent;
    if (!$selectedTorrents.includes(torrent.id)) {
      const modifierKey = event.detail.modifierKey;
      handleTorrentClick({ detail: { torrent, modifierKey }, deselect: false });
    }

    contextMenu.open({
      coordinates: {
        y: event.detail.pageY,
        x: event.detail.pageX,
      },
      component: TorrentContextMenu,
    });
  };
</script>

<svelte:window
  on:keydown={(event) => {
    if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;

    if ((event.ctrlKey || event.metaKey) && event.key === 'a') {
      event.preventDefault();
      selectedTorrents.set($sortedTorrents.map((t) => t.id));
    }
  }}
/>

<div class="wrapper">
  <table class="table" style="width: {$totalSize}px">
    <thead class="table-header">
      {#each $activeColumns as column (column.id)}
        <ColumnHeader id={column.id} />
      {/each}
    </thead>
    <tbody>
      {#each $sortedTorrents as torrent (torrent[TRANSMISSION_COLUMN_ID])}
        <Torrent
          torrent={torrent}
          on:click={handleTorrentClick}
          on:contextmenu={handleTorrentRightClick}
          selected={$selectedTorrents.includes(torrent.id)}
        />
      {/each}
    </tbody>
  </table>
  {#if !$modals}
    <TorrentDropzone />
  {/if}
</div>

<style>
  .wrapper {
    overflow: auto;
    position: relative;
    background-color: var(--color-torrent-list-background);
  }

  .table {
    border-spacing: 0;
    table-layout: fixed;
    user-select: none;
  }
</style>
