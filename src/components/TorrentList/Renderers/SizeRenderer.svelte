<script lang="ts">
  import type { TorrentStatusClass } from '~helpers/classHelper';
  import { getSize, getSpeed } from '~helpers/sizeHelper';
  import type { SessionUnits } from '~types/transmission';

  type Props = {
    // Undefined for a moment after its column is enabled
    value: number | undefined;
    units: SessionUnits | undefined;
    torrentStatusClass: TorrentStatusClass;
    isSpeed?: boolean;
    isUpload?: boolean;
  };

  let {
    value = 0,
    units,
    torrentStatusClass,
    isSpeed = false,
    isUpload = false,
  }: Props = $props();

  const converted = $derived((isSpeed ? getSpeed : getSize)(value, units));
</script>

<span
  class={[
    torrentStatusClass,
    { speed: isSpeed, upload: isUpload, transferring: value > 0 },
  ]}
>
  {converted.value}
  <em>{converted.size}</em>
</span>

<style>
  em {
    font-size: 10px;
    font-style: normal;
    margin-bottom: 0.1em;
    opacity: 0.8;
  }

  .speed.transferring {
    font-weight: 500;
    color: var(--color-download);
  }

  .speed.transferring.upload {
    color: var(--color-upload);
  }

  .selected.speed.transferring {
    color: var(--color-size-text-selected);
  }
</style>
