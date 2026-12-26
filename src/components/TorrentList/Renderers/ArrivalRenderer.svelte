<script lang="ts">
  import Icon from '~components/Icon';
  import { t } from '~helpers/translationHelper';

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
    <em>{t('torrentList.days')}</em>
    {hours}
    <em>{t('torrentList.hours')}</em>
  {:else if hours}
    {hours}
    <em>{t('torrentList.hours')}</em>
    {pad(minutes)}
    <em>{t('torrentList.minutes')}</em>
  {:else}
    {pad(minutes)}
    <em>{t('torrentList.minutes')}</em>
    {pad(seconds)}
    <em>{t('torrentList.seconds')}</em>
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
