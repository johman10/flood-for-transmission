<script lang="ts">
  type Props = {
    // Undefined for a moment after its column is enabled
    value: string | number | undefined;
    size?: 'normal' | 'big';
  };

  let { value, size = 'normal' }: Props = $props();
</script>

<span class={{ big: size === 'big' }}>{value}</span>

<style>
  .big {
    font-size: 14px;
  }

  :global(tr.active) .big {
    font-weight: 500;
  }
</style>
