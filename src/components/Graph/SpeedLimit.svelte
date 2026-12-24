<script lang="ts">
  import { session } from '~helpers/stores';
  import { getSpeed } from '~helpers/sizeHelper';
  import Icon from '~components/Icon';
  import { SESSION_COLUMN_UNITS } from '~helpers/constants/columns';
  import type { SpeedDirection } from '~types/speed';

  type Props = {
    direction: SpeedDirection;
    hidden: boolean;
  };

  let { direction, hidden }: Props = $props();

  // A limit of 0 is an actual limit, only without a limit it's unlimited
  const speedLimit = $derived(session.speedLimit(direction) ?? null);
  const limit = $derived(
    speedLimit === null
      ? null
      : getSpeed(speedLimit, session.value?.[SESSION_COLUMN_UNITS], 'kB')
  );
</script>

<div class={['limit', direction, { hidden }]}>
  {#if limit}
    {limit.value}
    <span class="speed__size">{limit.size}</span>
  {:else}
    <Icon name="InfinityIcon" />
  {/if}
</div>

<style>
  .limit {
    grid-area: limit;
    color: var(--color-background);
    border-radius: 2px;
    font-size: 10px;
    font-style: normal;
    font-weight: 600;
    padding: 0 4px;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    transition: opacity 0.25s;
  }

  .limit.upload {
    background-color: var(--color-upload);
  }

  .limit.download {
    background-color: var(--color-download);
  }

  .limit > :global(.icon) {
    flex-grow: 1;
    fill: currentColor;
    height: 12px;
  }

  .speed__size {
    white-space: nowrap;
  }

  .hidden {
    opacity: 0;
  }
</style>
