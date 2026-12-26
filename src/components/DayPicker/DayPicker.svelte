<script lang="ts">
  import { getWeekdayName } from '~helpers/timeHelper';
  import { t } from '~helpers/translationHelper';

  type Props = {
    // The sum of the values of the selected days
    value: number | null;
    label: string;
    required?: boolean;
  };

  // The values that Transmission uses, its week starts on Sunday
  const DAYS = [
    { weekday: 1, value: 2 },
    { weekday: 2, value: 4 },
    { weekday: 3, value: 8 },
    { weekday: 4, value: 16 },
    { weekday: 5, value: 32 },
    { weekday: 6, value: 64 },
    { weekday: 0, value: 1 },
  ];

  let { value = $bindable(), label, required = false }: Props = $props();

  const selectedDays = $derived(value ?? 0);
  let container: HTMLElement;

  // Required on a checkbox is only about that checkbox itself
  $effect(() => {
    const message = required && !selectedDays ? t('fields.dayRequired') : '';
    container.querySelector('input')?.setCustomValidity(message);
  });
</script>

<div class="day-picker" bind:this={container}>
  <div class="label">{label}</div>
  <div class="days">
    {#each DAYS as day (day.value)}
      {const selected = $derived((selectedDays & day.value) !== 0)}
      <label class={['day', { selected }]}>
        <input
          type="checkbox"
          checked={selected}
          onchange={() => (value = selectedDays ^ day.value)}
        />
        {getWeekdayName(day.weekday)}
      </label>
    {/each}
  </div>
</div>

<style>
  .day-picker {
    margin-bottom: 15px;
  }

  .label {
    font-size: 13px;
    margin-bottom: 3px;
  }

  .days {
    display: flex;
    border: 1px solid var(--color-input-border);
    border-radius: 4px;
    overflow: hidden;
  }

  .day {
    position: relative;
    flex: 1;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--color-input-background);
    color: var(--color-input-text);
    cursor: pointer;
    font-size: 13px;
    user-select: none;
    transition-property: background-color, color;
    transition-duration: 0.25s;
    transition-timing-function: ease-in-out;
  }

  .day + .day {
    border-left: 1px solid var(--color-input-border);
  }

  .day:hover {
    color: var(--color-input-text-hover);
  }

  .day.selected {
    background: var(--color-input-background-active);
    color: var(--color-active);
  }

  .day:focus-within {
    box-shadow: inset 0 0 0 1px var(--color-input-border-active);
  }

  /* Invisible instead of hidden, for the keyboard and the validation message */
  input {
    position: absolute;
    inset: 0;
    margin: 0;
    opacity: 0;
    cursor: pointer;
  }
</style>
