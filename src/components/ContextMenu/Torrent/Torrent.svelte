<script lang="ts">
  import {
    contextMenu,
    modals,
    selectedTorrents,
    torrents,
  } from '~helpers/stores';
  import { Labels, Location, Remove } from '~components/Modal';
  import PriorityIndicator from '~components/PriorityIndicator';
  import { TRANSMISSION_COLUMN_PRIORITY } from '~helpers/constants/columns';
  import { getNextPriority } from '~helpers/priorityHelper';
  import { withSelectedTorrents } from '~helpers/selectionHelper';
  import type { Priority, TorrentId } from '~types/transmission';

  // Normal when the selected torrents have different priorities
  const priority: Priority = $derived.by(() => {
    const priorities = torrents.value
      .filter(({ id }) => selectedTorrents.value.has(id))
      .map((torrent) => torrent[TRANSMISSION_COLUMN_PRIORITY]);
    return priorities.every((value) => value === priorities[0])
      ? (priorities[0] ?? 0)
      : 0;
  });

  const run = (action: (ids: TorrentId[]) => unknown) => {
    contextMenu.close();
    withSelectedTorrents(action);
  };

  // Doesn't close the menu, since it can take multiple clicks
  const raisePriority = () => {
    torrents.setPriority(
      [...selectedTorrents.value],
      getNextPriority(priority)
    );
  };
</script>

<li onclick={() => run((ids) => torrents.start(ids))}>Start</li>
<li onclick={() => run((ids) => torrents.startNow(ids))}>Start now</li>
<li onclick={() => run((ids) => torrents.stop(ids))}>Stop</li>
<li
  onclick={() =>
    run((ids) => modals.open({ component: Remove, props: { ids } }))}
>
  Remove
</li>
<li onclick={() => run((ids) => torrents.verify(ids))}>Verify local data</li>
<li onclick={() => run((ids) => torrents.copyMagnetLinks(ids))}>
  Copy magnet link
</li>
<li onclick={() => run((ids) => torrents.reannounce(ids))}>
  Ask tracker for more peers
</li>
<hr />
<li
  onclick={() =>
    run((ids) => modals.open({ component: Labels, props: { ids } }))}
>
  Set labels
</li>
<li
  onclick={() =>
    run((ids) => modals.open({ component: Location, props: { ids } }))}
>
  Set location
</li>
<hr />
<li onclick={raisePriority}>
  Priority
  <PriorityIndicator value={priority} />
</li>
