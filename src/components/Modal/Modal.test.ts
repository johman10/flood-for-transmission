import { expect, test } from 'vitest';
import { createSnippet, renderComponent } from '~test/component';
import { loadStores, passTime } from '~test/stores';

const renderModal = async () => {
  const stores = await loadStores();
  await renderComponent(() => import('~components/ContextMenu'), {});
  const result = await renderComponent(
    () => import('~components/Modal/Modal.svelte'),
    {}
  );
  const { default: Button } = await import('~components/Button');
  const open = async (text: string) => {
    const children = await createSnippet(`<b>${text}</b>`);
    stores.modals.open({ component: Button, props: { children } });
    await passTime();
  };
  return { ...result, ...stores, Button, open };
};

test('closes after Escape and after a click next to it', async () => {
  const { container, getByText, open, queryByText, user } = await renderModal();

  await open('Content');
  await user.click(getByText('Content'));
  expect(queryByText('Content')).not.toBe(null);
  await user.keyboard('{Escape}');
  expect(queryByText('Content')).toBe(null);

  await open('Content');
  // The backdrop has nothing else to find it by
  await user.click(container.querySelector('.backdrop')!);
  expect(queryByText('Content')).toBe(null);
});

test('a modal that replaces another one starts fresh', async () => {
  const { getByRole, open } = await renderModal();
  await open('First');
  const first = getByRole('button', { name: 'First' });

  await open('Second');

  expect(getByRole('button', { name: 'Second' })).not.toBe(first);
});

test('Escape closes a menu before the modal behind it', async () => {
  const { Button, contextMenu, open, queryByText, user } = await renderModal();
  await open('Modal');
  contextMenu.open({
    component: Button,
    props: { children: await createSnippet('<b>Menu</b>') },
    coordinates: { x: 0, y: 0 },
  });
  await passTime();
  expect(queryByText('Menu')).not.toBe(null);

  await user.keyboard('{Escape}');
  expect(queryByText('Menu')).toBe(null);
  expect(queryByText('Modal')).not.toBe(null);

  await user.keyboard('{Escape}');
  expect(queryByText('Modal')).toBe(null);
});
