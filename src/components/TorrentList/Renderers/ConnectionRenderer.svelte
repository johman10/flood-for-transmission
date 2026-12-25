<script lang="ts">
  type Props = {
    // Undefined for a moment after its column is enabled
    value: number | undefined;
    connected: number | undefined;
  };

  let { value = 0, connected = 0 }: Props = $props();
</script>

{value}
<em>of</em>
{connected}

<style>
  em {
    font-size: 10px;
    font-style: normal;
  }
</style>
