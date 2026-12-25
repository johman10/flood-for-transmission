import { expect, test, vi } from 'vitest';
import { renderComponent } from '~test/component';

const OPTIONS = [
  { label: 'Off', value: 0 },
  { label: 'On', value: 1 },
];

const renderSelect = async (value?: number | null) => {
  const onchange = vi.fn();
  const result = await renderComponent(() => import('~components/Select'), {
    label: 'Mode',
    options: OPTIONS,
    placeholder: 'Choose',
    onchange,
    ...(value !== undefined && { value }),
  });
  const toggle = result.getByRole('button');
  // Without the button that opens them. In jsdom a popover always stays hidden.
  const getOptions = () =>
    result
      .getAllByRole('button', { hidden: true })
      .slice(1)
      .map((option) => option.textContent.trim());
  return { ...result, getOptions, onchange, toggle };
};

test('gives the chosen value to the parent and closes', async () => {
  const { getByText, getOptions, onchange, props, toggle, user } =
    await renderSelect(0);
  expect(toggle.textContent.trim()).toBe('Off');

  await user.click(toggle);
  expect(getOptions()).toEqual(['Off', 'On']);
  await user.click(getByText('On'));

  expect(props.value).toBe(1);
  expect(onchange.mock.calls).toEqual([[1]]);
  expect(toggle.textContent.trim()).toBe('On');
  expect(getOptions()).toEqual([]);
});

test('opens and closes with its button and its label', async () => {
  const { getByText, getOptions, toggle, user } = await renderSelect(0);

  await user.click(getByText('Mode'));
  expect(getOptions()).toHaveLength(2);

  await user.click(toggle);
  expect(getOptions()).toEqual([]);
});

test('closes without a choice after Escape, a click outside or scrolling', async () => {
  const { getOptions, onchange, props, toggle, user } = await renderSelect(0);

  await user.click(toggle);
  await user.keyboard('{Escape}');
  expect(getOptions()).toEqual([]);

  await user.click(toggle);
  await user.click(document.body);
  expect(getOptions()).toEqual([]);

  await user.click(toggle);
  expect(getOptions()).toHaveLength(2);
  document.body.dispatchEvent(new Event('scroll'));
  await vi.advanceTimersByTimeAsync(0);
  expect(getOptions()).toEqual([]);

  expect(props.value).toBe(0);
  expect(onchange).not.toHaveBeenCalled();
});

test('without a value it always shows the placeholder', async () => {
  const { getByText, onchange, props, toggle, user } = await renderSelect();

  await user.click(toggle);
  await user.click(getByText('On'));

  expect(onchange.mock.calls).toEqual([[1]]);
  expect(props.value).toBe(undefined);
  expect(toggle.textContent.trim()).toBe('Choose');
});

test('null is an empty value that can be changed', async () => {
  const { getByText, props, toggle, user } = await renderSelect(null);
  expect(toggle.textContent.trim()).toBe('Choose');

  await user.click(toggle);
  await user.click(getByText('Off'));

  expect(props.value).toBe(0);
  expect(toggle.textContent.trim()).toBe('Off');
});
