<script lang="ts">
  import { fly } from 'svelte/transition';
  import { contextMenu } from '~helpers/stores';
  import { clickOutside, escapeKey } from '~helpers/attachments';

  const SPACE_AROUND = 10;
  const ELEMENT_OFFSET = 5;

  let windowHeight = $state(0);
  let windowWidth = $state(0);
  let menuElement = $state<HTMLElement>();
  let menuHeight = $state(0);
  let menuWidth = $state(0);

  const menu = $derived(contextMenu.value);

  // Not derived, because an element can move when the window is resized
  const getAnchor = () => {
    if (menu?.element) return menu.element.getBoundingClientRect();

    const { x, y } = menu?.coordinates ?? { x: 0, y: 0 };
    return { top: y, bottom: y, left: x, width: 0 };
  };

  const vertical = $derived.by(() => {
    const anchor = getAnchor();
    const offset = menu?.element ? ELEMENT_OFFSET : 0;
    const spaceAbove = anchor.top;
    const spaceBelow = windowHeight - anchor.bottom;

    return spaceBelow < menuHeight && spaceAbove > spaceBelow
      ? {
          bottom: windowHeight - anchor.top + offset,
          maxHeight: spaceAbove - SPACE_AROUND,
        }
      : {
          top: anchor.bottom + offset,
          maxHeight: spaceBelow - SPACE_AROUND,
        };
  });

  const horizontal = $derived.by(() => {
    const anchor = getAnchor();
    const spaceRight = windowWidth - anchor.left;

    if (menu?.element) return { left: anchor.left, width: anchor.width };
    return spaceRight < menuWidth
      ? { right: spaceRight }
      : { left: anchor.left };
  });

  // The full height, because the visible height depends on the position
  $effect(() => {
    if (!menu || !menuElement) return;

    menuHeight = menuElement.scrollHeight;
    menuWidth = menuElement.offsetWidth;
  });

  const toPixels = (value?: number) =>
    value === undefined ? undefined : `${value}px`;
</script>

<svelte:window bind:innerHeight={windowHeight} bind:innerWidth={windowWidth} />

{#if menu}
  <ul
    bind:this={menuElement}
    style:top={toPixels(vertical.top)}
    style:bottom={toPixels(vertical.bottom)}
    style:max-height={toPixels(vertical.maxHeight)}
    style:left={toPixels(horizontal.left)}
    style:right={toPixels(horizontal.right)}
    style:width={toPixels(horizontal.width)}
    {@attach clickOutside(contextMenu.close)}
    {@attach escapeKey(contextMenu.close)}
    transition:fly={{ duration: 125, y: -20 }}
  >
    <menu.component {...menu.props} />
  </ul>
{/if}

<style>
  ul {
    position: absolute;
    padding: 0;
    margin: 0;
    background-color: var(--color-context-menu-background);
    white-space: nowrap;
    padding: 9px 0;
    font-size: 12px;
    border-radius: 4px;
    box-shadow:
      0 1px 1px var(--color-context-menu-shadow-1),
      0 1px 3px 1px var(--color-context-menu-shadow-2),
      0 0 0 1px var(--color-context-menu-shadow-3);
    color: var(--color-context-menu-text);
    z-index: 15;
    overflow-y: auto;
  }

  ul > :global(li) {
    cursor: pointer;
    padding: 5px 15px;
    transition:
      background-color 250ms,
      color 250ms;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  ul > :global(li:hover) {
    background-color: var(--color-context-menu-background-hover);
    color: var(--color-context-menu-text-hover);
  }

  ul > :global(hr) {
    border: 0;
    border-top: solid 1px var(--color-context-menu-separator);
    margin: 5px 0;
  }
</style>
