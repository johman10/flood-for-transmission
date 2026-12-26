<script lang="ts">
  import Icon from '~components/Icon';
  import Dropdown from '~components/Dropdown';
  import Switch from '~components/Switch';
  import { Settings } from '~components/Modal';
  import { getSpeed, getSpeedPerSize } from '~helpers/sizeHelper';
  import { session, modals } from '~helpers/stores';
  import { SESSION_COLUMN } from '~helpers/constants/columns';
  import { t } from '~helpers/translationHelper';
  import type { SpeedDirection } from '~types/speed';

  type SpeedLimitOption = {
    name: string;
    // In kB/s, null means unlimited
    value: number | null;
    direction: SpeedDirection;
    selected: boolean;
  };

  const getOptions = (direction: SpeedDirection): SpeedLimitOption[] => {
    const currentLimit = session.speedLimit(direction);
    const units = session.value?.[SESSION_COLUMN.UNITS];
    const perSize = getSpeedPerSize(units);
    const speedLimits = [
      1,
      10,
      100,
      500,
      1 * perSize,
      2 * perSize,
      5 * perSize,
      10 * perSize,
    ];

    return [
      ...speedLimits.map((speedLimit) => {
        const { value, size } = getSpeed(speedLimit, units, 'kB');

        return {
          name: `${value}${size}`,
          value: speedLimit,
          direction,
          selected: currentLimit === speedLimit,
        };
      }),
      {
        name: t('panel.unlimited'),
        value: null,
        direction,
        selected: currentLimit === null,
      },
    ];
  };

  const speedLimitLists = $derived({
    [t('panel.download')]: getOptions('download'),
    [t('panel.upload')]: getOptions('upload'),
  });
  const altSpeedEnabled = $derived(
    session.value?.[SESSION_COLUMN.ALT_SPEED_ENABLED] ?? false
  );

  const openSettings = () => {
    modals.open({ component: Settings, large: true });
  };

  const handleSelect = ({ direction, value }: SpeedLimitOption) => {
    session.updateSpeedLimit(direction, value);
  };

  const toggleAltSpeeds = (enabled: boolean) => {
    session.toggleAltSpeeds(enabled);
  };
</script>

<div class="actions">
  <Dropdown
    header={t('panel.speedLimits')}
    onselect={handleSelect}
    lists={speedLimitLists}
  >
    {#snippet trigger()}
      <div class="trigger">
        <Icon name="Limits" />
      </div>
    {/snippet}
    {#snippet bottom()}
      <div class="alt-speed-row">
        {t('panel.alternativeSpeeds')}
        <Switch
          label={t('panel.alternativeSpeeds')}
          checked={altSpeedEnabled}
          onchange={toggleAltSpeeds}
        />
      </div>
    {/snippet}
  </Dropdown>
  <Icon name="SettingsIcon" onclick={openSettings} />
</div>

<style>
  .actions {
    fill: var(--color-text);
    display: flex;
    padding: 5px;
    margin-bottom: 5px;
  }

  .trigger {
    display: flex;
  }

  .actions :global(.icon) {
    padding: 10px;
    height: 13px;
    width: 13px;
    box-sizing: initial;
    transition: fill 0.25s;
  }

  .actions :global(.icon):hover {
    fill: var(--color-active);
  }

  .alt-speed-row {
    border-top: solid 1px rgba(41, 51, 65, 0.05);
    padding: 10px 15px;
    font-size: 13px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
</style>
