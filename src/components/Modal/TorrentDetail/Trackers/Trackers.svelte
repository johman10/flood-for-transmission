<script>
  import { torrentDetails } from '~helpers/stores';
  import { TRANSMISSION_COLUMN_TRACKERS } from '~helpers/constants/columns';
  import Badge from '~components/Badge';
  import Input from '~components/Input';
  import ActionBarView from '~components/Modal/TorrentDetail/ActionBarView';
  import Checkbox from '~components/Checkbox';
  import Button from '~components/Button';

  $: trackers = $torrentDetails[TRANSMISSION_COLUMN_TRACKERS];
  let selectedTrackers = [];
  let newTracker = null;

  const toggleSelectedTracker = (trackerId) => {
    if (!selectedTrackers.includes(trackerId)) {
      selectedTrackers = [...selectedTrackers, trackerId];
      return;
    }

    selectedTrackers = selectedTrackers.filter((id) => id !== trackerId);
  };

  const removeTrackers = () => {
    let newTrackers = structuredClone(
      $torrentDetails[TRANSMISSION_COLUMN_TRACKERS]
    );
    newTrackers = newTrackers.filter((t) => !selectedTrackers.includes(t.id));
    newTrackers = newTrackers.map((tracker) => tracker.announce).join('\n\n');
    torrentDetails.setTrackers($torrentDetails, newTrackers);
    selectedTrackers = [];
  };

  const addTracker = (event) => {
    event.preventDefault();

    let newTrackers = structuredClone(
      $torrentDetails[TRANSMISSION_COLUMN_TRACKERS]
    );
    newTrackers = newTrackers.map((tracker) => tracker.announce);
    newTrackers = [...newTrackers, newTracker.trim()].join('\n\n');
    torrentDetails.setTrackers($torrentDetails, newTrackers);
    newTracker = null;
  };
</script>

<div class="container">
  <ActionBarView
    items={selectedTrackers}
    itemName="tracker"
    itemNamePlural="trackers"
  >
    <table>
      <thead>
        <tr>
          <th class="main">
            <span>Trackers</span>
            <Badge>{trackers.length}</Badge>
          </th>
          <th>TIER</th>
        </tr>
      </thead>
      <tbody>
        {#each trackers as tracker (tracker.id)}
          <tr>
            <td class="tracker-name">
              <Checkbox
                onchange={() => toggleSelectedTracker(tracker.id)}
                checked={selectedTrackers.includes(tracker.id)}
              />
              {tracker.announce}
            </td>
            <td>{tracker.tier}</td>
          </tr>
        {/each}
      </tbody>
    </table>

    <form class="new-tracker-form" slot="form" on:submit={addTracker}>
      <Input
        bind:value={newTracker}
        class="new-tracker-input"
        name="tracker"
        type="url"
        placeholder="Tracker announce URL"
      />
      <Button type="submit">Add tracker</Button>
    </form>

    <div slot="actions">
      <Button priority="tertiary" onclick={removeTrackers}>
        Remove selected
      </Button>
    </div>
  </ActionBarView>
</div>

<style>
  .container {
    height: 100%;
    display: flex;
    flex-direction: column;
  }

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

  td.tracker-name {
    display: flex;
    gap: 8px;
  }

  td > :global(.checkbox.label) {
    margin-left: 0;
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
