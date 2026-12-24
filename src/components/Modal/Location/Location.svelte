<script lang="ts">
  import Checkbox from '~components/Checkbox';
  import InputPath from '~components/InputPath';
  import ModalForm from '~components/Modal/ModalForm.svelte';
  import { SESSION_COLUMN_DOWNLOAD_DIR } from '~helpers/constants/columns';
  import { PATH_VALIDATION_REGEX } from '~helpers/constants/paths';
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

<ModalForm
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
    pattern={PATH_VALIDATION_REGEX}
    validationMessage="Destination must be an absolute path."
    required
  />
  {#snippet options()}
    <Checkbox label="Move data" bind:checked={moveData} />
  {/snippet}
</ModalForm>
