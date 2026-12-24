<script lang="ts">
  import Icon from '~components/Icon';
  import ProgressBar from '~components/ProgressBar';
  import type { TorrentStatusClass } from '~helpers/classHelper';
  import {
    STATUSES,
    STATUS_STOPPED,
    STATUS_DOWNLOADING,
    STATUS_SEEDING,
  } from '~helpers/constants/statuses';
  import { TRANSMISSION_COLUMN_STATUS } from '~helpers/constants/columns';
  import { getProgress, type TorrentProgress } from '~helpers/progressHelper';
  import type { IconName } from '~types/icons';

  type Props = {
    torrent: TorrentProgress;
    torrentStatusClass: TorrentStatusClass;
  };

  let { torrent, torrentStatusClass }: Props = $props();

  const iconName: IconName = $derived.by(() => {
    switch (STATUSES[torrent[TRANSMISSION_COLUMN_STATUS]]) {
      case STATUS_STOPPED:
        return 'StopIcon';
      case STATUS_DOWNLOADING:
      case STATUS_SEEDING:
        return 'StartIcon';
      default:
        return 'SpinnerIcon';
    }
  });
</script>

<div class={['progress-renderer', torrentStatusClass]}>
  <Icon name={iconName} />
  <ProgressBar progress={getProgress(torrent) * 100} />
</div>

<style>
  .progress-renderer {
    --progress-color: var(--color-progress-bar-download);
    --background-color: var(--color-progress-bar-download-background);

    align-items: center;
    display: flex;
    width: 100%;
    z-index: 1;
    fill: var(--progress-color);
  }

  .progress-renderer :global(.icon) {
    flex: 0 0 auto;
    box-sizing: initial;
    margin-right: 5px;
    display: block;
    height: 12px;
    width: 12px;
  }

  /*
  1: unselected downloading - green - default
  2: unselected uploading - blue
  3: unselected stopped - grey
  4: unselected error - red
  5: unselected checking/metadata - dark grey
  6: selected active - white
  7: selected inactive - opacite white
  */

  .completed {
    --progress-color: var(--color-progress-bar-upload);
    --background-color: var(--color-progress-bar-upload-background);
  }

  .stopped {
    --progress-color: var(--color-progress-bar-stopped);
    --background-color: var(--color-progress-bar-stopped-background);
  }

  .error {
    --progress-color: var(--color-progress-bar-error);
    --background-color: var(--color-progress-bar-error-background);
  }

  .checking,
  .metadata {
    --progress-color: var(--color-progress-bar-metadata);
    --background-color: var(--color-progress-bar-metadata-background);
  }

  .selected.active,
  .selected.metadata,
  .selected.checking {
    --progress-color: var(--color-progress-bar-selected-active);
    --background-color: var(--color-progress-bar-selected-active-background);
  }

  .selected.error,
  .selected.stopped {
    --progress-color: var(--color-progress-bar-selected-inactive);
    --background-color: var(--color-progress-bar-selected-inactive-background);
  }
</style>
