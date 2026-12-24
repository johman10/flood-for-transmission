<script lang="ts">
  import About from './About.svelte';
  import Menu from './Menu.svelte';
  import Network from './Network.svelte';
  import Peers from './Peers.svelte';
  import Speed from './Speed.svelte';
  import Torrents from './Torrents.svelte';
  // @ts-expect-error UserInterface isn't migrated to TypeScript yet
  import UserInterface from './UserInterface.svelte';

  // The disk cache size and the units can't be changed here
  const PAGES = {
    'torrents': { name: 'Torrents', component: Torrents },
    'speed': { name: 'Speed', component: Speed },
    'peers': { name: 'Peers', component: Peers },
    'network': { name: 'Network', component: Network },
    'user-interface': { name: 'User Interface', component: UserInterface },
    'about': { name: 'About', component: About },
  } as const;

  type PageId = keyof typeof PAGES;

  type Props = {
    // The page to start with
    activePageId?: PageId;
  };

  let { activePageId = 'torrents' }: Props = $props();

  const menuItems = (Object.keys(PAGES) as PageId[]).map((id) => ({
    id,
    name: PAGES[id].name,
  }));
  const Page = $derived(PAGES[activePageId].component);
</script>

<div class="wrapper">
  <Menu
    items={menuItems}
    activeId={activePageId}
    onselect={(id) => (activePageId = id)}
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
