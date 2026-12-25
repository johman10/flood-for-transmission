<script lang="ts">
  import DetailsForm, {
    DETAILS_COLUMNS,
  } from '~components/Modal/TorrentDetail/DetailsForm.svelte';
  import TorrentData from '~components/Modal/TorrentDetail/TorrentData.svelte';
</script>

<TorrentData columns={DETAILS_COLUMNS}>
  {#snippet children(torrent)}
    <DetailsForm torrent={torrent} />
  {/snippet}
</TorrentData>
