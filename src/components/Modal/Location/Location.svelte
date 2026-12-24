<script lang="ts">
  import Checkbox from '~components/Checkbox';
  import InputPath from '~components/InputPath';
  import ActionForm from '~components/Modal/ActionForm.svelte';
  import { SESSION_COLUMN_DOWNLOAD_DIR } from '~helpers/constants/columns';
  import { alerts, session, torrents } from '~helpers/stores';
  import type { TorrentId } from '~types/transmission';

  type Props = {
    ids: TorrentId[];
  };

  let { ids }: Props = $props();

  let loading = $state(true);
  let location = $state<string | null>(null);
  let moveData = $state(true);

  const loadDefaults = async () => {
    try {
      const data = await session.addColumns([SESSION_COLUMN_DOWNLOAD_DIR]);
      location = data[SESSION_COLUMN_DOWNLOAD_DIR] ?? null;
    } catch (error) {
      console.error(error);
      alerts.add('Failed to load the default destination', 'negative');
    } finally {
      loading = false;
    }
  };
  void loadDefaults();

  const handleSubmit = async () => {
    await torrents.setLocation(ids, location ?? '', moveData);
    alerts.add('Successfully set location');
  };
</script>

<ActionForm
  title="Set torrent location"
  submitLabel="Set torrent location"
  errorMessage="Failed to set location"
  loading={loading}
  onsubmit={handleSubmit}
>
  <InputPath
    bind:value={location}
    placeholder="Destination"
    label="Torrent location"
    required
  />
  {#snippet options()}
    <Checkbox label="Move data" bind:checked={moveData} />
  {/snippet}
</ActionForm>
