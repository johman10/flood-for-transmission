import type { Component } from 'svelte';
import type { Updater } from 'svelte/store';

type ModalState = {
  component: Component;
  props: Record<string, unknown>;
  large: boolean;
};

type ModalOptions = {
  component: Component;
  props?: Record<string, unknown>;
  large?: boolean;
  [key: string]: unknown;
};

class ModalsStore {
  #state = $state<ModalState | undefined>();

  get value(): ModalState | undefined {
    return this.#state;
  }

  set(value?: ModalState): void {
    this.#state = value;
  }

  update(updater: Updater<ModalState | undefined>): void {
    this.#state = updater(this.#state);
  }

  open({ component, props = {}, large = false, ...rest }: ModalOptions): void {
    const restKeys = Object.keys(rest);
    if (restKeys.length) {
      throw new Error(
        `[Modals] received unrecognized parameters ${restKeys.join(',')}`
      );
    }
    this.set({ component, props, large });
  }

  // An arrow function, because it's passed around as a callback
  close = (): void => {
    this.set();
  };
}

export const modals = new ModalsStore();
