<script lang="ts">
  import Translation from '~components/Translation';

  type Props = {
    // Undefined for a moment after its column is enabled
    value: number | undefined;
    connected: number | undefined;
  };

  let { value = 0, connected = 0 }: Props = $props();
</script>

{#snippet small(text: string)}<em>{text}</em>{/snippet}
<Translation
  key="torrentList.connections"
  values={{ active: value, connected }}
  tags={{ small }}
/>

<style>
  em {
    font-size: 10px;
    font-style: normal;
  }
</style>
