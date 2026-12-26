<script lang="ts">
  import {
    columns,
    contextMenu,
    modals,
    selectedTorrents,
    torrents,
  } from '~helpers/stores';
  import { Torrent as TorrentContextMenu } from '~components/ContextMenu';
  import { TorrentDetail } from '~components/Modal';
  import type { TorrentId } from '~types/transmission';
  import ColumnHeader from './ColumnHeader.svelte';
  import Torrent from './Torrent.svelte';
  import TorrentDropzone from './TorrentDropzone.svelte';

  const DOUBLE_CLICK_DURATION = 500;
  const GROUP_SIZE = 300;

  // Shared by all rows, so that they don't each have to filter the columns
  const activeColumns = $derived(columns.active);

  // Every row uses these, so that all the columns line up
  const columnWidths = $derived(
    activeColumns.map(({ width }) => `${width}px`).join(' ')
  );

  // The browser skips drawing the groups that are scrolled out of view. With
  // smaller groups, Firefox shows more empty space during fast scrolling and
  // Safari scrolls less smoothly.
  const groups = $derived.by(() => {
    const { sorted } = torrents;
    const count = Math.ceil(sorted.length / GROUP_SIZE);
    return Array.from({ length: count }, (_, index) =>
      sorted.slice(index * GROUP_SIZE, (index + 1) * GROUP_SIZE)
    );
  });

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
  <table class="table" style:--column-widths={columnWidths}>
    <thead>
      <tr>
        {#each activeColumns as column (column.id)}
          <ColumnHeader column={column} />
        {/each}
      </tr>
    </thead>
    {#each groups as group, groupIndex (groupIndex)}
      <tbody style:--torrent-count={group.length}>
        <!-- Without the id as key, because moving a torrent to another group
        would create its row again. That makes sorting slow. -->
        {#each group as torrent, index (index)}
          <Torrent
            torrent={torrent}
            columns={activeColumns}
            selected={selectedTorrents.value.has(torrent.id)}
            onclick={(event: MouseEvent) => handleClick(event, torrent.id)}
            oncontextmenu={(event: MouseEvent) =>
              handleContextMenu(event, torrent.id)}
          />
        {/each}
      </tbody>
    {/each}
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
    --torrent-height: 30px;
    display: block;
    width: max-content;
    user-select: none;
  }

  thead,
  tbody {
    display: block;
  }

  tbody {
    content-visibility: auto;
    /* The height of a skipped group, to keep the scrollbar the same */
    contain-intrinsic-height: calc(
      var(--torrent-count) * var(--torrent-height)
    );
  }

  thead {
    position: sticky;
    top: 0;
    z-index: 1;
  }

  thead tr {
    display: grid;
    grid-template-columns: var(--column-widths);
  }
</style>
