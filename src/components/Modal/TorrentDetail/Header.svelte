<script lang="ts">
  import { tick } from 'svelte';
  import Icon from '~components/Icon';
  import PriorityIndicator from '~components/PriorityIndicator';
  import {
    ArrivalRenderer,
    ProgressRenderer,
  } from '~components/TorrentList/Renderers';
  import { escapeKey } from '~helpers/attachments';
  import { generateTorrentStatusClass } from '~helpers/classHelper';
  import { TRANSMISSION_COLUMN } from '~helpers/constants/columns';
  import { STATUSES, STATUS_STOPPED } from '~helpers/constants/statuses';
  import { formatRatio } from '~helpers/ratioHelper';
  import { getSize, getSpeed } from '~helpers/sizeHelper';
  import { alerts, getTorrentDetails, session } from '~helpers/stores';
  import type { LoadedTorrent } from '~helpers/stores/torrentDetails.svelte';
  import { getNameError } from '~helpers/torrentHelper';
  import { t } from '~helpers/translationHelper';
  import type { Priority } from '~types/transmission';
  import TorrentData from './TorrentData.svelte';

  const torrentDetails = getTorrentDetails();

  const COLUMNS = [
    TRANSMISSION_COLUMN.NAME,
    TRANSMISSION_COLUMN.STATUS,
    TRANSMISSION_COLUMN.PRIORITY,
    TRANSMISSION_COLUMN.DOWNLOAD_RATE,
    TRANSMISSION_COLUMN.UPLOAD_RATE,
    TRANSMISSION_COLUMN.DOWNLOADED,
    TRANSMISSION_COLUMN.UPLOADED,
    TRANSMISSION_COLUMN.RATIO,
    TRANSMISSION_COLUMN.ETA,
    TRANSMISSION_COLUMN.DOWNLOAD_PROGRESS,
    TRANSMISSION_COLUMN.METADATA_PROGRESS,
    TRANSMISSION_COLUMN.RECHECK_PROGRESS,
    TRANSMISSION_COLUMN.ERROR,
  ] as const;
  type Column = (typeof COLUMNS)[number];

  // Undefined when the name isn't being edited
  let newName = $state<string>();
  let nameInput = $state<HTMLTextAreaElement>();

  const units = $derived(session.value?.units);

  const editName = async (name: string) => {
    newName = name;
    await tick();
    nameInput?.select();
  };

  const stopEditing = () => {
    newName = undefined;
  };

  const rename = async (currentName: string) => {
    const name = newName?.trim();
    // Removing the field also makes it lose focus
    if (name === undefined) return;

    stopEditing();
    const error = getNameError(name);
    if (error) {
      alerts.add(error, 'negative');
    } else if (name !== currentName && !(await torrentDetails.rename(name))) {
      alerts.add(t('torrentDetails.header.renamingFailed'), 'negative');
    }
  };

  const handleKeydown = (event: KeyboardEvent, currentName: string) => {
    // The enter that confirms a suggestion of the keyboard, e.g. in Japanese
    if (event.key !== 'Enter' || event.isComposing) return;
    event.preventDefault();

    nameInput?.setCustomValidity(getNameError(newName?.trim() ?? '') ?? '');
    if (nameInput?.reportValidity()) void rename(currentName);
  };

  const handleInput = () => {
    nameInput?.setCustomValidity('');
    // Line breaks can still be pasted
    newName = newName?.replace(/\s*[\r\n]+\s*/g, ' ');
  };
</script>

