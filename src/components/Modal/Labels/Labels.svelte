<script lang="ts">
  import Input from '~components/Input';
  import ActionForm from '~components/Modal/ActionForm.svelte';
  import { TRANSMISSION_COLUMN_LABELS } from '~helpers/constants/columns';
  import { alerts, torrents } from '~helpers/stores';
  import type { TorrentId } from '~types/transmission';

  type Props = {
    ids: TorrentId[];
  };

  let { ids }: Props = $props();

  const getCurrentLabels = () => {
    const labels = torrents.value
      .filter(({ id }) => ids.includes(id))
      .flatMap((torrent) => torrent[TRANSMISSION_COLUMN_LABELS]);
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
      [TRANSMISSION_COLUMN_LABELS]: [...new Set(labels)],
    });
    alerts.add('Successfully set labels');
  };
</script>

<ActionForm
  title="Set labels"
  submitLabel="Set labels"
  errorMessage="Failed to set labels"
  onsubmit={handleSubmit}
>
  <Input
    type="text"
    bind:value={value}
    placeholder="Enter labels"
    label="Labels (comma separated)"
  />
</ActionForm>
