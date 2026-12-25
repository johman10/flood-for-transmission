<script lang="ts">
  import { scale, fade } from 'svelte/transition';
  import { cubicInOut } from 'svelte/easing';
  import { modals } from '~helpers/stores';

  const handleKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') modals.close();
  };
</script>

<svelte:window onkeydown={handleKeydown} />

{#if modals.value}
  <div class="modal">
    <div
      class="backdrop"
      onclick={modals.close}
      transition:fade={{ duration: 250, easing: cubicInOut }}
    ></div>
    <div
      class={['content', { large: modals.value.large }]}
      transition:scale={{ duration: 250, easing: cubicInOut }}
    >
      <!-- Without the key, a modal gets the props of the modal that replaces it -->
      {#key modals.value}
        {@const { component: Content, props } = modals.value}
        <Content {...props} />
      {/key}
    </div>
  </div>
{/if}

<style>
  .modal {
    height: 100%;
    left: 0;
    position: fixed;
    top: 0;
    width: 100%;
    z-index: 10;
  }

  .backdrop {
    background: var(--color-modal-backdrop);
    height: 100%;
    width: 100%;
  }

  .content {
    background: var(--color-modal-background);
    border-radius: 3px;
    max-height: 80%;
    max-width: 80%;
    width: 500px;
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    flex-direction: column;
    display: flex;
    overflow: hidden;
  }

  .content.large {
    width: 700px;
    height: 80%;
  }

  @media (max-width: 700px) {
    .content,
    .content.large {
      width: 100vw;
      max-width: 100%;
      transform: translate(-50%, 0);
      bottom: 0;
      top: auto;
    }
  }
</style>
