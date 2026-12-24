<script lang="ts">
  import { alerts, modals, session, torrents } from '~helpers/stores';
  import {
    SESSION_COLUMN_DOWNLOAD_DIR,
    SESSION_COLUMN_START_ADDED,
  } from '~helpers/constants/columns';
  import {
    handleTorrentAddResponses,
    getFileAddBody,
    areAllFilesValid,
  } from '~helpers/fileHelper';
  import Icon from '~components/Icon';

  const ACCEPT_LIST = ['.torrent', 'application/x-bittorrent'];

  // The element that is dragged over, null when nothing is dragged over the page
  let dragTarget = $state.raw<EventTarget | null>(null);

  const isFileDrag = (event: DragEvent) =>
    event.dataTransfer?.types.includes('Files') ?? false;

  const handleDragEnter = (event: DragEvent) => {
    if (!isFileDrag(event)) return;

    event.preventDefault();
    dragTarget = event.target;
  };

  const handleDragLeave = (event: DragEvent) => {
    // The next element is entered before the previous one is left, so when these
    // are the same there is no next element
    if (event.target === dragTarget) dragTarget = null;
  };

  const handleDragOver = (event: DragEvent) => {
    // Prevented when it's over a file field, which handles the files itself
    if (!isFileDrag(event) || event.defaultPrevented) return;

    // Without this the browser opens the file
    event.preventDefault();
    if (modals.value && event.dataTransfer) {
      event.dataTransfer.dropEffect = 'none';
    }
  };

  const handleDrop = (event: DragEvent) => {
    dragTarget = null;
    if (!isFileDrag(event) || event.defaultPrevented) return;

    event.preventDefault();
    if (modals.value) return;

    void addFiles(Array.from(event.dataTransfer?.files ?? []));
  };

  const addFiles = async (files: File[]) => {
    if (!files.length) return;

    if (!areAllFilesValid(files, ACCEPT_LIST)) {
      alerts.add(
        'Seems like some of the dropped files are invalid, try again with valid .torrent files',
        'negative'
      );
      return;
    }

    try {
      const data = await session.addColumns([
        SESSION_COLUMN_DOWNLOAD_DIR,
        SESSION_COLUMN_START_ADDED,
      ]);
      const destination = data?.[SESSION_COLUMN_DOWNLOAD_DIR];
      const start = data?.[SESSION_COLUMN_START_ADDED];
      if (destination === undefined || start === undefined) {
        throw new Error('The session is not loaded yet');
      }

      const items = await getFileAddBody(files, start, destination);
      const responses = await Promise.all(
        items.map((item) => torrents.add(item))
      );
      handleTorrentAddResponses(responses);
    } catch (error) {
      console.error(error);
      alerts.add('Failed to add some torrent, please try again', 'negative');
    }
  };
</script>

<svelte:body
  ondragenter={handleDragEnter}
  ondragleave={handleDragLeave}
  ondragover={handleDragOver}
  ondrop={handleDrop}
/>

{#if dragTarget && !modals.value}
  <div class="dropzone">
    <div class="dropzone-content">
      <Icon name="Files" />
      Drop here to add them to Transmission.
    </div>
  </div>
{/if}

<style>
  .dropzone {
    z-index: 99;
    position: sticky;
    width: 100%;
    height: 100%;
    inset: 0;
    background-color: var(--color-dropzone-background);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .dropzone:before {
    content: '';
    inset: 20px;
    width: calc(100% - 40px);
    height: calc(100% - 40px);
    position: absolute;
    background-image: url("data:image/svg+xml,%3csvg width='100%25' height='100%25' xmlns='http://www.w3.org/2000/svg'%3e%3crect width='100%25' height='100%25' fill='none' rx='30' ry='30' stroke='rgb(112, 133, 158)' stroke-width='15' stroke-dasharray='25' stroke-dashoffset='0' stroke-linecap='butt'/%3e%3c/svg%3e");
    border-radius: 30px;
  }

  .dropzone-content {
    color: var(--color-input-file-text);
    font-size: 14px;
    display: flex;
    align-items: center;
    flex-direction: column;
  }

  .dropzone-content > :global(.icon) {
    height: 56px;
    width: 56px;
    fill: var(--color-input-file-icon-active);
  }
</style>
