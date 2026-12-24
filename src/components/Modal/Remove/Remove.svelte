<script lang="ts">
  import Checkbox from '~components/Checkbox';
  import ModalForm from '~components/Modal/ModalForm.svelte';
  import { alerts, torrents } from '~helpers/stores';
  import { countTorrents } from '~helpers/torrentHelper';
  import type { TorrentId } from '~types/transmission';

  type Props = {
    ids: TorrentId[];
  };

  let { ids }: Props = $props();

  let deleteData = $state(false);

  const handleSubmit = async () => {
    // The props are gone when the modal is closed in the meantime
    const count = countTorrents(ids.length);
    await torrents.remove(ids, deleteData);
    alerts.add(`Successfully removed ${count}`);
  };
</script>

<ModalForm
  title="Remove torrents"
  submitLabel="Remove torrents"
  errorMessage="Failed to remove {countTorrents(ids.length)}"
  onsubmit={handleSubmit}
>
  <p>Are you sure you want to remove {countTorrents(ids.length)}?</p>
  <Checkbox label="Delete local data" bind:checked={deleteData} />
</ModalForm>

<style>
  p {
    font-size: 14px;
    margin-bottom: 15px;
  }
</style>
