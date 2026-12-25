import { expect, test, vi } from 'vitest';
import { createSnippet, renderComponent } from '~test/component';

const SLOW = { name: '1kB/s', selected: false };
const FAST = { name: '1MB/s', selected: true };

const renderDropdown = async () => {
  const onselect = vi.fn();
  const result = await renderComponent(() => import('~components/Dropdown'), {
    header: 'Speed Limits',
    lists: { download: [SLOW, FAST] },
    onselect,
    trigger: await createSnippet('<i></i>'),
    bottom: await createSnippet('<p>Bottom</p>'),
  });
  const open = () =>
    result.user.click(result.getByRole('button', { name: 'Speed Limits' }));
  const isOpen = () => result.queryByText('Bottom') !== null;
  return { ...result, isOpen, onselect, open };
};

test('passes on the chosen option and closes', async () => {
  const { getByText, isOpen, onselect, open, user } = await renderDropdown();
  expect(isOpen()).toBe(false);

  await open();
  await user.click(getByText('1kB/s'));

  expect(onselect.mock.calls).toEqual([[SLOW]]);
  expect(isOpen()).toBe(false);
});

test('choosing the current option only closes it', async () => {
  const { getByText, isOpen, onselect, open, user } = await renderDropdown();

  await open();
  await user.click(getByText('1MB/s'));

  expect(onselect).not.toHaveBeenCalled();
  expect(isOpen()).toBe(false);
});

test('closes after Escape, a click outside or a click on the header', async () => {
  const { getByText, isOpen, onselect, open, user } = await renderDropdown();

  await open();
  await user.keyboard('{Escape}');
  expect(isOpen()).toBe(false);

  await open();
  await user.click(document.body);
  expect(isOpen()).toBe(false);

  await open();
  await user.click(getByText('Speed Limits'));
  expect(isOpen()).toBe(false);
  expect(onselect).not.toHaveBeenCalled();
});

test('stays open after a click on something that is not an option', async () => {
  const { getByText, isOpen, open, user } = await renderDropdown();

  await open();
  await user.click(getByText('Bottom'));

  expect(isOpen()).toBe(true);
});
