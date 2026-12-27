<script lang="ts">
  import { paths, diskUsage, freeSpaces, session } from '~helpers/stores';
  import { FREE_SPACE_MAX_AGE } from '~helpers/constants/freeSpace';
  import { formatFreeSpace } from '~helpers/freeSpaceHelper';
  import { formatPercentage } from '~helpers/numberHelper.svelte';
  import { t } from '~helpers/translationHelper';
  import ProgressBar from '~components/ProgressBar';

  type Usage = {
    path: string;
    progress: number;
    failed?: boolean;
    label?: string;
    title?: string;
  };

  const getUsage = (path: string): Usage => {
    const space = freeSpaces.get(path);

    // Not loaded yet
    if (space === undefined) return { path, progress: 0 };

    if (space === null) {
      return {
        path,
        progress: 100,
        failed: true,
        label: t('panel.diskUsageError'),
      };
    }

    const usedSpace = space.total_size - space.size_bytes;
    const percentage = Math.round((usedSpace / space.total_size) * 100);
    return {
      path,
      progress: percentage,
      label: formatPercentage(percentage),
      title: formatFreeSpace(space, session.value?.units),
    };
  };

  const usages = $derived(paths.value.map(getUsage));

  $effect(() => {
    if (!diskUsage.value) return;

    const commonPaths = paths.value;
    const update = () => {
      for (const path of commonPaths) void freeSpaces.load(path);
    };

    update();
    const interval = setInterval(update, FREE_SPACE_MAX_AGE);
    return () => clearInterval(interval);
  });
</script>

{#if diskUsage.value && usages.length}
  <div class="wrapper">
    <h2>{t('panel.diskUsage')}</h2>
    <ul>
      {#each usages as { path, progress, failed, label, title } (path)}
        <li class={['path-item', { error: failed }]} title={title}>
          <div class="path-details">
            <span>
              {path}
            </span>
            <span>
              {label}
            </span>
          </div>
          <ProgressBar progress={progress} />
        </li>
      {/each}
    </ul>
  </div>
{/if}

<style>
  .wrapper {
    margin: 30px 20px 0;
    color: var(--color-panel-text);
    fill: currentColor;
  }

  h2 {
    font-size: 11px;
    font-weight: 500;
    text-transform: uppercase;
    color: var(--color-panel-header);
  }

  ul {
    list-style: none;
    margin-bottom: 30px;
  }

  .path-item {
    --progress-color: var(--color-progress-bar-stopped);
    --background-color: var(--color-progress-bar-stopped-background);

    font-weight: 400;
    padding: 3px 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
    transition:
      fill 0.25s,
      color 0.25s;
    font-size: 13px;
  }

  .path-item.error {
    --progress-color: var(--color-progress-bar-error);
    --background-color: var(--color-progress-bar-error-background);
  }

  .path-details {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
  }
</style>
