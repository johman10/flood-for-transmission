<script lang="ts">
  import type { IconProps } from '~types/icons';
  let { viewBox, onclick }: IconProps = $props();
</script>

<svg class="icon" viewBox={viewBox} onclick={onclick}>
  <path d="M11.9 11.9H48v36.2H11.9V11.9z"></path>
</svg>
