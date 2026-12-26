<script lang="ts">
  import Input from '~components/Input';
  import ActionForm from '~components/Modal/ActionForm.svelte';
  import { TRANSMISSION_COLUMN } from '~helpers/constants/columns';
  import { alerts, torrents } from '~helpers/stores';
  import { t } from '~helpers/translationHelper';
  import type { TorrentId } from '~types/transmission';

  type Props = {
    ids: TorrentId[];
  };

  let { ids }: Props = $props();

  const getCurrentLabels = () => {
    const labels = torrents.value
      .filter(({ id }) => ids.includes(id))
      .flatMap((torrent) => torrent[TRANSMISSION_COLUMN.LABELS]);
    return [...new Set(labels)].join(', ');
  };

  // Only the labels from when the modal was opened, to not overwrite the field
  let value = $state<string | null>(getCurrentLabels());

  const handleSubmit = async () => {
    // Transmission doesn't accept empty labels
    const labels = (value ?? '')
      .split(',')
      .map((label) => label.trim())
      .filter(Boolean);
    await torrents.setTorrents(ids, {
      [TRANSMISSION_COLUMN.LABELS]: [...new Set(labels)],
    });
    alerts.add(t('setLabels.succeeded'));
  };
</script>

<ActionForm
  title={t('setLabels.title')}
  submitLabel={t('setLabels.submit')}
  errorMessage={t('setLabels.failed')}
  onsubmit={handleSubmit}
>
  <Input
    type="text"
    bind:value={value}
    placeholder={t('setLabels.placeholder')}
    label={t('setLabels.labels')}
  />
</ActionForm>
