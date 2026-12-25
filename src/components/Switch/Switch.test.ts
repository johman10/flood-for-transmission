import { expect, test, vi } from 'vitest';
import { renderComponent } from '~test/component';

test('follows the parent, and tells it about changes', async () => {
  const onchange = vi.fn();
  const { getByRole, props, setProps, user } = await renderComponent(
    () => import('~components/Switch'),
    { label: 'Alternative speeds', checked: false, onchange }
  );
  const isOn = (checked: boolean) =>
    getByRole('switch', { name: 'Alternative speeds', checked });

  await user.click(isOn(false));
  isOn(true);
  expect(props.checked).toBe(true);
  expect(onchange.mock.calls).toEqual([[true]]);

  // For example when Transmission refuses the change
  setProps({ checked: false });
  isOn(false);
  expect(onchange).toHaveBeenCalledOnce();

  await user.click(isOn(false));
  await user.click(isOn(true));
  expect(props.checked).toBe(false);
});
