<script lang="ts">
  import Button from '~components/Button';
  import Checkbox from '~components/Checkbox';
  import Input from '~components/Input';
  import Select from '~components/Select';
  import { SESSION_COLUMN } from '~helpers/constants/columns';
  import { MAX_PEER_LIMIT } from '~helpers/constants/limits';
  import { alerts, session } from '~helpers/stores';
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

  const ENCRYPTION_OPTIONS = [
    { label: 'Required', value: 'required' },
    { label: 'Preferred', value: 'preferred' },
    { label: 'Allowed', value: 'allowed' },
  ] as const;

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
      alerts.add('Successfully updated your blocklist');
    } catch (error) {
      console.error(error);
      alerts.add(
        'Failed updating your blocklist, please try again',
        'negative'
      );
    } finally {
      updatingBlocklist = false;
    }
  };
</script>

<TransmissionSettingsForm
  name="peers"
  columns={COLUMNS}
  readonlyColumns={READONLY_COLUMNS}
>
  {#snippet children(
    values: SettingsValues<Column>,
    save: SaveSettings<Column>
  )}
    <Header text="Connections" />
    <Input
      bind:value={values[SESSION_COLUMN.PEER_LIMIT_PER_TORRENT]}
      label="Max peers per torrent"
      type="number"
      max={MAX_PEER_LIMIT}
      required
    />
    <Input
      bind:value={values[SESSION_COLUMN.PEER_LIMIT_GLOBAL]}
      label="Max peers overall"
      type="number"
      max={MAX_PEER_LIMIT}
      required
    />

    <Header text="Options" />
    <Checkbox
      bind:checked={values[SESSION_COLUMN.PEX_ENABLED]}
      label="Use PEX to find more peers"
    />
    <Checkbox
      bind:checked={values[SESSION_COLUMN.DHT_ENABLED]}
      label="Use DHT to find more peers"
    />
    <Checkbox
      bind:checked={values[SESSION_COLUMN.LPD_ENABLED]}
      label="Use LPD to find more peers"
    />

    <Header text="Privacy" />
    <Select
      options={ENCRYPTION_OPTIONS}
      bind:value={values[SESSION_COLUMN.ENCRYPTION]}
      direction="below"
      label="Encryption"
    />

    <Header text="Blocklist" />
    <Checkbox
      bind:checked={values[SESSION_COLUMN.BLOCKLIST_ENABLED]}
      label="Enable blocklist"
    />
    <Input
      bind:value={values[SESSION_COLUMN.BLOCKLIST_URL]}
      bind:input={blocklistInput}
      type="url"
      hint="Blocklist has {numberFormatter.format(blocklistSize)} rules"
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
        Update blocklist
      </Button>
    </div>
  {/snippet}
</TransmissionSettingsForm>

<style>
  .update-wrapper {
    margin-bottom: 15px;
  }
</style>
