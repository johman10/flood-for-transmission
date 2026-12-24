<script lang="ts">
  import Checkbox from '~components/Checkbox';
  import InputFile from '~components/InputFile';
  import InputMultiple from '~components/InputMultiple';
  import InputPath from '~components/InputPath';
  import ModalForm from '~components/Modal/ModalForm.svelte';
  import {
    SESSION_COLUMN_DOWNLOAD_DIR,
    SESSION_COLUMN_START_ADDED,
  } from '~helpers/constants/columns';
  import { PATH_VALIDATION_REGEX } from '~helpers/constants/paths';
  import { addTorrents, getFileAddBody } from '~helpers/fileHelper';
  import { alerts, session } from '~helpers/stores';
  import { getTorrentUrl } from '~helpers/urlHelper';

  type Props = {
    urls?: string[];
  };

  let { urls = [] }: Props = $props();

  let loading = $state(true);
  let tab = $state<'url' | 'file'>('url');
  let files = $state.raw<File[]>([]);
  let destination = $state<string | null>(null);
  let start = $state(true);

  // Empty rows are skipped
  const filledUrls = $derived(urls.map((url) => url.trim()).filter(Boolean));

  const loadDefaults = async () => {
    try {
      const data = await session.addColumns([
        SESSION_COLUMN_DOWNLOAD_DIR,
        SESSION_COLUMN_START_ADDED,
      ]);
      destination = data[SESSION_COLUMN_DOWNLOAD_DIR] ?? null;
      start = data[SESSION_COLUMN_START_ADDED] ?? true;
    } catch (error) {
      console.error(error);
      alerts.add('Failed to load the default destination', 'negative');
    } finally {
      loading = false;
    }
  };
  void loadDefaults();

  const validateUrl = (value: string) =>
    value.trim() && getTorrentUrl(value) === undefined
      ? 'Invalid URL, magnet, torrent hash or path'
      : undefined;

  const submitUrls = async () => {
    const submittedUrls = filledUrls;
    const added = await addTorrents(
      submittedUrls.map((url) => ({
        // Only valid URLs can be submitted
        filename: getTorrentUrl(url) ?? url,
        paused: !start,
        download_dir: destination ?? undefined,
      }))
    );
    urls = submittedUrls.filter((_, index) => !added[index]);
    return { keepOpen: urls.length > 0 };
  };

  const submitFiles = async () => {
    const submittedFiles = files;
    const added = await addTorrents(
      await getFileAddBody(submittedFiles, start, destination ?? '')
    );
    files = submittedFiles.filter((_, index) => !added[index]);
    return { keepOpen: files.length > 0 };
  };
</script>

<ModalForm
  title="Add Torrents"
  submitLabel="Add Torrent"
  errorMessage="Failed to add some torrent, please try again"
  loading={loading}
  onsubmit={tab === 'url' ? submitUrls : submitFiles}
>
  {#snippet header()}
    <ul class="tabs">
      <li onclick={() => (tab = 'url')} class={{ active: tab === 'url' }}>
        By URL or hash
      </li>
      <li onclick={() => (tab = 'file')} class={{ active: tab === 'file' }}>
        By File
      </li>
    </ul>
  {/snippet}

  {#if tab === 'url'}
    <InputMultiple
      label="Torrents"
      placeholder="Torrent URL, Magnet Link or hash"
      bind:values={urls}
      validate={validateUrl}
      required={!filledUrls.length}
    />
  {:else}
    <InputFile
      label="Torrents"
      bind:files={files}
      multiple
      required
      accept=".torrent,application/x-bittorrent"
    />
  {/if}
  <InputPath
    label="Destination"
    placeholder="Destination"
    bind:value={destination}
    pattern={PATH_VALIDATION_REGEX}
    validationMessage="Destination must be an absolute path."
    required
  />

  {#snippet options()}
    <Checkbox label="Start Torrent" bind:checked={start} />
  {/snippet}
</ModalForm>

<style>
  ul {
    color: var(--color-modal-tab-label);
    font-size: 13px;
    font-weight: 500;
    margin: 5px 0 0;
    padding: 0 25px;
    box-shadow: inset 0 -1px 0 var(--color-modal-add-tab-bar-shadow);
  }

  li {
    cursor: pointer;
    display: inline-block;
    margin-right: 15px;
    padding: 5px 0 10px 0;
    position: relative;
  }

  li.active {
    color: var(--color-modal-tab-label-active);
    font-weight: 700;
  }

  li.active::after {
    background-color: var(--color-modal-tab-label-active);
    bottom: 0;
    content: '';
    height: 1px;
    left: 0;
    position: absolute;
    right: 0;
  }
</style>
