<script lang="ts">
  import Select from '~components/Select';
  import ActionBarView from '~components/Modal/TorrentDetail/ActionBarView.svelte';
  import Folder from '~components/Modal/TorrentDetail/Folder.svelte';
  import TorrentData from '~components/Modal/TorrentDetail/TorrentData.svelte';
  import { TRANSMISSION_COLUMN } from '~helpers/constants/columns';
  import {
    getFolderStructure,
    getMainFolder,
  } from '~helpers/folderStructureHelper';
  import { PRIORITY_TRANSLATIONS } from '~helpers/priorityHelper';
  import { updateSelection } from '~helpers/selectionHelper';
  import { alerts, getTorrentDetails, session } from '~helpers/stores';
  import type { LoadedTorrent } from '~helpers/stores/torrentDetails.svelte';
  import { t } from '~helpers/translationHelper';
  import type { FilePriority } from '~types/priority';

  const torrentDetails = getTorrentDetails();

  const COLUMNS = [
    TRANSMISSION_COLUMN.FILES,
    TRANSMISSION_COLUMN.FILE_STATS,
    TRANSMISSION_COLUMN.DOWNLOAD_DIR,
  ] as const;
  type Column = (typeof COLUMNS)[number];

  const PRIORITIES: FilePriority[] = ['unwanted', -1, 0, 1];
  const priorityOptions = $derived(
    PRIORITIES.map((priority) => ({
      label: t(PRIORITY_TRANSLATIONS[priority]),
      value: priority,
    }))
  );

  // Always replaced as a whole and never mutated, so deep reactivity is not needed.
  let selectedFiles = $state.raw<ReadonlySet<number>>(new Set());

  const handleSelect = (fileIndices: number[], selected: boolean) => {
    selectedFiles = updateSelection(selectedFiles, fileIndices, selected);
  };

  const setPriority = async (fileIndices: number[], priority: FilePriority) => {
    if (!(await torrentDetails.setFilePriority(fileIndices, priority))) {
      alerts.add(t('torrentDetails.files.settingPriorityFailed'), 'negative');
    }
  };
</script>

<TorrentData columns={COLUMNS}>
  {#snippet children(torrent: LoadedTorrent<Column>)}
    <!-- On its own, because the rest of the torrent changes every second -->
    {const files = $derived(torrent[TRANSMISSION_COLUMN.FILES])}
    {const structure = $derived(getFolderStructure(files))}
    <ActionBarView
      selectedCount={selectedFiles.size}
      selectedKey="torrentDetails.files.selected"
    >
      {#if files.length}
        <Folder
          name={getMainFolder(
            torrent[TRANSMISSION_COLUMN.DOWNLOAD_DIR],
            files[0]
          )}
          structure={structure}
          fileStats={torrent[TRANSMISSION_COLUMN.FILE_STATS]}
          units={session.value?.units}
          selectedFiles={selectedFiles}
          onselect={handleSelect}
          onprioritychange={(fileIndex: number, priority: FilePriority) =>
            setPriority([fileIndex], priority)}
          isMain
        />
      {:else}
        <div class="empty">
          {t('torrentDetails.files.empty')}
        </div>
      {/if}

      {#snippet actions()}
        <div class="select-container">
          <Select
            options={priorityOptions}
            placeholder={t('torrentDetails.files.setPriority')}
            onchange={(priority: FilePriority) =>
              setPriority([...selectedFiles], priority)}
          />
        </div>
      {/snippet}
    </ActionBarView>
  {/snippet}
</TorrentData>

<style>
  .empty {
    color: var(--color-modal-text);
    font-size: 14px;
  }

  .select-container {
    flex-grow: 1;
  }
</style>
