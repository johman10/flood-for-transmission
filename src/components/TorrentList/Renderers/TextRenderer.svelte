<script lang="ts">
  import type { TorrentStatusClass } from '~helpers/classHelper';

  type Props = {
    // Undefined for a moment after its column is enabled
    value: string | number | undefined;
    torrentStatusClass: TorrentStatusClass;
    size?: 'normal' | 'big';
  };

  let { value, torrentStatusClass, size = 'normal' }: Props = $props();
</script>

<span class={[torrentStatusClass, { big: size === 'big' }]}>{value}</span>

<style>
  .big {
    font-size: 14px;
  }

  .active.big {
    font-weight: 500;
  }
</style>
