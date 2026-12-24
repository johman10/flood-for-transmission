<script>
  import { torrentDetails } from '~helpers/stores';
  import {
    TRANSMISSION_COLUMN_DOWNLOAD_DIR,
    TRANSMISSION_COLUMN_FILES,
  } from '~helpers/constants/columns';

  import Select from '~components/Select';
  import ActionBarView from '~components/Modal/TorrentDetail/ActionBarView';
  import Folder from './Folder';
  import {
    getFolderStructure,
    getMainFolder,
  } from '~helpers/folderStructureHelper';
  import { PRIORITY_LABELS } from '~helpers/priorityHelper';

  let selectedFiles = [];
  const prioOptions = ['unwanted', -1, 0, 1].map((priority) => ({
    label: PRIORITY_LABELS[priority],
    value: priority,
  }));

  $: files = $torrentDetails[TRANSMISSION_COLUMN_FILES] ?? [];
  $: structure = getFolderStructure(files);

  const handlePrioChange = (fileIndices, priority) => {
    if (priority === 'unwanted') {
      torrentDetails.setFilesUnwanted($torrentDetails, fileIndices);
    } else {
      torrentDetails.setFilePriority($torrentDetails, fileIndices, priority);
    }
  };
</script>

<div class="container">
  <ActionBarView items={selectedFiles} itemName="file" itemNamePlural="files">
    {#if files.length}
      <Folder
        structure={structure}
        bind:selectedFiles={selectedFiles}
        iconName="Disk"
        folderName={getMainFolder(
          $torrentDetails[TRANSMISSION_COLUMN_DOWNLOAD_DIR],
          files[0]
        )}
        collapsible={false}
        strong={true}
        onSingleFilePrioChange={(fileIndex, priority) =>
          handlePrioChange([fileIndex], priority)}
      />
    {:else}
      <div class="empty">
        No files to show right now. Metadata is probably missing.
      </div>
    {/if}

    <div slot="actions" class="select-container">
      <Select
        options={prioOptions}
        placeholder="Set priority"
        onchange={(priority) => handlePrioChange(selectedFiles, priority)}
      />
    </div>
  </ActionBarView>
</div>

<style>
  .container {
    display: flex;
    flex-direction: column;
    height: 100%;
  }

  .empty {
    color: var(--color-modal-text);
    font-size: 14px;
  }

  .select-container {
    flex-grow: 1;
  }
</style>
