import { expect, test, vi } from 'vitest';
import { createSnippet, renderComponent } from '~test/component';

test.each([
  ['a normal button', {}, 1],
  ['a disabled button', { disabled: true }, 0],
  ['a loading button', { loading: true }, 0],
])('%s: %j can be clicked %i times', async (_, props, clicks) => {
  const onclick = vi.fn();
  const { getByRole, user } = await renderComponent(
    () => import('~components/Button'),
    { ...props, onclick, children: await createSnippet('<b>Save</b>') }
  );

  await user.click(getByRole('button', { name: 'Save' }));

  expect(onclick).toHaveBeenCalledTimes(clicks);
});
