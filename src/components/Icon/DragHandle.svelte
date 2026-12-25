<script lang="ts">
  import type { IconProps } from '~types/icons';
  let { viewBox, onclick }: IconProps = $props();
</script>

<svg class="icon" viewBox={viewBox} onclick={onclick}>
  <circle cx="20" cy="12" r="5"></circle>
  <circle cx="40" cy="12" r="5"></circle>
  <circle cx="20" cy="30" r="5"></circle>
  <circle cx="40" cy="30" r="5"></circle>
  <circle cx="20" cy="48" r="5"></circle>
  <circle cx="40" cy="48" r="5"></circle>
</svg>
