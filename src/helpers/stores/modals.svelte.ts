import type { Component } from 'svelte';

type ModalState = {
  component: Component<Record<string, unknown>>;
  props: Record<string, unknown>;
  large: boolean;
};

// Props can only be left out when the component doesn't require any
type ModalOptions<Props extends object> = {
  component: Component<Props>;
  large?: boolean;
} & (Record<string, never> extends Props
  ? { props?: Props }
  : { props: Props });

class ModalsStore {
  // Always replaced as a whole and never mutated, so deep reactivity is not needed.
  #state = $state.raw<ModalState | undefined>();

  get value(): ModalState | undefined {
    return this.#state;
  }

  open<Props extends object>(options: ModalOptions<Props>): void {
    // The options make sure that the props belong to the component
    this.#state = {
      props: {},
      large: false,
      ...options,
    } as unknown as ModalState;
  }

  // An arrow function, because it's passed around as a callback
  close = (): void => {
    this.#state = undefined;
  };
}

export const modals = new ModalsStore();
