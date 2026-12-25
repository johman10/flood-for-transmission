import { userEvent } from '@testing-library/user-event';
import type { Component, ComponentProps, Snippet } from 'svelte';
import { vi } from 'vitest';
import type EffectComponent from '~test/Component.svelte';

// Like `() => import('~components/Input')`. Imported again for every test,
// because the stores of every test have their own copy of Svelte.
type LoadComponent<Props extends object> = () => Promise<{
  default: Component<Props, any, any>;
}>;

// Returns the functions of Testing Library to find elements on the page, a user
// to click and type with, and the props as the parent of the component has them
export async function renderComponent<Props extends object>(
  loadComponent: LoadComponent<Props>,
  props: Props
) {
  const { renderWithProps } = await import('~test/render.svelte');
  const { default: component } = await loadComponent();
  const user = userEvent.setup({
    advanceTimers: (delay) => vi.advanceTimersByTimeAsync(delay),
    // A browser also lets people pick files of another type
    applyAccept: false,
  });
  return { ...(await renderWithProps(component, props)), user };
}

export async function createSnippet(html: string): Promise<Snippet> {
  const { createRawSnippet } = await import('svelte');
  return createRawSnippet(() => ({ render: () => html }));
}

// For code that only works in a component, such as effects and contexts
export async function runInComponent(
  props: ComponentProps<typeof EffectComponent>
): Promise<void> {
  await renderComponent(() => import('~test/Component.svelte'), props);
}
