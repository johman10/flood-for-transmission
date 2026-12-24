<script lang="ts">
  import { sessionStats, session } from '~helpers/stores';
  import { getSize } from '~helpers/sizeHelper';
  import {
    SESSION_COLUMN_UNITS,
    SESSION_STATS_CUMULATIVE_STATS,
    SESSION_STATS_TOTAL_UPLOAD,
    SESSION_STATS_TOTAL_DOWNLOAD,
  } from '~helpers/constants/columns';
  import type { SpeedDirection } from '~types/speed';

  type Props = {
    direction: SpeedDirection;
    hidden: boolean;
  };

  let { direction, hidden }: Props = $props();

  const valueColumn = $derived(
    direction === 'upload'
      ? SESSION_STATS_TOTAL_UPLOAD
      : SESSION_STATS_TOTAL_DOWNLOAD
  );
  const { value, size } = $derived(
    getSize(
      sessionStats.value[SESSION_STATS_CUMULATIVE_STATS]?.[valueColumn] ?? 0,
      session.value?.[SESSION_COLUMN_UNITS]
    )
  );
</script>

<div class={['bytes', direction, { hidden }]}>
  {value}
  <span class="bytes__size">{size}</span>
</div>

<style>
  .bytes {
    grid-area: bytes;
    font-size: 12px;
    transition: opacity 0.25s;
    white-space: nowrap;
  }

  .bytes.upload {
    color: var(--color-upload);
  }

  .bytes.download {
    color: var(--color-download);
  }

  .bytes__size {
    font-size: 10px;
  }

  .hidden {
    opacity: 0;
  }
</style>
