<script lang="ts">
  import Checkbox from '~components/Checkbox';
  import Input from '~components/Input';
  import { SESSION_COLUMN } from '~helpers/constants/columns';
  import { MAX_PORT } from '~helpers/constants/limits';
  import { session } from '~helpers/stores';
  import type { SessionUpdate } from '~types/transmission';
  import Header from './Header.svelte';
  import TransmissionSettingsForm from './TransmissionSettingsForm.svelte';

  const COLUMNS = [
    SESSION_COLUMN.PEER_PORT,
    SESSION_COLUMN.PEER_PORT_RANDOM_ON_START,
    SESSION_COLUMN.PORT_FORWARDING_ENABLED,
    SESSION_COLUMN.UTP_ENABLED,
  ] as const;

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
  {#snippet children(values)}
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
    <Checkbox
      label="Enable uTP for peer communication"
      bind:checked={values[SESSION_COLUMN.UTP_ENABLED]}
    />
  {/snippet}
</TransmissionSettingsForm>
