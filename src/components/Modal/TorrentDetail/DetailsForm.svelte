<script module lang="ts">
  import { TRANSMISSION_COLUMN } from '~helpers/constants/columns';

  // The columns that can be changed, next to the location
  const EDITABLE_COLUMNS = [
    TRANSMISSION_COLUMN.DOWNLOAD_LIMIT,
    TRANSMISSION_COLUMN.DOWNLOAD_LIMIT_ENABLED,
    TRANSMISSION_COLUMN.UPLOAD_LIMIT,
    TRANSMISSION_COLUMN.UPLOAD_LIMIT_ENABLED,
    TRANSMISSION_COLUMN.HONORS_SESSION_LIMITS,
    TRANSMISSION_COLUMN.SEQUENTIAL_DOWNLOAD,
    TRANSMISSION_COLUMN.PEER_LIMIT,
    TRANSMISSION_COLUMN.QUEUE_POSITION,
    TRANSMISSION_COLUMN.SEED_IDLE_LIMIT,
    TRANSMISSION_COLUMN.SEED_IDLE_MODE,
    TRANSMISSION_COLUMN.SEED_RATIO_LIMIT,
    TRANSMISSION_COLUMN.SEED_RATIO_MODE,
  ] as const;

  export const DETAILS_COLUMNS = [
    ...EDITABLE_COLUMNS,
    TRANSMISSION_COLUMN.ACTIVITY_DATE,
    TRANSMISSION_COLUMN.ADDED,
    TRANSMISSION_COLUMN.AVAILABLE,
    TRANSMISSION_COLUMN.COMMENT,
    TRANSMISSION_COLUMN.CORRUPT,
    TRANSMISSION_COLUMN.CREATED,
    TRANSMISSION_COLUMN.CREATOR,
    TRANSMISSION_COLUMN.DONE,
    TRANSMISSION_COLUMN.DOWNLOAD_DIR,
    TRANSMISSION_COLUMN.DOWNLOAD_PROGRESS,
    TRANSMISSION_COLUMN.DOWNLOADED,
    TRANSMISSION_COLUMN.DOWNLOADING_FROM,
    TRANSMISSION_COLUMN.ERROR_STRING,
    TRANSMISSION_COLUMN.FILE_COUNT,
    TRANSMISSION_COLUMN.HASH,
    TRANSMISSION_COLUMN.ID,
    TRANSMISSION_COLUMN.LABELS,
    TRANSMISSION_COLUMN.LEFT_UNTIL_DONE,
    TRANSMISSION_COLUMN.PEERS_CONNECTED,
    TRANSMISSION_COLUMN.PIECE_COUNT,
    TRANSMISSION_COLUMN.PIECE_SIZE,
    TRANSMISSION_COLUMN.PRIVATE,
    TRANSMISSION_COLUMN.SECONDS_DOWNLOADING,
    TRANSMISSION_COLUMN.SECONDS_SEEDING,
    TRANSMISSION_COLUMN.SEEDING_TO,
    TRANSMISSION_COLUMN.SIZE,
    TRANSMISSION_COLUMN.TOTAL_SIZE,
    TRANSMISSION_COLUMN.UPLOADED,
  ] as const;
</script>

