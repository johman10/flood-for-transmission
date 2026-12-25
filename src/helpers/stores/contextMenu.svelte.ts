import type { Component } from 'svelte';

type Coordinates = { x: number; y: number };

// The menu is placed at the coordinates, or next to the element with its width
type Anchor =
  | { coordinates: Coordinates; element?: never }
  | { coordinates?: never; element: HTMLElement };

type ContextMenuState = Anchor & {
  component: Component<Record<string, unknown>>;
  props: Record<string, unknown>;
};

// Props can only be left out when the component doesn't require any
type ContextMenuOptions<Props extends object> = Anchor & {
  component: Component<Props>;
} & (Record<string, never> extends Props
    ? { props?: Props }
    : { props: Props });

class ContextMenuStore {
  // Always replaced as a whole and never mutated, so deep reactivity is not needed.
  #state = $state.raw<ContextMenuState | undefined>();

  get value(): ContextMenuState | undefined {
    return this.#state;
  }

  open<Props extends object>(options: ContextMenuOptions<Props>): void {
    // The options make sure that the props belong to the component
    this.#state = { props: {}, ...options } as unknown as ContextMenuState;
  }

  // An arrow function, because it's passed around as a callback
  close = (): void => {
    this.#state = undefined;
  };
}

export const contextMenu = new ContextMenuStore();
