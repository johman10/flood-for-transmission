<script lang="ts">
  import Checkbox from '~components/Checkbox';
  import Input from '~components/Input';
  import Select from '~components/Select';
  import { SESSION_COLUMN } from '~helpers/constants/columns';
  import { MAX_PORT } from '~helpers/constants/limits';
  import { session } from '~helpers/stores';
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
  const TRANSPORT_OPTIONS = [
    { label: 'uTP, then TCP', value: 'utp,tcp' },
    { label: 'TCP, then uTP', value: 'tcp,utp' },
    { label: 'Only uTP', value: 'utp' },
    { label: 'Only TCP', value: 'tcp' },
  ];

  const PORT_STATUSES = {
    checking: 'Checking if the port is open…',
    open: 'Port is open',
    closed: 'Port is closed',
    failed: "Couldn't check the port",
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

<TransmissionSettingsForm name="network" columns={COLUMNS} onsave={handleSave}>
  {#snippet children(values: SettingsValues<Column>)}
    <Header text="Listening port" />
    <Input
      label="Peer listening port"
      bind:value={values[SESSION_COLUMN.PEER_PORT]}
      type="number"
      min={1}
      max={MAX_PORT}
      hint={PORT_STATUSES[portStatus]}
      required
    />
    <Checkbox
      label="Randomize port on launch"
      bind:checked={values[SESSION_COLUMN.PEER_PORT_RANDOM_ON_START]}
    />
    <Checkbox
      label="Use port forwarding from my router"
      bind:checked={values[SESSION_COLUMN.PORT_FORWARDING_ENABLED]}
    />

    <Header text="Options" />
    <Select
      label="Protocol for peers"
      options={TRANSPORT_OPTIONS}
      bind:value={
        () => values[SESSION_COLUMN.PREFERRED_TRANSPORTS].join(','),
        (transports: string) =>
          (values[SESSION_COLUMN.PREFERRED_TRANSPORTS] = transports.split(
            ','
          ) as Session['preferred_transports'])
      }
      hint="Only using uTP can break web seeds."
    />

    <Header text="Security" />
    <Checkbox
      label="Block logins after too many failed attempts:"
      bind:checked={values[SESSION_COLUMN.ANTI_BRUTE_FORCE_ENABLED]}
    />
    <Input
      bind:value={values[SESSION_COLUMN.ANTI_BRUTE_FORCE_THRESHOLD]}
      type="number"
      min={1}
      hint="After this many failed attempts nobody can log in until Transmission restarts, including you."
      required={values[SESSION_COLUMN.ANTI_BRUTE_FORCE_ENABLED]}
    />
  {/snippet}
</TransmissionSettingsForm>
