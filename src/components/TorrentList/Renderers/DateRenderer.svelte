<script lang="ts">
  import { timeConfig } from '~helpers/stores';
  import { formatDate } from '~helpers/timeHelper';

  type Props = {
    // In seconds, 0 when it didn't happen yet
    value: number | undefined;
  };

  let { value }: Props = $props();
</script>

{value && value > 0 ? formatDate(value, timeConfig.value) : '-'}
