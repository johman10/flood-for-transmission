import { expect, test, vi } from 'vitest';
import { renderComponent } from '~test/component';

const loadCheckbox = () => import('~components/Checkbox');

test('follows the parent, and tells it about changes', async () => {
  const onchange = vi.fn();
  const { getByLabelText, props, setProps, user } = await renderComponent(
    loadCheckbox,
    { label: 'Start', checked: false, onchange }
  );
  const checkbox = getByLabelText<HTMLInputElement>('Start');

  await user.click(checkbox);
  expect(props.checked).toBe(true);
  expect(onchange.mock.calls).toEqual([[true]]);

  setProps({ checked: false });
  expect(checkbox.checked).toBe(false);
  // Only for changes by the user
  expect(onchange).toHaveBeenCalledOnce();
});

test('every label belongs to its own checkbox', async () => {
  const first = await renderComponent(loadCheckbox, {
    label: 'First',
    checked: false,
  });
  const second = await renderComponent(loadCheckbox, {
    label: 'Second',
    checked: false,
  });

  await second.user.click(second.getByText('Second'));

  expect(first.props.checked).toBe(false);
  expect(second.props.checked).toBe(true);
});

test('can be changed with only the keyboard', async () => {
  const { props, user } = await renderComponent(loadCheckbox, {
    label: 'Start',
    checked: false,
  });

  await user.tab();
  await user.keyboard(' ');
  expect(props.checked).toBe(true);

  await user.keyboard(' ');
  expect(props.checked).toBe(false);
});
