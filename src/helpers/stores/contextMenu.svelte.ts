import type { Component } from 'svelte';
import type { Updater } from 'svelte/store';

type ContextMenuState = {
  component: Component;
  props: Record<string, unknown>;
  coordinates?: { x: number; y: number };
  matchElementWidth?: boolean;
  element?: HTMLElement;
  align?: 'left' | 'right';
};

class ContextMenuStore {
  value = $state<ContextMenuState | undefined>();

  set(value?: ContextMenuState): void {
    this.value = value;
  }

  update(updater: Updater<ContextMenuState | undefined>): void {
    this.value = updater(this.value);
  }

  updateProps(partialProps: Record<string, unknown>): void {
    this.update((contextMenu) => {
      if (!contextMenu) return contextMenu;
      return {
        ...contextMenu,
        props: {
          ...contextMenu.props,
          ...partialProps,
        },
      };
    });
  }

  open({
    component,
    props = {},
    coordinates,
    matchElementWidth,
    element,
    ...rest
  }: ContextMenuState): void {
    const restKeys = Object.keys(rest);
    if (restKeys.length) {
      throw new Error(
        `[ContextMenu] received unrecognized parameters ${restKeys.join(',')}`
      );
    }
    this.set({ component, props, coordinates, matchElementWidth, element });
  }

  // An arrow function, because it's passed around as a callback
  close = (): void => {
    this.set();
  };
}

export const contextMenu = new ContextMenuStore();
