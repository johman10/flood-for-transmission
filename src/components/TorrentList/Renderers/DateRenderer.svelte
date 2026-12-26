<script lang="ts">
  import { dateFormat, timeFormat } from '~helpers/stores';
  import { formatDate, formatTime } from '~helpers/timeHelper';

  type Props = {
    // In seconds, 0 when it didn't happen yet
    value: number | undefined;
  };

  let { value }: Props = $props();

  const date = $derived(value && value > 0 ? new Date(value * 1000) : null);
</script>

{#if date}
  {formatDate(date, dateFormat.value)} {formatTime(date, timeFormat.value)}
{:else}
  -
{/if}
