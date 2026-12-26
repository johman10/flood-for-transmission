<script lang="ts">
  import type { EventHandler } from 'svelte/elements';
  import Badge from '~components/Badge';
  import Button from '~components/Button';
  import Checkbox from '~components/Checkbox';
  import Input from '~components/Input';
  import ActionBarView from '~components/Modal/TorrentDetail/ActionBarView.svelte';
  import TorrentData from '~components/Modal/TorrentDetail/TorrentData.svelte';
  import { TRANSMISSION_COLUMN } from '~helpers/constants/columns';
  import { updateSelection } from '~helpers/selectionHelper';
  import { alerts, getTorrentDetails } from '~helpers/stores';
  import type { LoadedTorrent } from '~helpers/stores/torrentDetails.svelte';
  import {
    getNewTrackerError,
    getTrackerList,
    getTrackerStatus,
  } from '~helpers/trackerHelper';
  import { t } from '~helpers/translationHelper';
  import type { TorrentTracker } from '~types/transmission';

  const torrentDetails = getTorrentDetails();

  const COLUMNS = [
    TRANSMISSION_COLUMN.TRACKERS,
    TRANSMISSION_COLUMN.TRACKER_STATS,
  ] as const;
  type Column = (typeof COLUMNS)[number];

  // The announce URLs, because the ids change along with the list.
  // Always replaced as a whole and never mutated, so deep reactivity is not needed.
  let selectedTrackers = $state.raw<ReadonlySet<string>>(new Set());
  let newTracker = $state<string | null>(null);
  let saving = $state(false);

  const handleSelect = (announce: string, selected: boolean) => {
    selectedTrackers = updateSelection(selectedTrackers, [announce], selected);
  };

  const save = async (trackers: string) => {
    saving = true;
    const succeeded = await torrentDetails.setTrackers(trackers);
    saving = false;
    if (!succeeded)
      alerts.add(t('torrentDetails.trackers.savingFailed'), 'negative');
    return succeeded;
  };

  const removeSelected = async (trackers: TorrentTracker[]) => {
    const remaining = trackers.filter(
      ({ announce }) => !selectedTrackers.has(announce)
    );
    if (await save(getTrackerList(remaining))) selectedTrackers = new Set();
  };

  const addTracker = async (trackers: TorrentTracker[]) => {
    if (saving || !newTracker) return;

    // Trackers in the same tier are backups of one another, so it gets its own
    const list = [getTrackerList(trackers), newTracker.trim()]
      .filter(Boolean)
      .join('\n\n');
    if (await save(list)) newTracker = null;
  };

  const handleSubmit =
    (trackers: TorrentTracker[]): EventHandler<SubmitEvent, HTMLFormElement> =>
    (event) => {
      event.preventDefault();
      void addTracker(trackers);
    };
</script>

<TorrentData columns={COLUMNS}>
  {#snippet children(torrent: LoadedTorrent<Column>)}
    {const trackers = $derived(torrent[TRANSMISSION_COLUMN.TRACKERS])}
    {const stats = $derived(
      new Map(
        torrent[TRANSMISSION_COLUMN.TRACKER_STATS].map((trackerStats) => [
          trackerStats.announce,
          trackerStats,
        ])
      )
    )}
    <ActionBarView
      selectedCount={selectedTrackers.size}
      selectedKey="torrentDetails.trackers.selected"
    >
      <table>
        <thead>
          <tr>
            <th class="main">
              <span>{t('torrentDetails.trackers.title')}</span>
              <Badge>{trackers.length}</Badge>
            </th>
            <th>{t('torrentDetails.trackers.tier')}</th>
          </tr>
        </thead>
        <tbody>
          {#each trackers as { announce, tier } (announce)}
            {const trackerStats = $derived(stats.get(announce))}
            <tr>
              <td>
                <div class="tracker">
                  <Checkbox
                    onchange={(checked: boolean) =>
                      handleSelect(announce, checked)}
                    checked={selectedTrackers.has(announce)}
                  />
                  <div>
                    {announce}
                    {#if trackerStats}
                      {const { text, failed, details } = $derived(
                        getTrackerStatus(trackerStats)
                      )}
                      <div class="status">
                        <span class={{ failed }}>{text}</span>
                        {details.map((detail) => ` · ${detail}`).join('')}
                      </div>
                    {/if}
                  </div>
                </div>
              </td>
              <td class="tier">{tier}</td>
            </tr>
          {/each}
        </tbody>
      </table>

      {#snippet form()}
        <form class="new-tracker-form" onsubmit={handleSubmit(trackers)}>
          <Input
            bind:value={newTracker}
            name="tracker"
            type="url"
            placeholder={t('torrentDetails.trackers.urlPlaceholder')}
            validate={(value: string) => getNewTrackerError(value, trackers)}
            required
          />
          <Button type="submit" loading={saving}>
            {t('torrentDetails.trackers.add')}
          </Button>
        </form>
      {/snippet}

      {#snippet actions()}
        <Button
          priority="tertiary"
          disabled={saving}
          onclick={() => removeSelected(trackers)}
        >
          {t('torrentDetails.trackers.removeSelected')}
        </Button>
      {/snippet}
    </ActionBarView>
  {/snippet}
</TorrentData>

<style>
  table {
    color: var(--color-modal-text);
    font-size: 13px;
    width: 100%;
  }

  th {
    color: var(--color-modal-text-light);
    font-size: 9px;
    text-align: left;
    font-weight: inherit;
    padding: 0;
  }

  th.main {
    font-size: 14px;
    display: flex;
    align-items: center;
  }

  th > :global(.badge) {
    background: var(--color-modal-badge-background);
    color: var(--color-modal-text);
  }

  td {
    padding: 0;
    line-height: 16px;
  }

  td.tier {
    vertical-align: top;
  }

  .tracker {
    display: flex;
    gap: 8px;
    padding-bottom: 8px;
    word-break: break-word;
  }

  .status {
    color: var(--color-modal-text-light);
    font-size: 12px;
  }

  .failed {
    color: var(--color-negative);
  }

  .new-tracker-form {
    display: flex;
    gap: 8px;
  }

  .new-tracker-form > :global(.input-container) {
    margin: 0;
    flex-grow: 1;
  }
</style>
