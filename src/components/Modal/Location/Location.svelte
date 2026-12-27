<script lang="ts">
  import Checkbox from '~components/Checkbox';
  import InputDestination from '~components/InputDestination';
  import ActionForm from '~components/Modal/ActionForm.svelte';
  import { SESSION_COLUMN } from '~helpers/constants/columns';
  import { alerts, session, torrents } from '~helpers/stores';
  import { t } from '~helpers/translationHelper';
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
      const data = await session.addColumns([SESSION_COLUMN.DOWNLOAD_DIR]);
      location = data[SESSION_COLUMN.DOWNLOAD_DIR] ?? null;
    } catch (error) {
      console.error(error);
      alerts.add(t('common.loadingDestinationFailed'), 'negative');
    } finally {
      loading = false;
    }
  };
  void loadDefaults();

  const handleSubmit = async () => {
    await torrents.setLocation(ids, location ?? '', moveData);
    alerts.add(t('setLocation.succeeded'));
  };
</script>

<ActionForm
  title={t('setLocation.title')}
  submitLabel={t('setLocation.submit')}
  errorMessage={t('setLocation.failed')}
  loading={loading}
  onsubmit={handleSubmit}
>
  <InputDestination
    bind:value={location}
    placeholder={t('setLocation.placeholder')}
    label={t('setLocation.location')}
    required
  />
  {#snippet options()}
    <Checkbox label={t('setLocation.moveData')} bind:checked={moveData} />
  {/snippet}
</ActionForm>