<div class="header">
  <TorrentData columns={COLUMNS}>
    {#snippet children(torrent: LoadedTorrent<Column>)}
      {const name = $derived(torrent[TRANSMISSION_COLUMN.NAME])}
      {const isStopped = $derived(
        STATUSES[torrent[TRANSMISSION_COLUMN.STATUS]] === STATUS_STOPPED
      )}
      <div class="name">
        <h1
          class={{ editing: newName !== undefined }}
          ondblclick={() => editName(name)}
        >
          {newName ?? name}
        </h1>
        {#if newName !== undefined}
          <textarea
            rows={1}
            aria-label={t('torrentDetails.header.name')}
            spellcheck="false"
            bind:this={nameInput}
            bind:value={newName}
            oninput={handleInput}
            onkeydown={(event) => handleKeydown(event, name)}
            onblur={() => rename(name)}
            {@attach escapeKey(stopEditing)}></textarea>
        {/if}
      </div>
      <div class="subheading">
        <ul>
          {@render transfer(
            'Download',
            torrent[TRANSMISSION_COLUMN.DOWNLOAD_RATE],
            torrent[TRANSMISSION_COLUMN.DOWNLOADED]
          )}
          {@render transfer(
            'Upload',
            torrent[TRANSMISSION_COLUMN.UPLOAD_RATE],
            torrent[TRANSMISSION_COLUMN.UPLOADED]
          )}
          <li title={t('torrentDetails.header.ratio')}>
            <Icon name="RatioIcon" />
            {formatRatio(torrent[TRANSMISSION_COLUMN.RATIO])}
          </li>
          <li title={t('torrentDetails.header.eta')}>
            <Icon name="ETA" />
            <ArrivalRenderer value={torrent[TRANSMISSION_COLUMN.ETA]} />
          </li>
        </ul>

        <ul class="right">
          <li class="button">
            <PriorityIndicator
              value={torrent[TRANSMISSION_COLUMN.PRIORITY]}
              showLabel
              onchange={(priority: Priority) =>
                torrentDetails.setPriority(priority)}
            />
          </li>
          <li
            class={['button', { active: !isStopped }]}
            onclick={isStopped ? () => torrentDetails.start() : undefined}
          >
            <Icon name="StartIcon" />
            {t('torrentDetails.header.start')}
          </li>
          <li
            class={['button', { active: isStopped }]}
            onclick={isStopped ? undefined : () => torrentDetails.stop()}
          >
            <Icon name="StopIcon" />
            {t('torrentDetails.header.stop')}
          </li>
        </ul>
      </div>
      <ProgressRenderer
        torrent={torrent}
        torrentStatusClass={generateTorrentStatusClass(torrent)}
      />
    {/snippet}
  </TorrentData>
</div>

{#snippet transfer(type: 'Download' | 'Upload', rate: number, total: number)}
  {const speed = $derived(getSpeed(rate, units))}
  {const size = $derived(getSize(total, units))}
  <li
    title={type === 'Download'
      ? t('torrentDetails.header.downloadSpeed')
      : t('torrentDetails.header.uploadSpeed')}
    class={{ active: speed.value > 0, downloading: type === 'Download' }}
  >
    <Icon name={type} />
    <span>
      {speed.value}<em>{speed.size}</em>
      —
      {size.value}<em>{size.size}</em>
    </span>
  </li>
{/snippet}

<style>
  .header {
    color: var(--color-modal-header);
    box-shadow: inset 0 -1px 0 var(--color-modal-torrent-details-shadow);
    flex: 0 0 auto;
    overflow: hidden;
    padding: 20px 25px;
    gap: 4px;
    display: flex;
    flex-direction: column;
  }

  h1 {
    font-size: 20px;
    color: var(--color-modal-header);
    font-weight: 500;
    line-height: 1.25;
    word-break: break-word;
    /* The same as in a textarea, so that the text stays in place when editing */
    white-space: pre-wrap;
    cursor: pointer;
  }

  /* The title gives the textarea on top of it its size */
  .name {
    display: grid;
  }

  .name > * {
    grid-area: 1 / 1;
    min-width: 0;
  }

  h1.editing {
    visibility: hidden;
  }

  textarea {
    background: none;
    border: 0;
    border-radius: 1px;
    color: inherit;
    font-family: inherit;
    font-size: 20px;
    font-weight: 500;
    line-height: 1.25;
    margin: 0;
    outline: 1px solid var(--color-input-border-active);
    outline-offset: 3px;
    overflow: hidden;
    padding: 0;
    resize: none;
    word-break: break-word;
  }

  .subheading {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    row-gap: 4px;
    justify-content: space-between;
    color: var(--color-modal-text);
    fill: var(--color-modal-torrent-details-header-icon);
  }

  ul {
    display: flex;
    align-items: center;
    gap: 13px;
  }

  li {
    display: flex;
    align-items: center;
    font-size: 13.6px;
  }

  li.active {
    color: var(--color-upload);
    fill: var(--color-upload);
  }

  li.active.downloading {
    color: var(--color-download);
    fill: var(--color-download);
  }

  li > :global(.icon) {
    width: 12px;
    margin-right: 3px;
  }

  em {
    font-size: 11px;
    font-style: normal;
    opacity: 0.8;
  }

  .right {
    justify-content: flex-end;
  }

  li.button {
    cursor: pointer;
  }

  @media (max-width: 700px) {
    .header {
      box-shadow: none;
      padding: 20px 25px 10px;
    }
  }
</style>
