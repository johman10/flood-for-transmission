import { expect, test } from 'vitest';
import { createSnippet, renderComponent } from '~test/component';
import { loadStores, passTime } from '~test/stores';

test('closes after a click outside, but not after one inside', async () => {
  const { contextMenu } = await loadStores();
  const { getByText, queryByText, user } = await renderComponent(
    () => import('~components/ContextMenu'),
    {}
  );
  const { default: Button } = await import('~components/Button');
  contextMenu.open({
    component: Button,
    props: { children: await createSnippet('<b>Menu</b>') },
    coordinates: { x: 0, y: 0 },
  });
  await passTime();

  await user.click(getByText('Menu'));
  expect(queryByText('Menu')).not.toBe(null);

  await user.click(document.body);
  expect(queryByText('Menu')).toBe(null);
});
