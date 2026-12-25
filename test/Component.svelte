<script lang="ts">
  type Props = { setup?: () => void; onchange?: () => void };

  let { setup, onchange }: Props = $props();

  // svelte-ignore state_referenced_locally
  setup?.();
  // Runs again when a store that it reads changes
  $effect(() => onchange?.());
</script>
