<script lang="ts">
  import Badge from '~components/Badge';
  import Icon from '~components/Icon';
  import TorrentData from '~components/Modal/TorrentDetail/TorrentData.svelte';
  import { TRANSMISSION_COLUMN } from '~helpers/constants/columns';
  import { formatPercentage } from '~helpers/numberHelper.svelte';
  import { getSpeed } from '~helpers/sizeHelper';
  import { getTorrentDetails, ipAddress, session } from '~helpers/stores';
  import type { LoadedTorrent } from '~helpers/stores/torrentDetails.svelte';
  import { t } from '~helpers/translationHelper';
  import type { TranslationKey } from '~types/translations';
  import type { TorrentPeersFrom } from '~types/transmission';

  const torrentDetails = getTorrentDetails();

  const COLUMNS = [
    TRANSMISSION_COLUMN.PEERS,
    TRANSMISSION_COLUMN.PEERS_FROM,
  ] as const;
  type Column = (typeof COLUMNS)[number];

  const SOURCES: Record<keyof TorrentPeersFrom, TranslationKey> = {
    from_tracker: 'torrentDetails.peers.fromTrackers',
    from_dht: 'torrentDetails.peers.fromDht',
    from_pex: 'torrentDetails.peers.fromPex',
    from_lpd: 'torrentDetails.peers.fromLocalNetwork',
    from_ltep: 'torrentDetails.peers.fromExtensionProtocol',
    from_holepunch: 'torrentDetails.peers.fromHolePunching',
    from_cache: 'torrentDetails.peers.fromEarlierSession',
    from_incoming: 'torrentDetails.peers.fromIncoming',
  };

  const getSources = (peersFrom: TorrentPeersFrom) =>
    (Object.keys(SOURCES) as (keyof TorrentPeersFrom)[])
      .flatMap((source) => {
        const count = peersFrom[source];
        return count ? [t(SOURCES[source], { count })] : [];
      })
      .join(' · ');

  $effect(() => {
    const peers = torrentDetails.get(COLUMNS)?.[TRANSMISSION_COLUMN.PEERS];
    if (peers) void ipAddress.add(peers.map(({ address }) => address));
  });
</script>

<div class="container">
  <TorrentData columns={COLUMNS}>
    {#snippet children(torrent: LoadedTorrent<Column>)}
      {const peers = $derived(torrent[TRANSMISSION_COLUMN.PEERS])}
      {const sources = $derived(
        getSources(torrent[TRANSMISSION_COLUMN.PEERS_FROM])
      )}
      {#if sources}<p class="sources">{sources}</p>{/if}
      <table>
        <thead>
          <tr>
            <th class="main">
              <span>{t('torrentDetails.peers.title')}</span>
              <Badge>{peers.length}</Badge>
            </th>
            <th>{t('torrentDetails.peers.download')}</th>
            <th>{t('torrentDetails.peers.upload')}</th>
            <th>%</th>
            <th>{t('torrentDetails.peers.client')}</th>
            <th>{t('torrentDetails.peers.connection')}</th>
            <th>{t('torrentDetails.peers.encryption')}</th>
          </tr>
        </thead>
        <tbody>
          {#each peers as peer (`${peer.address} ${peer.port}`)}
            {const country = $derived(ipAddress.list[peer.address])}
            <tr>
              <td
                class="address-cell"
                title={t('torrentDetails.peers.port', { port: peer.port })}
              >
                {#if country}
                  <img
                    class="flag"
                    src="images/flags/{country.country_code.toLowerCase()}.png"
                    alt={country.country_code}
                    title={country.country_name}
                  />
                {:else}
                  <img
                    class="flag"
                    src="images/flags/_unknown.png"
                    alt={t('torrentDetails.peers.unknownCountry')}
                  />
                {/if}
                <span class="address">{peer.address}</span>
              </td>
              {@render speed(peer.rate_to_client)}
              {@render speed(peer.rate_to_peer)}
              <td>{formatPercentage(Math.round(peer.progress * 100))}</td>
              <td>{peer.client_name}</td>
              <td>
                <div
                  class="connection"
                  title={peer.is_incoming
                    ? t('torrentDetails.peers.incoming')
                    : t('torrentDetails.peers.outgoing')}
                >
                  {peer.is_utp ? 'µTP' : 'TCP'}
                  <Icon name={peer.is_incoming ? 'Download' : 'Upload'} />
                </div>
              </td>
              <td>
                {#if peer.is_encrypted}
                  <Icon name="Checkmark" />
                {/if}
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    {/snippet}
  </TorrentData>
</div>

{#snippet speed(rate: number)}
  {const { value, size } = $derived(getSpeed(rate, session.value?.units))}
  <td>{value}<em class="unit">{size}</em></td>
{/snippet}

<style>
  .container {
    padding: 20px 25px;
    height: 100%;
    overflow-y: auto;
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
    padding: 0 5px;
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
    padding: 0 5px;
    line-height: 16px;
    white-space: nowrap;
  }

  td > :global(.icon) {
    height: 12px;
    fill: var(--color-positive);
  }

  .address-cell {
    position: relative;
  }

  .address {
    margin-left: 23px;
  }

  .flag {
    width: 16px;
    vertical-align: middle;
    display: inline-block;
    position: absolute;
    left: 5px;
  }

  .sources {
    color: var(--color-modal-text-light);
    font-size: 12px;
    line-height: 16px;
    padding: 0 5px 10px;
  }

  .connection {
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .connection > :global(.icon) {
    height: 9px;
    width: 9px;
    fill: currentColor;
  }

  .unit {
    font-size: 11px;
    font-style: normal;
    opacity: 0.8;
  }
</style>
