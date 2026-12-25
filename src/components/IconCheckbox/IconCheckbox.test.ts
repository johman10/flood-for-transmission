import { expect, test, vi } from 'vitest';
import { renderComponent } from '~test/component';

test('passes on the new state', async () => {
  const onchange = vi.fn();
  const { getByRole, setProps, user } = await renderComponent(
    () => import('~components/IconCheckbox'),
    { iconName: 'File' as const, checked: true, onchange }
  );
  const checkbox = getByRole<HTMLInputElement>('checkbox');

  expect(checkbox.checked).toBe(true);
  await user.click(checkbox);
  expect(onchange.mock.calls).toEqual([[false]]);

  setProps({ checked: false });
  expect(checkbox.checked).toBe(false);
  await user.click(checkbox);
  expect(onchange.mock.calls).toEqual([[false], [true]]);
});
