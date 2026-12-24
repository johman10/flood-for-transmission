<script lang="ts">
  import {
    columns,
    contextMenu,
    modals,
    selectedTorrents,
    torrents,
  } from '~helpers/stores';
  import { Torrent as TorrentContextMenu } from '~components/ContextMenu';
  // @ts-expect-error Modal isn't migrated to TypeScript yet
  import { TorrentDetail } from '~components/Modal';
  import type { TorrentId } from '~types/transmission';
  import ColumnHeader from './ColumnHeader.svelte';
  import Torrent from './Torrent.svelte';
  import TorrentDropzone from './TorrentDropzone.svelte';

  const DOUBLE_CLICK_DURATION = 500;

  // Shared by all rows, so that they don't each have to filter the columns
  const activeColumns = $derived(columns.active);

  let lastClick: { id: TorrentId; time: number } | undefined;

  const isDoubleClick = (id: TorrentId) => {
    const time = Date.now();
    const isDouble =
      lastClick?.id === id && time - lastClick.time < DOUBLE_CLICK_DURATION;
    lastClick = isDouble ? undefined : { id, time };
    return isDouble;
  };

  const handleClick = (event: MouseEvent, id: TorrentId) => {
    const isToggle = event.ctrlKey || event.metaKey;

    if (event.shiftKey || isToggle) {
      lastClick = undefined;

      if (event.shiftKey) {
        // Unselect all text to prevent long selection because of shift click
        document.getSelection()?.removeAllRanges();
        selectedTorrents.selectRange(id, { keepSelection: isToggle });
      } else {
        selectedTorrents.toggle(id);
      }
      return;
    }

    if (isDoubleClick(id)) {
      // The first click can have deselected it
      selectedTorrents.select(id);
      modals.open({
        component: TorrentDetail,
        large: true,
        props: { torrentId: id },
      });
      return;
    }

    const { value } = selectedTorrents;
    if (value.size === 1 && value.has(id)) {
      selectedTorrents.clear();
    } else {
      selectedTorrents.select(id);
    }
  };

  const handleContextMenu = (event: MouseEvent, id: TorrentId) => {
    event.preventDefault();
    if (!selectedTorrents.value.has(id)) selectedTorrents.select(id);

    contextMenu.open({
      coordinates: { x: event.pageX, y: event.pageY },
      component: TorrentContextMenu,
    });
  };

  const handleKeydown = (event: KeyboardEvent) => {
    if (!(event.ctrlKey || event.metaKey) || event.key !== 'a') return;
    if (modals.value) return;
    if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName ?? '')) {
      return;
    }

    event.preventDefault();
    selectedTorrents.set(torrents.sorted.map(({ id }) => id));
  };
</script>

<svelte:window onkeydown={handleKeydown} />

<div class="wrapper">
  <table class="table" style:width="{columns.totalSize}px">
    <thead>
      <tr>
        {#each activeColumns as column (column.id)}
          <ColumnHeader column={column} />
        {/each}
      </tr>
    </thead>
    <tbody>
      {#each torrents.sorted as torrent (torrent.id)}
        <Torrent
          torrent={torrent}
          columns={activeColumns}
          selected={selectedTorrents.value.has(torrent.id)}
          onclick={(event) => handleClick(event, torrent.id)}
          oncontextmenu={(event) => handleContextMenu(event, torrent.id)}
        />
      {/each}
    </tbody>
  </table>
  <TorrentDropzone />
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
