<script lang="ts">
  import Button from '~components/Button';
  import Checkbox from '~components/Checkbox';
  import Input from '~components/Input';
  import Select from '~components/Select';
  import { SESSION_COLUMN } from '~helpers/constants/columns';
  import { MAX_PEER_LIMIT } from '~helpers/constants/limits';
  import { alerts, session } from '~helpers/stores';
  import { t } from '~helpers/translationHelper';
  import type { SaveSettings, SettingsValues } from '~types/settings';
  import Header from '~components/Modal/Settings/Header.svelte';
  import TransmissionSettingsForm from '~components/Modal/Settings/TransmissionSettingsForm.svelte';

  const COLUMNS = [
    SESSION_COLUMN.PEER_LIMIT_PER_TORRENT,
    SESSION_COLUMN.PEER_LIMIT_GLOBAL,
    SESSION_COLUMN.PEX_ENABLED,
    SESSION_COLUMN.DHT_ENABLED,
    SESSION_COLUMN.LPD_ENABLED,
    SESSION_COLUMN.ENCRYPTION,
    SESSION_COLUMN.BLOCKLIST_ENABLED,
    SESSION_COLUMN.BLOCKLIST_URL,
  ] as const;
  type Column = (typeof COLUMNS)[number];
  const READONLY_COLUMNS = [SESSION_COLUMN.BLOCKLIST_SIZE] as const;

  const encryptionOptions = $derived([
    { label: t('settings.peers.encryptionRequired'), value: 'required' },
    { label: t('settings.peers.encryptionPreferred'), value: 'preferred' },
    { label: t('settings.peers.encryptionAllowed'), value: 'allowed' },
  ] as const);

  const numberFormatter = new Intl.NumberFormat();

  const blocklistSize = $derived(
    session.value?.[SESSION_COLUMN.BLOCKLIST_SIZE] ?? 0
  );

  let blocklistInput = $state<HTMLInputElement>();
  let updatingBlocklist = $state(false);

  // Transmission downloads the blocklist from the saved URL
  const updateBlocklist = async (saveUrl: () => Promise<void>) => {
    if (!blocklistInput?.reportValidity()) return;

    updatingBlocklist = true;
    try {
      await saveUrl();
      await session.updateBlocklist();
      alerts.add(t('settings.peers.blocklistUpdated'));
    } catch (error) {
      console.error(error);
      alerts.add(t('settings.peers.updatingBlocklistFailed'), 'negative');
    } finally {
      updatingBlocklist = false;
    }
  };
</script>

<TransmissionSettingsForm
  savedKey="settings.peers.saved"
  savingFailedKey="settings.peers.savingFailed"
  columns={COLUMNS}
  readonlyColumns={READONLY_COLUMNS}
>
  {#snippet children(
    values: SettingsValues<Column>,
    save: SaveSettings<Column>
  )}
    <Header text={t('settings.peers.connections')} />
    <Input
      bind:value={values[SESSION_COLUMN.PEER_LIMIT_PER_TORRENT]}
      label={t('settings.peers.maxPerTorrent')}
      type="number"
      max={MAX_PEER_LIMIT}
      required
    />
    <Input
      bind:value={values[SESSION_COLUMN.PEER_LIMIT_GLOBAL]}
      label={t('settings.peers.maxOverall')}
      type="number"
      max={MAX_PEER_LIMIT}
      required
    />

    <Header text={t('settings.peers.options')} />
    <Checkbox
      bind:checked={values[SESSION_COLUMN.PEX_ENABLED]}
      label={t('settings.peers.pex')}
    />
    <Checkbox
      bind:checked={values[SESSION_COLUMN.DHT_ENABLED]}
      label={t('settings.peers.dht')}
    />
    <Checkbox
      bind:checked={values[SESSION_COLUMN.LPD_ENABLED]}
      label={t('settings.peers.lpd')}
    />

    <Header text={t('settings.peers.privacy')} />
    <Select
      options={encryptionOptions}
      bind:value={values[SESSION_COLUMN.ENCRYPTION]}
      direction="below"
      label={t('settings.peers.encryption')}
    />

    <Header text={t('settings.peers.blocklist')} />
    <Checkbox
      bind:checked={values[SESSION_COLUMN.BLOCKLIST_ENABLED]}
      label={t('settings.peers.enableBlocklist')}
    />
    <Input
      bind:value={values[SESSION_COLUMN.BLOCKLIST_URL]}
      bind:input={blocklistInput}
      type="url"
      hint={t('settings.peers.blocklistSize', {
        count: blocklistSize,
        size: numberFormatter.format(blocklistSize),
      })}
      required={values[SESSION_COLUMN.BLOCKLIST_ENABLED]}
    />
    <div class="update-wrapper">
      <Button
        priority="tertiary"
        onclick={() =>
          updateBlocklist(() => save([SESSION_COLUMN.BLOCKLIST_URL]))}
        disabled={!values[SESSION_COLUMN.BLOCKLIST_URL]}
        loading={updatingBlocklist}
      >
        {t('settings.peers.updateBlocklist')}
      </Button>
    </div>
  {/snippet}
</TransmissionSettingsForm>

<style>
  .update-wrapper {
    margin-bottom: 15px;
  }
</style>
