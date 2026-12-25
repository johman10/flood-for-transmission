import { expect, test } from 'vitest';
import { renderComponent } from '~test/component';

const renderDays = async (value: number | null, required = false) => {
  const result = await renderComponent(() => import('~components/DayPicker'), {
    label: 'Days',
    value,
    required,
  });
  const getSelected = () =>
    result
      .getAllByRole<HTMLInputElement>('checkbox')
      .filter((day) => day.checked)
      .map((day) => day.labels?.[0].textContent.trim());
  return { ...result, getSelected };
};

test.each([
  [null, []],
  [0, []],
  [1, ['Sun']],
  [62, ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']],
  [127, ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']],
])('%s selects %j', async (value, days) => {
  const { getSelected } = await renderDays(value);
  expect(getSelected()).toEqual(days);
});

test('a click only changes that day', async () => {
  const { getByLabelText, getSelected, props, user } = await renderDays(3);

  await user.click(getByLabelText('Sat'));
  expect(props.value).toBe(67);

  await user.click(getByLabelText('Sun'));
  expect(props.value).toBe(66);
  expect(getSelected()).toEqual(['Mon', 'Sat']);
});

test('at least one day is needed, but only when it is required', async () => {
  const { getAllByRole, getByLabelText, setProps, user } = await renderDays(
    null,
    true
  );
  const [firstDay] = getAllByRole<HTMLInputElement>('checkbox');
  expect(firstDay.validationMessage).toBe('Select at least one day.');

  await user.click(getByLabelText('Wed'));
  expect(firstDay.validationMessage).toBe('');

  await user.click(getByLabelText('Wed'));
  expect(firstDay.validationMessage).toBe('Select at least one day.');

  setProps({ required: false });
  expect(firstDay.validationMessage).toBe('');
});