<script lang="ts">
  import { untrack, type Snippet } from 'svelte';
  import type { EventHandler } from 'svelte/elements';
  import Badge from '~components/Badge';
  import Button from '~components/Button';
  import Checkbox from '~components/Checkbox';
  import Input from '~components/Input';
  import InputPath from '~components/InputPath';
  import Select from '~components/Select';
  import {
    BooleanRenderer,
    DateRenderer,
  } from '~components/TorrentList/Renderers';
  import { MAX_IDLE_MINUTES, MAX_PEER_LIMIT } from '~helpers/constants/limits';
  import { formatCount, formatPercentage } from '~helpers/numberHelper.svelte';
  import { getSize } from '~helpers/sizeHelper';
  import {
    alerts,
    getTorrentDetails,
    session,
    torrents,
  } from '~helpers/stores';
  import type { LoadedTorrent } from '~helpers/stores/torrentDetails.svelte';
  import { formatDuration } from '~helpers/timeHelper';
  import { t } from '~helpers/translationHelper';

  const torrentDetails = getTorrentDetails();

  type EditableColumn =
    (typeof EDITABLE_COLUMNS)[number] | typeof TRANSMISSION_COLUMN.DOWNLOAD_DIR;
  type SavedValues = LoadedTorrent<EditableColumn>;
  // `null` represents an empty field
  type Values = {
    [Column in EditableColumn]: SavedValues[Column] extends boolean
      ? boolean
      : SavedValues[Column] | null;
  };

  type Props = {
    torrent: LoadedTorrent<(typeof DETAILS_COLUMNS)[number]>;
  };

  let { torrent }: Props = $props();

  const FORM_COLUMNS = [
    ...EDITABLE_COLUMNS,
    TRANSMISSION_COLUMN.DOWNLOAD_DIR,
  ] as const;

  const CUSTOM = 1;
  const seedModeOptions = $derived([
    { label: t('torrentDetails.details.seedModeGlobal'), value: 0 },
    { label: t('torrentDetails.details.seedModeCustom'), value: CUSTOM },
    { label: t('torrentDetails.details.seedModeUnlimited'), value: 2 },
  ]);

  const getServerValues = () =>
    Object.fromEntries(
      FORM_COLUMNS.map((column) => [column, torrent[column]])
    ) as SavedValues;

  // What Transmission sent last
  let serverValues = getServerValues();
  // Can be ahead of that, as moving the data to another location takes a while
  let savedValues = { ...serverValues };
  let values = $state<Values>({ ...serverValues });
  let moveData = $state(true);
  let submitting = $state(false);

  const setValue = <Column extends EditableColumn>(
    column: Column,
    value: Values[Column]
  ) => {
    values[column] = value;
  };

  const updateFromServer = (newValues: SavedValues) => {
    for (const column of FORM_COLUMNS) {
      if (newValues[column] === serverValues[column]) continue;
      // Leaves what the user is changing alone
      if (values[column] === savedValues[column]) {
        setValue(column, newValues[column]);
      }
    }
    savedValues = { ...savedValues, ...getChanges(newValues, serverValues) };
    serverValues = newValues;
  };

  function getChanges(
    newValues: Values,
    currentValues: SavedValues
  ): Partial<SavedValues> {
    // The empty fields are skipped, only settings that aren't in use can be empty
    return Object.fromEntries(
      FORM_COLUMNS.filter(
        (column) =>
          newValues[column] !== null &&
          newValues[column] !== currentValues[column]
      ).map((column) => [column, newValues[column]])
    );
  }

  $effect(() => {
    const newValues = getServerValues();
    untrack(() => updateFromServer(newValues));
  });

  const reset = () => {
    values = { ...savedValues };
    moveData = true;
  };

  const save = async (): Promise<boolean> => {
    const { download_dir: location, ...details } = getChanges(
      values,
      savedValues
    );

    if (Object.keys(details).length) {
      if (!(await torrentDetails.setDetails(details))) return false;
      savedValues = { ...savedValues, ...details };
    }

    if (location !== undefined) {
      if (!(await torrentDetails.setLocation(location, moveData))) return false;
      savedValues = { ...savedValues, download_dir: location };
    }

    return true;
  };

  const handleSubmit: EventHandler<SubmitEvent, HTMLFormElement> = async (
    event
  ) => {
    event.preventDefault();
    if (submitting) return;

    // Unused settings that are empty stay as they were
    for (const column of FORM_COLUMNS) {
      if (values[column] === null) setValue(column, savedValues[column]);
    }

    submitting = true;
    if (await save()) {
      alerts.add(t('torrentDetails.details.saved'));
    } else {
      alerts.add(t('torrentDetails.details.savingFailed'), 'negative');
    }
    submitting = false;
  };

  const formatSize = (bytes: number) => {
    const { value, size } = getSize(bytes, session.value?.units);
    return `${value}${size}`;
  };

  // How much of what is missing the connected peers have
  const availability = $derived.by(() => {
    const missing = torrent[TRANSMISSION_COLUMN.LEFT_UNTIL_DONE];
    if (missing === 0) return '-';
    const available = torrent[TRANSMISSION_COLUMN.AVAILABLE] / missing;
    return t('torrentDetails.details.availabilityValue', {
      percentage: formatPercentage(Math.floor(available * 100)),
    });
  });

  const size = $derived.by(() => {
    const total = torrent[TRANSMISSION_COLUMN.TOTAL_SIZE];
    const selected = torrent[TRANSMISSION_COLUMN.SIZE];
    return selected === total
      ? formatSize(total)
      : t('torrentDetails.details.selectedSize', {
          selected: formatSize(selected),
          total: formatSize(total),
        });
  });

  const pieces = $derived.by(() => {
    const count = torrent[TRANSMISSION_COLUMN.PIECE_COUNT];
    // Unknown without metadata
    if (!count) return '-';
    return `${formatCount(count)} × ${formatSize(torrent[TRANSMISSION_COLUMN.PIECE_SIZE])}`;
  });
