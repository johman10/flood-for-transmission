<script lang="ts">
  import Checkbox from '~components/Checkbox';
  import InputFile from '~components/InputFile';
  import InputMultiple from '~components/InputMultiple';
  import InputDestination from '~components/InputDestination';
  import ActionForm from '~components/Modal/ActionForm.svelte';
  import { SESSION_COLUMN } from '~helpers/constants/columns';
  import { addTorrents, getFileAddBody } from '~helpers/fileHelper';
  import { alerts, session } from '~helpers/stores';
  import { getTorrentUrl } from '~helpers/urlHelper';
  import { t } from '~helpers/translationHelper';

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
        SESSION_COLUMN.DOWNLOAD_DIR,
        SESSION_COLUMN.START_ADDED,
      ]);
      destination = data[SESSION_COLUMN.DOWNLOAD_DIR] ?? null;
      start = data[SESSION_COLUMN.START_ADDED] ?? true;
    } catch (error) {
      console.error(error);
      alerts.add(t('common.loadingDestinationFailed'), 'negative');
    } finally {
      loading = false;
    }
  };
  void loadDefaults();

  const validateUrl = (value: string) =>
    value.trim() && getTorrentUrl(value) === undefined
      ? t('addTorrents.invalidUrl')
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

<ActionForm
  title={t('addTorrents.title')}
  submitLabel={t('addTorrents.submit')}
  errorMessage={t('common.addingFailed')}
  loading={loading}
  onsubmit={tab === 'url' ? submitUrls : submitFiles}
>
  {#snippet header()}
    <ul class="tabs">
      <li onclick={() => (tab = 'url')} class={{ active: tab === 'url' }}>
        {t('addTorrents.byUrl')}
      </li>
      <li onclick={() => (tab = 'file')} class={{ active: tab === 'file' }}>
        {t('addTorrents.byFile')}
      </li>
    </ul>
  {/snippet}

  {#if tab === 'url'}
    <InputMultiple
      label={t('addTorrents.torrents')}
      placeholder={t('addTorrents.urlPlaceholder')}
      bind:values={urls}
      validate={validateUrl}
      required={!filledUrls.length}
    />
  {:else}
    <InputFile
      label={t('addTorrents.torrents')}
      bind:files={files}
      multiple
      required
      accept=".torrent,application/x-bittorrent"
    />
  {/if}
  <InputDestination
    label={t('addTorrents.destination')}
    placeholder={t('addTorrents.destination')}
    bind:value={destination}
    required
  />

  {#snippet options()}
    <Checkbox label={t('addTorrents.start')} bind:checked={start} />
  {/snippet}
</ActionForm>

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
