<script lang="ts">
  import { paths, diskUsage } from '~helpers/stores';
  import Transmission from '~helpers/Transmission';
  import { formatPercentage } from '~helpers/numberHelper.svelte';
  import { t } from '~helpers/translationHelper';
  import ProgressBar from '~components/ProgressBar';

  type PathUsage = {
    path: string;
    // Null when the usage couldn't be determined
    percentage: number | null;
  };

  const UPDATE_INTERVAL = 5 * 60 * 1000;
  const transmission = new Transmission();

  let usages = $state.raw<PathUsage[]>([]);

  const getUsage = async (path: string): Promise<PathUsage> => {
    try {
      const space = await transmission.getFreeSpace(path);
      if (!(space.total_size > 0)) {
        throw new Error(`Transmission returned no total size for ${path}`);
      }

      const usedSpace = space.total_size - space.size_bytes;
      return {
        path,
        percentage: Math.round((usedSpace / space.total_size) * 100),
      };
    } catch (error) {
      console.error(error);
      return { path, percentage: null };
    }
  };

  $effect(() => {
    if (!diskUsage.value) return;

    const uniquePaths = [...new Set(paths.value)];
    let active = true;

    const update = async () => {
      const newUsages = await Promise.all(uniquePaths.map(getUsage));
      // The paths can be changed in the meantime
      if (active) usages = newUsages;
    };

    void update();
    const interval = setInterval(update, UPDATE_INTERVAL);

    return () => {
      active = false;
      clearInterval(interval);
    };
  });
</script>

{#if diskUsage.value && usages.length}
  <div class="wrapper">
    <h2>{t('panel.diskUsage')}</h2>
    <ul>
      {#each usages as { path, percentage } (path)}
        <li class={['path-item', { error: percentage === null }]}>
          <div class="path-details">
            <span>
              {path}
            </span>
            <span>
              {percentage === null
                ? t('panel.diskUsageError')
                : formatPercentage(percentage)}
            </span>
          </div>
          <ProgressBar progress={percentage ?? 100} />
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
