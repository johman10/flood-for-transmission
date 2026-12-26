<script lang="ts">
  import TopBar from '~components/TopBar';
  import Panel from '~components/Panel';
  import TorrentList from '~components/TorrentList';
  import Modal from '~components/Modal';
  import ContextMenu from '~components/ContextMenu';
  import Alerts from '~components/Alerts';
  import UnsupportedVersion from '~components/UnsupportedVersion';
  import {
    darkMode,
    language,
    panel,
    switchSpeedColors,
    torrents,
  } from '~helpers/stores';

  $effect(() => {
    document.documentElement.lang = language.current.code;
  });
</script>

<main
  class={{
    'panel': panel.value,
    'dark-mode': darkMode.isEnabled,
    'switch-speed-colors': switchSpeedColors.value,
  }}
>
  <Panel />
  <div class="content">
    <TopBar />
    {#if torrents.isVersionSupported}
      <TorrentList />
    {:else}
      <UnsupportedVersion />
    {/if}
    <Modal />
    <ContextMenu />
    <Alerts />
  </div>
</main>

<style>
  main {
    display: grid;
    grid-template: 'panel content' 1fr / 0 1fr;
  }

  main.panel {
    grid-template: 'panel content' 1fr / 240px 1fr;
  }

  .content {
    grid-area: content;
    display: grid;
    height: 100dvh;
    grid-template:
      'header' auto
      'torrentlist' 1fr / 1fr;
  }

  @media (max-width: 550px) {
    main,
    main.panel {
      grid-template: 'content' 1fr / 100vw;
    }

    main.panel > :global(.panel) {
      position: absolute;
      left: 0;
      top: 0;
      width: 240px;
      z-index: 2;
    }
  }
</style>
