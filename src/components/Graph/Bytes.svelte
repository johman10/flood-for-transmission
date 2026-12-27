<script lang="ts">
  import { tick } from 'svelte';
  import { scale } from 'svelte/transition';
  import { sessionStats, session, transferTotals } from '~helpers/stores';
  import { getSize } from '~helpers/sizeHelper';
  import { t } from '~helpers/translationHelper';
  import {
    SESSION_COLUMN,
    SESSION_STATS_CUMULATIVE_STATS,
    SESSION_STATS_CURRENT_STATS,
    SESSION_STATS_TOTAL_DOWNLOAD,
    SESSION_STATS_TOTAL_UPLOAD,
  } from '~helpers/constants/columns';
  import {
    TRANSFER_TOTALS_DURATION,
    type TransferTotals,
  } from '~helpers/constants/transferTotals';
  import type { SpeedDirection } from '~types/speed';

  type Props = {
    direction: SpeedDirection;
  };

  let { direction }: Props = $props();

  const STATS = {
    'all-time': SESSION_STATS_CUMULATIVE_STATS,
    'current-session': SESSION_STATS_CURRENT_STATS,
  } as const;

  const LABELS = {
    download: {
      'all-time': 'panel.downloadedAllTime',
      'current-session': 'panel.downloadedCurrentSession',
    },
    upload: {
      'all-time': 'panel.uploadedAllTime',
      'current-session': 'panel.uploadedCurrentSession',
    },
  } as const;

  const valueColumn = $derived(
    direction === 'upload'
      ? SESSION_STATS_TOTAL_UPLOAD
      : SESSION_STATS_TOTAL_DOWNLOAD
  );

  const getTotal = (totals: TransferTotals) =>
    getSize(
      sessionStats.value[STATS[totals]]?.[valueColumn] ?? 0,
      session.value?.[SESSION_COLUMN.UNITS]
    );

  const label = $derived.by(() => {
    const { value, size } = getTotal(transferTotals.value);
    return t(LABELS[direction][transferTotals.value], {
      total: `${value} ${size}`,
    });
  });

  const switchTotals = () => {
    transferTotals.update((totals) =>
      totals === 'all-time' ? 'current-session' : 'all-time'
    );
  };

  let button: HTMLElement | undefined;
  const contents: Partial<Record<TransferTotals, HTMLElement>> = {};

  // Moves the speed limit along with the new width
  const animateWidth = async (totals: TransferTotals) => {
    const oldWidth = button?.offsetWidth;
    await tick();
    const newWidth = contents[totals]?.offsetWidth;
    if (oldWidth === undefined || newWidth === undefined) return;

    button?.animate([{ width: `${oldWidth}px` }, { width: `${newWidth}px` }], {
      duration: TRANSFER_TOTALS_DURATION * 2,
      easing: 'ease-in-out',
    });
  };

  // Before the page changes, to know the old width
  $effect.pre(() => {
    void animateWidth(transferTotals.value);
  });
</script>

<button
  bind:this={button}
  type="button"
  class={['bytes', direction]}
  aria-label={label}
  onclick={switchTotals}
>
  <!-- A list of one, so that the old total stays the same while it shrinks -->
  {#each [transferTotals.value] as totals (totals)}
    {const { value, size } = $derived(getTotal(totals))}
    <span
      class="total"
      bind:this={contents[totals]}
      in:scale={{
        duration: TRANSFER_TOTALS_DURATION,
        delay: TRANSFER_TOTALS_DURATION,
      }}
      out:scale={{ duration: TRANSFER_TOTALS_DURATION }}
    >
      {value}
      <span class="bytes__size">{size}</span>
    </span>
  {/each}
</button>

<style>
  .bytes {
    grid-area: bytes;
    font-size: 12px;
    white-space: nowrap;
    display: grid;
    justify-content: center;
    justify-self: start;
  }

  /* The old and new total are in the same place */
  .total {
    grid-area: 1 / 1;
    justify-self: center;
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
</style>
