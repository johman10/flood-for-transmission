<script lang="ts">
  import Checkbox from '~components/Checkbox';
  import Input from '~components/Input';
  import Select from '~components/Select';
  import { SESSION_COLUMN } from '~helpers/constants/columns';
  import { MAX_PORT } from '~helpers/constants/limits';
  import { session } from '~helpers/stores';
  import { t } from '~helpers/translationHelper';
  import type { SettingsValues } from '~types/settings';
  import type { Session, SessionUpdate } from '~types/transmission';
  import Header from '~components/Modal/Settings/Header.svelte';
  import TransmissionSettingsForm from '~components/Modal/Settings/TransmissionSettingsForm.svelte';

  const COLUMNS = [
    SESSION_COLUMN.PEER_PORT,
    SESSION_COLUMN.PEER_PORT_RANDOM_ON_START,
    SESSION_COLUMN.PORT_FORWARDING_ENABLED,
    SESSION_COLUMN.PREFERRED_TRANSPORTS,
    SESSION_COLUMN.ANTI_BRUTE_FORCE_ENABLED,
    SESSION_COLUMN.ANTI_BRUTE_FORCE_THRESHOLD,
  ] as const;
  type Column = (typeof COLUMNS)[number];

  // In order of preference, a protocol that isn't in the list is disabled
  const transportOptions = $derived([
    { label: t('settings.network.utpThenTcp'), value: 'utp,tcp' },
    { label: t('settings.network.tcpThenUtp'), value: 'tcp,utp' },
    { label: t('settings.network.onlyUtp'), value: 'utp' },
    { label: t('settings.network.onlyTcp'), value: 'tcp' },
  ]);

  const PORT_STATUSES = {
    checking: 'settings.network.portChecking',
    open: 'settings.network.portOpen',
    closed: 'settings.network.portClosed',
    failed: 'settings.network.portCheckFailed',
  } as const;

  let portStatus = $state<keyof typeof PORT_STATUSES>('checking');
  let lastTest = 0;

  const testPort = async () => {
    // An earlier test can still be running, for the previous port
    const test = ++lastTest;
    portStatus = 'checking';

    const status = await session.getPortTest().then(
      (isOpen) => (isOpen ? 'open' : 'closed'),
      () => 'failed' as const
    );
    if (test === lastTest) portStatus = status;
  };
  void testPort();

  const handleSave = (changes: SessionUpdate) => {
    if (SESSION_COLUMN.PEER_PORT in changes) void testPort();
  };
</script>

<TransmissionSettingsForm
  savedKey="settings.network.saved"
  savingFailedKey="settings.network.savingFailed"
  columns={COLUMNS}
  onsave={handleSave}
>
  {#snippet children(values: SettingsValues<Column>)}
    <Header text={t('settings.network.listeningPort')} />
    <Input
      label={t('settings.network.peerPort')}
      bind:value={values[SESSION_COLUMN.PEER_PORT]}
      type="number"
      min={1}
      max={MAX_PORT}
      hint={t(PORT_STATUSES[portStatus])}
      required
    />
    <Checkbox
      label={t('settings.network.randomPort')}
      bind:checked={values[SESSION_COLUMN.PEER_PORT_RANDOM_ON_START]}
    />
    <Checkbox
      label={t('settings.network.portForwarding')}
      bind:checked={values[SESSION_COLUMN.PORT_FORWARDING_ENABLED]}
    />

    <Header text={t('settings.network.options')} />
    <Select
      label={t('settings.network.protocol')}
      options={transportOptions}
      bind:value={
        () => values[SESSION_COLUMN.PREFERRED_TRANSPORTS].join(','),
        (transports: string) =>
          (values[SESSION_COLUMN.PREFERRED_TRANSPORTS] = transports.split(
            ','
          ) as Session['preferred_transports'])
      }
      hint={t('settings.network.protocolHint')}
    />

    <Header text={t('settings.network.security')} />
    <Checkbox
      label={t('settings.network.blockLogins')}
      bind:checked={values[SESSION_COLUMN.ANTI_BRUTE_FORCE_ENABLED]}
    />
    <Input
      bind:value={values[SESSION_COLUMN.ANTI_BRUTE_FORCE_THRESHOLD]}
      type="number"
      min={1}
      hint={t('settings.network.blockLoginsHint')}
      required={values[SESSION_COLUMN.ANTI_BRUTE_FORCE_ENABLED]}
    />
  {/snippet}
</TransmissionSettingsForm>
