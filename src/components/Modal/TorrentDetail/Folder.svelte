<script lang="ts">
  import IconCheckbox from '~components/IconCheckbox';
  import PriorityIndicator from '~components/PriorityIndicator';
  import {
    getAllFiles,
    type FolderFile,
    type FolderStructure,
  } from '~helpers/folderStructureHelper';
  import { formatPercentage } from '~helpers/numberHelper.svelte';
  import { getFilePriority } from '~helpers/priorityHelper';
  import { getSize } from '~helpers/sizeHelper';
  import type { IconName } from '~types/icons';
  import type { FilePriority } from '~types/priority';
  import type { SessionUnits, TorrentFileStats } from '~types/transmission';
  import Folder from './Folder.svelte';

  type Props = {
    name: string;
    structure: FolderStructure;
    // By the index of the file
    fileStats: TorrentFileStats[];
    units: SessionUnits | undefined;
    selectedFiles: ReadonlySet<number>;
    onselect: (fileIndices: number[], selected: boolean) => void;
    onprioritychange: (fileIndex: number, priority: FilePriority) => void;
    level?: number;
    // The folder that contains all the others, which can't be closed
    isMain?: boolean;
  };

  let {
    name,
    structure,
    fileStats,
    units,
    selectedFiles,
    onselect,
    onprioritychange,
    level = 0,
    isMain = false,
  }: Props = $props();

  let open = $state(true);

  // Including those in the folders within this one
  const fileIndices = $derived(
    getAllFiles(structure).map(({ index }) => index)
  );
  const allSelected = $derived(
    fileIndices.every((index) => selectedFiles.has(index))
  );
  const iconName: IconName = $derived(
    isMain ? 'Disk' : open ? 'FolderOpen' : 'FolderClosed'
  );

  const getFileProgress = ({ index, length }: FolderFile) => {
    // Empty files have nothing to download
    if (length === 0) return 100;
    return Math.round((fileStats[index].bytes_completed / length) * 100);
  };
</script>

<div
  class={['folder', { strong: isMain }]}
  style:margin-left="{level * 8}px"
  title={name}
>
  <IconCheckbox
    checked={allSelected}
    onchange={(checked: boolean) => onselect(fileIndices, checked)}
    iconName={iconName}
  />
  <div
    class={['path', { 'no-action': isMain }]}
    onclick={isMain ? undefined : () => (open = !open)}
  >
    {name}
  </div>
</div>
{#if open}
  {#each structure.folders as [folderName, folder] (folderName)}
    <Folder
      name={folderName}
      structure={folder}
      fileStats={fileStats}
      units={units}
      selectedFiles={selectedFiles}
      onselect={onselect}
      onprioritychange={onprioritychange}
      level={level + 1}
    />
  {/each}
  {#each structure.files as file (file.index)}
    {const selected = $derived(selectedFiles.has(file.index))}
    {const size = $derived(getSize(file.length, units))}
    <div
      class="file"
      style:margin-left="{(level + 1) * 8}px"
      title={file.fileName}
    >
      <IconCheckbox
        onchange={(checked: boolean) => onselect([file.index], checked)}
        checked={selected}
        iconName="File"
      />
      <div class="path" onclick={() => onselect([file.index], !selected)}>
        {file.fileName}
      </div>
      <div class="details">
        <span>{size.value}{size.size}</span>
        <span>{formatPercentage(getFileProgress(file))}</span>
        <PriorityIndicator
          value={getFilePriority(fileStats[file.index])}
          allowUnwanted
          onchange={(priority: FilePriority) =>
            onprioritychange(file.index, priority)}
        />
      </div>
    </div>
  {/each}
{/if}

<style>
  .folder,
  .file {
    fill: var(--color-modal-files-icon);
    color: var(--color-modal-text);
    font-size: 13px;
    margin-bottom: 3px;
    display: grid;
  }

  .folder {
    grid-template-columns: auto 1fr;
  }

  .file {
    grid-template-columns: auto 1fr auto;
    /* Skips drawing what is scrolled out of view, a torrent can have thousands of files */
    content-visibility: auto;
    contain-intrinsic-height: 1.5em;
  }

  .folder.strong {
    color: var(--color-modal-text-light);
    margin-bottom: 4px;
    line-height: 18px;
    font-size: 14px;
  }

  .details {
    display: flex;
    align-items: center;
    flex-shrink: 0;
    font-size: 11px;
    gap: 6px;
    line-height: 19px;
  }

  .path {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    cursor: pointer;
  }

  .path.no-action {
    cursor: initial;
  }
</style>