</script>

{#snippet row(label: string, value: string | number | Snippet)}
  <div class="column column--label">{label}</div>
  <div class="column column--value">
    {#if typeof value === 'function'}{@render value()}{:else}{value}{/if}
  </div>
{/snippet}

<form onsubmit={handleSubmit} class="content">
  <div class="info">
    <h1 class="header no-padding-top">{t('torrentDetails.details.general')}</h1>

    {#snippet added()}
      <DateRenderer value={torrent[TRANSMISSION_COLUMN.ADDED]} />
    {/snippet}
    {@render row(t('torrentDetails.details.added'), added)}

    {#snippet done()}
      <DateRenderer value={torrent[TRANSMISSION_COLUMN.DONE]} />
    {/snippet}
    {@render row(t('torrentDetails.details.done'), done)}

    {#snippet activity()}
      <DateRenderer value={torrent[TRANSMISSION_COLUMN.ACTIVITY_DATE]} />
    {/snippet}
    {@render row(t('torrentDetails.details.lastActivity'), activity)}

    {@render row(
      t('torrentDetails.details.timeDownloading'),
      formatDuration(torrent[TRANSMISSION_COLUMN.SECONDS_DOWNLOADING])
    )}
    {@render row(
      t('torrentDetails.details.timeSeeding'),
      formatDuration(torrent[TRANSMISSION_COLUMN.SECONDS_SEEDING])
    )}

    {#snippet labels()}
      {#each torrent[TRANSMISSION_COLUMN.LABELS] as label (label)}
        <Badge>{label}</Badge>
      {/each}
    {/snippet}
    {@render row(t('torrentDetails.details.labels'), labels)}
  </div>

  <div class="inputs">
    <div class="input-group">
      <InputPath
        bind:value={values[TRANSMISSION_COLUMN.DOWNLOAD_DIR]}
        label={t('torrentDetails.details.location')}
        required
      />
      <Checkbox
        bind:checked={moveData}
        label={t('torrentDetails.details.moveData')}
        hint={t('torrentDetails.details.moveDataHint')}
      />
    </div>
  </div>

  <div class="info">
    <h1 class="header">{t('torrentDetails.details.transfer')}</h1>

    {@render row(
      t('torrentDetails.details.progress'),
      formatPercentage(torrent[TRANSMISSION_COLUMN.DOWNLOAD_PROGRESS] * 100)
    )}
    {@render row(t('torrentDetails.details.availability'), availability)}
    {@render row(
      t('torrentDetails.details.downloaded'),
      formatSize(torrent[TRANSMISSION_COLUMN.DOWNLOADED])
    )}
    {@render row(
      t('torrentDetails.details.uploaded'),
      formatSize(torrent[TRANSMISSION_COLUMN.UPLOADED])
    )}
    {@render row(
      t('torrentDetails.details.corrupt'),
      formatSize(torrent[TRANSMISSION_COLUMN.CORRUPT])
    )}
    {@render row(
      t('torrentDetails.details.downloadingFrom'),
      t('torrentDetails.details.connections', {
        active: torrent[TRANSMISSION_COLUMN.DOWNLOADING_FROM],
        connected: torrent[TRANSMISSION_COLUMN.PEERS_CONNECTED],
      })
    )}
    {@render row(
      t('torrentDetails.details.seedingTo'),
      t('torrentDetails.details.connections', {
        active: torrent[TRANSMISSION_COLUMN.SEEDING_TO],
        connected: torrent[TRANSMISSION_COLUMN.PEERS_CONNECTED],
      })
    )}
  </div>

  <div class="inputs">
    <div class="input-group">
      <Checkbox
        bind:checked={values[TRANSMISSION_COLUMN.DOWNLOAD_LIMIT_ENABLED]}
        label={t('torrentDetails.details.downloadLimit')}
      />
      <Input
        bind:value={values[TRANSMISSION_COLUMN.DOWNLOAD_LIMIT]}
        type="number"
        required={values[TRANSMISSION_COLUMN.DOWNLOAD_LIMIT_ENABLED]}
      />
    </div>

    <div class="input-group">
      <Checkbox
        bind:checked={values[TRANSMISSION_COLUMN.UPLOAD_LIMIT_ENABLED]}
        label={t('torrentDetails.details.uploadLimit')}
      />
      <Input
        bind:value={values[TRANSMISSION_COLUMN.UPLOAD_LIMIT]}
        type="number"
        required={values[TRANSMISSION_COLUMN.UPLOAD_LIMIT_ENABLED]}
      />
    </div>

    <div class="input-group">
      <Checkbox
        bind:checked={values[TRANSMISSION_COLUMN.HONORS_SESSION_LIMITS]}
        label={t('torrentDetails.details.honorSessionLimits')}
        hint={t('torrentDetails.details.honorSessionLimitsHint')}
      />
    </div>

    <div class="input-group">
      <Checkbox
        bind:checked={values[TRANSMISSION_COLUMN.SEQUENTIAL_DOWNLOAD]}
        label={t('torrentDetails.details.sequential')}
        hint={t('torrentDetails.details.sequentialHint')}
      />
    </div>

    <div class="input-group">
      <Input
        bind:value={values[TRANSMISSION_COLUMN.PEER_LIMIT]}
        type="number"
        label={t('torrentDetails.details.maxPeers')}
        max={MAX_PEER_LIMIT}
        required
      />
    </div>

    <div class="input-group">
      <Input
        bind:value={values[TRANSMISSION_COLUMN.QUEUE_POSITION]}
        type="number"
        label={t('torrentDetails.details.queuePosition')}
        required
      />
    </div>

    <div class="input-group">
      <Select
        options={seedModeOptions}
        bind:value={values[TRANSMISSION_COLUMN.SEED_IDLE_MODE]}
        direction="below"
        label={t('torrentDetails.details.seedIdleMode')}
      />
      <Input
        bind:value={values[TRANSMISSION_COLUMN.SEED_IDLE_LIMIT]}
        type="number"
        label={t('torrentDetails.details.seedIdleLimit')}
        max={MAX_IDLE_MINUTES}
        disabled={values[TRANSMISSION_COLUMN.SEED_IDLE_MODE] !== CUSTOM}
        required
      />
    </div>

    <div class="input-group">
      <Select
        options={seedModeOptions}
        bind:value={values[TRANSMISSION_COLUMN.SEED_RATIO_MODE]}
        direction="below"
        label={t('torrentDetails.details.seedRatioMode')}
      />
      <Input
        bind:value={values[TRANSMISSION_COLUMN.SEED_RATIO_LIMIT]}
        type="number"
        label={t('torrentDetails.details.seedRatioLimit')}
        step="0.01"
        disabled={values[TRANSMISSION_COLUMN.SEED_RATIO_MODE] !== CUSTOM}
        required
      />
    </div>
  </div>

  <div class="info">
    <h1 class="header">{t('torrentDetails.details.torrent')}</h1>

    {@render row(
      t('torrentDetails.details.comment'),
      torrent[TRANSMISSION_COLUMN.COMMENT]
    )}
    {@render row(
      t('torrentDetails.details.createdBy'),
      torrent[TRANSMISSION_COLUMN.CREATOR]
    )}

    {#snippet created()}
      <DateRenderer value={torrent[TRANSMISSION_COLUMN.CREATED]} />
    {/snippet}
    {@render row(t('torrentDetails.details.creationDate'), created)}

    {@render row(
      t('torrentDetails.details.hash'),
      torrent[TRANSMISSION_COLUMN.HASH]
    )}

    {#snippet magnetLink()}
      <button
        type="button"
        class="link"
        onclick={() => torrents.copyMagnetLinks([torrent.id])}
      >
        {t('torrentDetails.details.copyMagnetLink')}
      </button>
    {/snippet}
    {@render row(t('torrentDetails.details.magnetLink'), magnetLink)}

    {@render row(t('torrentDetails.details.size'), size)}
    {@render row(
      t('torrentDetails.details.files'),
      torrent[TRANSMISSION_COLUMN.FILE_COUNT]
    )}
    {@render row(t('torrentDetails.details.pieces'), pieces)}

    {#snippet isPrivate()}
      <BooleanRenderer value={torrent[TRANSMISSION_COLUMN.PRIVATE]} />
    {/snippet}
    {@render row(t('torrentDetails.details.private'), isPrivate)}

    {@render row(
      t('torrentDetails.details.errorText'),
      torrent[TRANSMISSION_COLUMN.ERROR_STRING]
    )}
  </div>

  <div class="buttons">
    <Button priority="tertiary" onclick={reset}>
      {t('torrentDetails.details.reset')}
    </Button>
    <Button type="submit" priority="primary" loading={submitting}>
      {t('torrentDetails.details.save')}
    </Button>
  </div>
</form>

<style>
  .content {
    overflow-y: auto;
    font-size: 13px;
    color: var(--color-modal-text);
    line-height: 16px;
    padding: 20px 25px;
    height: 100%;
  }

  /* To add empty space in the bottom when scrolling */
  .content::after {
    content: '';
    height: 25px;
  }

  .info {
    display: grid;
    grid-gap: 1px 0;
    grid-auto-rows: min-content;
    grid-template-columns: repeat(2, minmax(136px, max-content));
  }

  .header {
    font-size: inherit;
    color: var(--color-modal-details-header);
    font-weight: 700;
    grid-column: 1 / 3;
  }

  .header.no-padding-top {
    padding-top: 0;
  }

  .inputs {
    padding-top: 10px;
  }

  .input-group {
    padding-bottom: 15px;
    display: flex;
    gap: 5px;
    flex-direction: column;
  }

  .inputs :global(.input-container) {
    margin-bottom: 0;
  }

  .column.column--label {
    padding-right: 15px;
    font-weight: 500;
    white-space: nowrap;
    grid-column: 1;
  }

  .column.column--value {
    grid-column: 2;
    display: flex;
    flex-wrap: wrap;
    column-gap: 10px;
    row-gap: 5px;
    word-break: break-all;
  }

  .column.column--value > :global(.badge) {
    margin-left: 0;
  }

  .link {
    color: var(--color-active);
  }

  .buttons {
    flex-grow: 1;
    align-items: flex-end;
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    margin-top: 10px;
  }
</style>
