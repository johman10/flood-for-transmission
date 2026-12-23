<script>
  import { getSize, getSpeed } from '~helpers/sizeHelper';

  export let value;
  export let torrentStatusClass = null;
  export let isSpeed = false;
  export let isUpload = false;
  export let units;

  // The value is missing for a moment after its column is enabled
  $: converted = (isSpeed ? getSpeed : getSize)(value ?? 0, units);
</script>

<span
  class:speed={isSpeed}
  class:active={converted.value > 0}
  class:upload={isUpload}
  class={torrentStatusClass}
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

  .speed.active {
    font-weight: 500;
    color: var(--color-download);
  }

  .speed.active.upload {
    color: var(--color-upload);
  }

  .selected.speed.active {
    color: var(--color-size-text-selected);
  }
</style>
