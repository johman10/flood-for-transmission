import { cleanup, render, screen, setup } from '@testing-library/svelte';
import { flushSync, type Component } from 'svelte';
import { onTestFinished } from 'vitest';

// They work without `screen`, but their types are those of methods. This makes
// them functions, so that a test can take the ones it needs.
type Queries = {
  [Name in Extract<keyof typeof screen, string>]: (typeof screen)[Name];
};
const queries: Queries = screen;

// Import this inside a test, so that it has the same copy of Svelte as the
// component
export async function renderWithProps<Props extends object>(
  component: Component<Props>,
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
  return { ...queries, container, props, setProps };
}
