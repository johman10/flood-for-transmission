import { cleanup, render, screen, setup } from '@testing-library/svelte';
import { flushSync, type Component } from 'svelte';
import { onTestFinished } from 'vitest';

// Import this inside a test, so that it has the same copy of Svelte as the
// component
export async function renderWithProps<Props extends object>(
  component: Component<Props, any, any>,
  initialProps: Props
) {
  await setup();
  onTestFinished(cleanup);

  // Reactive, so that they work like a parent that uses `bind:`
  const props = $state(initialProps);
  const { container } = render(component, props);
  const setProps = (changes: Partial<Props>) => {
    flushSync(() => Object.assign(props, changes));
  };
  return { ...screen, container, props, setProps };
}
