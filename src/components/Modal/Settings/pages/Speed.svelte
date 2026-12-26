<script lang="ts">
  import Checkbox from '~components/Checkbox';
  import DayPicker from '~components/DayPicker';
  import Input from '~components/Input';
  import { SESSION_COLUMN } from '~helpers/constants/columns';
  import { minutesToTime, timeToMinutes } from '~helpers/timeHelper';
  import { t } from '~helpers/translationHelper';
  import type { SettingsValues } from '~types/settings';
  import Header from '~components/Modal/Settings/Header.svelte';
  import TransmissionSettingsForm from '~components/Modal/Settings/TransmissionSettingsForm.svelte';

  const COLUMNS = [
    SESSION_COLUMN.SPEED_LIMIT_UP_ENABLED,
    SESSION_COLUMN.SPEED_LIMIT_UP,
    SESSION_COLUMN.SPEED_LIMIT_DOWN_ENABLED,
    SESSION_COLUMN.SPEED_LIMIT_DOWN,
    SESSION_COLUMN.ALT_SPEED_ENABLED,
    SESSION_COLUMN.ALT_SPEED_UP,
    SESSION_COLUMN.ALT_SPEED_DOWN,
    SESSION_COLUMN.ALT_SPEED_TIME_ENABLED,
    SESSION_COLUMN.ALT_SPEED_TIME_BEGIN,
    SESSION_COLUMN.ALT_SPEED_TIME_END,
    SESSION_COLUMN.ALT_SPEED_TIME_DAY,
  ] as const;
  type Column = (typeof COLUMNS)[number];

  const toTime = (minutes: number | null) =>
    minutes === null ? null : minutesToTime(minutes);
  const toMinutes = (time: string | null) =>
    time ? timeToMinutes(time) : null;
</script>

<TransmissionSettingsForm
  savedKey="settings.speed.saved"
  savingFailedKey="settings.speed.savingFailed"
  columns={COLUMNS}
>
  {#snippet children(values: SettingsValues<Column>)}
    <Header text={t('settings.speed.limits')} />
    <Checkbox
      bind:checked={values[SESSION_COLUMN.SPEED_LIMIT_UP_ENABLED]}
      label={t('settings.speed.upload')}
    />
    <Input
      bind:value={values[SESSION_COLUMN.SPEED_LIMIT_UP]}
      type="number"
      required={values[SESSION_COLUMN.SPEED_LIMIT_UP_ENABLED]}
    />

    <Checkbox
      bind:checked={values[SESSION_COLUMN.SPEED_LIMIT_DOWN_ENABLED]}
      label={t('settings.speed.download')}
    />
    <Input
      bind:value={values[SESSION_COLUMN.SPEED_LIMIT_DOWN]}
      type="number"
      required={values[SESSION_COLUMN.SPEED_LIMIT_DOWN_ENABLED]}
    />

    <Header text={t('settings.speed.alternativeLimits')} />
    <Checkbox
      bind:checked={values[SESSION_COLUMN.ALT_SPEED_ENABLED]}
      label={t('settings.speed.alternativeEnabled')}
    />
    <!-- Always required, because these can be enabled from the panel too -->
    <Input
      bind:value={values[SESSION_COLUMN.ALT_SPEED_UP]}
      label={t('settings.speed.upload')}
      type="number"
      required
    />
    <Input
      bind:value={values[SESSION_COLUMN.ALT_SPEED_DOWN]}
      label={t('settings.speed.download')}
      type="number"
      required
    />

    <Checkbox
      bind:checked={values[SESSION_COLUMN.ALT_SPEED_TIME_ENABLED]}
      label={t('settings.speed.scheduled')}
    />
    <DayPicker
      bind:value={values[SESSION_COLUMN.ALT_SPEED_TIME_DAY]}
      label={t('settings.speed.days')}
      required={values[SESSION_COLUMN.ALT_SPEED_TIME_ENABLED]}
    />
    <Input
      bind:value={
        () => toTime(values[SESSION_COLUMN.ALT_SPEED_TIME_BEGIN]),
        (time: string | null) =>
          (values[SESSION_COLUMN.ALT_SPEED_TIME_BEGIN] = toMinutes(time))
      }
      label={t('settings.speed.from')}
      type="time"
      required={values[SESSION_COLUMN.ALT_SPEED_TIME_ENABLED]}
    />
    <Input
      bind:value={
        () => toTime(values[SESSION_COLUMN.ALT_SPEED_TIME_END]),
        (time: string | null) =>
          (values[SESSION_COLUMN.ALT_SPEED_TIME_END] = toMinutes(time))
      }
      label={t('settings.speed.to')}
      type="time"
      required={values[SESSION_COLUMN.ALT_SPEED_TIME_ENABLED]}
    />
  {/snippet}
</TransmissionSettingsForm>
