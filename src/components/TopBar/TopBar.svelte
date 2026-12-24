<script lang="ts">
  import { onMount } from 'svelte';
  import Icon from '~components/Icon';
  import { Add, Remove } from '~components/Modal';
  import { withSelectedTorrents } from '~helpers/selectionHelper';
  import { modals, panel, selectedTorrents, torrents } from '~helpers/stores';

  onMount(() => {
    const url = new URL(window.location.href);
    const torrentUrl = url.searchParams.get('addtorrent');

    if (torrentUrl) {
      modals.open({ component: Add, props: { urls: [torrentUrl] } });

      url.searchParams.delete('addtorrent');
      history.replaceState(null, '', url.toString());
    }
  });

  const handleSelectAll = () => {
    selectedTorrents.set(torrents.sorted.map(({ id }) => id));
  };

  const handleStart = () => {
    withSelectedTorrents((ids) => torrents.start(ids));
  };

  const handleStop = () => {
    withSelectedTorrents((ids) => torrents.stop(ids));
  };

  const handleAdd = () => {
    modals.open({ component: Add });
  };

  const handleRemove = () => {
    withSelectedTorrents((ids) =>
      modals.open({ component: Remove, props: { ids } })
    );
  };
</script>

<nav class="header">
  <div class="left">
    <div class="group">
      <button class="button" onclick={() => panel.toggle()}>
        <Icon name="MenuIcon" viewBox="0 0 60 60" />
      </button>
      <button class="button" onclick={handleSelectAll}>
        <Icon name="CheckAllIcon" viewBox="0 0 16 16" />
      </button>
    </div>
  </div>
  <div class="right">
    <div class="group">
      <button class="button" onclick={handleStart}>
        <Icon name="StartIcon" />
      </button>
      <button class="button" onclick={handleStop}>
        <Icon name="StopIcon" />
      </button>
    </div>
    <div class="divider"></div>
    <div class="group">
      <button class="button" onclick={handleAdd}>
        <Icon name="Add" />
      </button>
      <button class="button" onclick={handleRemove}>
        <Icon name="Remove" />
      </button>
    </div>
  </div>
</nav>

<style>
  .header {
    background: var(--color-top-bar-background);
    border-bottom: 1px solid var(--color-top-bar-border);
    color: var(--color-top-bar-text);
    display: flex;
    flex: 0 0 30px;
    height: 30px;
    justify-content: space-between;
    fill: var(--color-top-bar-inactive);
    transition: fill 0.25s;
  }

  .right {
    display: flex;
  }

  .button > :global(.icon) {
    height: 16px;
    width: 16px;
  }

  .group {
    padding: 0 10px;
    display: flex;
    height: 100%;
  }

  .button {
    background-color: transparent;
    border: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    width: 46px;
  }

  .button:hover {
    background: rgba(51, 62, 74, 0.05);
    box-shadow:
      1px 0 rgba(51, 62, 74, 0.15),
      -1px 0 rgba(51, 62, 74, 0.15);
    fill: var(--color-top-bar-active);
  }

  .divider {
    background: rgba(122, 128, 128, 0.15);
    height: 100%;
    left: 0;
    width: 1px;
  }
</style>
