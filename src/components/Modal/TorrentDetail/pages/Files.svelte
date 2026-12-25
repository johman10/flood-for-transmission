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
  import { PRIORITY_LABELS } from '~helpers/priorityHelper';
  import { updateSelection } from '~helpers/selectionHelper';
  import { alerts, getTorrentDetails, session } from '~helpers/stores';
  import type { LoadedTorrent } from '~helpers/stores/torrentDetails.svelte';
  import type { FilePriority } from '~types/priority';

  const torrentDetails = getTorrentDetails();

  const COLUMNS = [
    TRANSMISSION_COLUMN.FILES,
    TRANSMISSION_COLUMN.FILE_STATS,
    TRANSMISSION_COLUMN.DOWNLOAD_DIR,
  ] as const;
  type Column = (typeof COLUMNS)[number];

  const PRIORITIES: FilePriority[] = ['unwanted', -1, 0, 1];
  const PRIORITY_OPTIONS = PRIORITIES.map((priority) => ({
    label: PRIORITY_LABELS[priority],
    value: priority,
  }));

  // Always replaced as a whole and never mutated, so deep reactivity is not needed.
  let selectedFiles = $state.raw<ReadonlySet<number>>(new Set());

  const handleSelect = (fileIndices: number[], selected: boolean) => {
    selectedFiles = updateSelection(selectedFiles, fileIndices, selected);
  };

  const setPriority = async (fileIndices: number[], priority: FilePriority) => {
    if (!(await torrentDetails.setFilePriority(fileIndices, priority))) {
      alerts.add('Failed to change the priority', 'negative');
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
      itemName="file"
      itemNamePlural="files"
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
          No files to show right now. Metadata is probably missing.
        </div>
      {/if}

      {#snippet actions()}
        <div class="select-container">
          <Select
            options={PRIORITY_OPTIONS}
            placeholder="Set priority"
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
