import type { ComponentProps } from 'svelte';
import type Component from '~test/Component.svelte';

// For code that only works in a component, such as effects and contexts. Svelte
// is imported here because the stores of every test have their own copy.
export async function runInComponent(
  props: ComponentProps<typeof Component>
): Promise<void> {
  const { flushSync, mount } = await import('svelte');
  const { default: Component } = await import('~test/Component.svelte');
  mount(Component, { target: document.body, props });
  flushSync();
}
