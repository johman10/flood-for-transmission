<script lang="ts">
  import Checkbox from '~components/Checkbox';
  import ActionForm from '~components/Modal/ActionForm.svelte';
  import { alerts, deleteDataByDefault, torrents } from '~helpers/stores';
  import { countTorrents } from '~helpers/torrentHelper';
  import type { TorrentId } from '~types/transmission';

  type Props = {
    ids: TorrentId[];
  };

  let { ids }: Props = $props();

  let deleteData = $state(deleteDataByDefault.value);

  const handleSubmit = async () => {
    // The props are gone when the modal is closed in the meantime
    const count = countTorrents(ids.length);
    await torrents.remove(ids, deleteData);
    alerts.add(`Successfully removed ${count}`);
  };
</script>

<ActionForm
  title="Remove torrents"
  submitLabel="Remove torrents"
  errorMessage="Failed to remove {countTorrents(ids.length)}"
  onsubmit={handleSubmit}
>
  <p>Are you sure you want to remove {countTorrents(ids.length)}?</p>
  <Checkbox label="Delete local data" bind:checked={deleteData} />
</ActionForm>

<style>
  p {
    font-size: 14px;
    margin-bottom: 15px;
  }
</style>
