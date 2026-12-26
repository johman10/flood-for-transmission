<script lang="ts">
  import About from './pages/About.svelte';
  import Menu from './Menu.svelte';
  import Network from './pages/Network.svelte';
  import Peers from './pages/Peers.svelte';
  import Speed from './pages/Speed.svelte';
  import Torrents from './pages/Torrents.svelte';
  import UserInterface from './pages/UserInterface.svelte';
  import { t } from '~helpers/translationHelper';

  // The disk cache size and the units can't be changed here
  const PAGES = {
    'torrents': { name: 'settings.torrents.name', component: Torrents },
    'speed': { name: 'settings.speed.name', component: Speed },
    'peers': { name: 'settings.peers.name', component: Peers },
    'network': { name: 'settings.network.name', component: Network },
    'user-interface': {
      name: 'settings.userInterface.name',
      component: UserInterface,
    },
    'about': { name: 'settings.about.name', component: About },
  } as const;

  type PageId = keyof typeof PAGES;

  type Props = {
    // The page to start with
    activePageId?: PageId;
  };

  let { activePageId = 'torrents' }: Props = $props();

  const menuItems = $derived(
    (Object.keys(PAGES) as PageId[]).map((id) => ({
      id,
      name: t(PAGES[id].name),
    }))
  );
  const Page = $derived(PAGES[activePageId].component);
</script>

<div class="wrapper">
  <Menu
    items={menuItems}
    activeId={activePageId}
    onselect={(id: PageId) => (activePageId = id)}
  />
  <div class="content">
    <Page />
  </div>
</div>

<style>
  .wrapper {
    display: grid;
    grid-template: 'menu content' 100% / 175px 1fr;
    overflow: hidden;
    height: 100%;
  }

  .content {
    padding: 20px 25px;
    overflow-y: auto;
    flex-grow: 1;
    position: relative;
    grid-area: 'content';
  }

  @media (max-width: 700px) {
    .wrapper {
      grid-template: 'menu' auto 'content' 1fr / 1fr;
    }

    .content {
      padding: 10px 25px;
    }
  }
</style>
