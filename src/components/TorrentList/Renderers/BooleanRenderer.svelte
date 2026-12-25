<script lang="ts">
  import Icon from '~components/Icon';

  type Props = {
    // Undefined for a moment after its column is enabled
    value: boolean | undefined;
  };

  let { value }: Props = $props();
</script>

<div>
  {#if value}
    <Icon name="Checkmark" />
  {/if}
</div>

<style>
  div > :global(.icon) {
    fill: currentColor;
    height: 12px;
    margin-right: 5px;
    width: 12px;
  }
</style>
