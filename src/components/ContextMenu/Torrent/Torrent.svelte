<script lang="ts">
  import {
    contextMenu,
    modals,
    selectedTorrents,
    torrents,
  } from '~helpers/stores';
  import { Labels, Location, Remove } from '~components/Modal';
  import PriorityIndicator from '~components/PriorityIndicator';
  import { TRANSMISSION_COLUMN } from '~helpers/constants/columns';
  import { getNextPriority } from '~helpers/priorityHelper';
  import { withSelectedTorrents } from '~helpers/selectionHelper';
  import { t } from '~helpers/translationHelper';
  import type { Priority, TorrentId } from '~types/transmission';

  // Normal when the selected torrents have different priorities
  const priority: Priority = $derived.by(() => {
    const priorities = torrents.value
      .filter(({ id }) => selectedTorrents.value.has(id))
      .map((torrent) => torrent[TRANSMISSION_COLUMN.PRIORITY]);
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
    void torrents.setPriority(
      [...selectedTorrents.value],
      getNextPriority(priority)
    );
  };
</script>

<li onclick={() => run((ids) => torrents.start(ids))}>
  {t('torrentMenu.start')}
</li>
<li onclick={() => run((ids) => torrents.startNow(ids))}>
  {t('torrentMenu.startNow')}
</li>
<li onclick={() => run((ids) => torrents.stop(ids))}>
  {t('torrentMenu.stop')}
</li>
<li
  onclick={() =>
    run((ids) => modals.open({ component: Remove, props: { ids } }))}
>
  {t('torrentMenu.remove')}
</li>
<li onclick={() => run((ids) => torrents.verify(ids))}>
  {t('torrentMenu.verify')}
</li>
<li onclick={() => run((ids) => torrents.copyMagnetLinks(ids))}>
  {t('torrentMenu.copyMagnetLink')}
</li>
<li onclick={() => run((ids) => torrents.reannounce(ids))}>
  {t('torrentMenu.reannounce')}
</li>
<hr />
<li
  onclick={() =>
    run((ids) => modals.open({ component: Labels, props: { ids } }))}
>
  {t('torrentMenu.setLabels')}
</li>
<li
  onclick={() =>
    run((ids) => modals.open({ component: Location, props: { ids } }))}
>
  {t('torrentMenu.setLocation')}
</li>
<hr />
<li onclick={raisePriority}>
  {t('torrentMenu.priority')}
  <PriorityIndicator value={priority} />
</li>
