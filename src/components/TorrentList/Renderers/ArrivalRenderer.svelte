<script lang="ts">
  import Icon from '~components/Icon';

  type Props = {
    // In seconds, negative when it's unknown. Undefined for a moment after its
    // column is enabled.
    value: number | undefined;
  };

  let { value }: Props = $props();

  const pad = (part: number) => part.toString().padStart(2, '0');

  const seconds = $derived(Math.floor((value ?? 0) % 60));
  const minutes = $derived(Math.floor(((value ?? 0) / 60) % 60));
  const hours = $derived(Math.floor(((value ?? 0) / 60 / 60) % 24));
  const days = $derived(Math.floor((value ?? 0) / 60 / 60 / 24));
</script>

<span>
  {#if value === undefined}
    <!-- Nothing to show yet -->
  {:else if value <= 0}
    <Icon name="InfinityIcon" />
  {:else if days}
    {days}
    <em>d</em>
    {hours}
    <em>hr</em>
  {:else if hours}
    {hours}
    <em>hr</em>
    {pad(minutes)}
    <em>m</em>
  {:else}
    {pad(minutes)}
    <em>m</em>
    {pad(seconds)}
    <em>s</em>
  {/if}
</span>

<style>
  em {
    font-style: normal;
    font-size: 10px;
  }

  span > :global(.icon) {
    fill: currentColor;
    height: 13px;
    vertical-align: middle;
  }
</style>
