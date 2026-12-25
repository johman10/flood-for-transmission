<script lang="ts">
  import type { IconProps } from '~types/icons';
  let { viewBox, onclick }: IconProps = $props();
</script>

<svg class="icon" viewBox={viewBox} onclick={onclick}>
  <rect x="28.2" width="3.7" height="55.5"></rect>
  <polygon points="30,60 11.8,32.7 14.9,30.7 30,53.3 45.1,30.7 48.2,32.7 "
  ></polygon>
</svg>
