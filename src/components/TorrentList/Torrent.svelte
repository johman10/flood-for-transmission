<script lang="ts">
  import type { MouseEventHandler } from 'svelte/elements';
  import { CELLS } from '~components/TorrentList/Renderers/columns';
  import { longPress } from '~helpers/attachments';
  import { generateTorrentStatusClass } from '~helpers/classHelper';
  import type { UiColumn } from '~helpers/configSchemas';
  import { SESSION_COLUMN_UNITS } from '~helpers/constants/columns';
  import { session } from '~helpers/stores';
  import type { Torrent } from '~types/transmission';

  type Props = {
    torrent: Torrent;
    columns: UiColumn[];
    selected: boolean;
    onclick: MouseEventHandler<HTMLTableRowElement>;
    oncontextmenu: MouseEventHandler<HTMLTableRowElement>;
  };

  let { torrent, columns, selected, onclick, oncontextmenu }: Props = $props();

  const torrentStatusClass = $derived(
    generateTorrentStatusClass(torrent, selected)
  );
  const units = $derived(session.value?.[SESSION_COLUMN_UNITS]);
</script>

<tr
  class={torrentStatusClass}
  onclick={onclick}
  oncontextmenu={oncontextmenu}
  {@attach longPress}
>
  {#each columns as column (column.id)}
    {@const cell = CELLS[column.id]}
    <td>
      <cell.component
        {...cell.getProps({ torrent, torrentStatusClass, units })}
      />
    </td>
  {/each}
</tr>

<style>
  tr {
    color: var(--color-torrent-text);
    font-size: 13px;
    height: 30px;
    cursor: pointer;
    -webkit-user-select: none;
    -webkit-touch-callout: none;
  }

  tr.stopped,
  tr.error {
    color: var(--color-torrent-text-inactive);
  }

  tr.selected {
    background-color: var(--color-torrent-background-selected);
    color: var(--color-torrent-text-selected);
  }

  tr.selected.error {
    background-color: var(--color-torrent-background-selected-error);
  }

  td {
    padding: 0 10px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
</style>
