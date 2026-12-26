<script lang="ts">
  import Checkbox from '~components/Checkbox';
  import ActionForm from '~components/Modal/ActionForm.svelte';
  import { alerts, deleteDataByDefault, torrents } from '~helpers/stores';
  import { t } from '~helpers/translationHelper';
  import type { TorrentId } from '~types/transmission';

  type Props = {
    ids: TorrentId[];
  };

  let { ids }: Props = $props();

  let deleteData = $state(deleteDataByDefault.value);

  const handleSubmit = async () => {
    // The props are gone when the modal is closed in the meantime
    const count = ids.length;
    await torrents.remove(ids, deleteData);
    alerts.add(t('removeTorrents.succeeded', { count }));
  };
</script>

<ActionForm
  title={t('removeTorrents.title')}
  submitLabel={t('removeTorrents.submit')}
  errorMessage={t('removeTorrents.failed', { count: ids.length })}
  onsubmit={handleSubmit}
>
  <p>{t('removeTorrents.question', { count: ids.length })}</p>
  <Checkbox label={t('removeTorrents.deleteData')} bind:checked={deleteData} />
</ActionForm>

<style>
  p {
    font-size: 14px;
    margin-bottom: 15px;
  }
</style>
