import { expect, test, vi } from 'vitest';
import { renderComponent } from '~test/component';

const loadInput = () => import('~components/Input');

test('a number field gives its parent numbers, and null when it is empty', async () => {
  const { getByLabelText, props, user } = await renderComponent(loadInput, {
    type: 'number',
    label: 'Port',
    value: 80,
  });
  const input = getByLabelText('Port');

  await user.clear(input);
  expect(props.value).toBe(null);

  await user.type(input, '9091');
  expect(props.value).toBe(9091);
});

test('a number field does not accept negative numbers', async () => {
  const { getByLabelText, user } = await renderComponent(loadInput, {
    type: 'number',
    label: 'Port',
    value: null,
  });
  const input = getByLabelText<HTMLInputElement>('Port');

  await user.type(input, '-1');
  expect(input.checkValidity()).toBe(false);
});

test('every label belongs to its own field', async () => {
  await renderComponent(loadInput, { label: 'First', value: 'a' });
  const { getByLabelText } = await renderComponent(loadInput, {
    label: 'Second',
    value: 'b',
  });

  expect(getByLabelText<HTMLInputElement>('First').value).toBe('a');
  expect(getByLabelText<HTMLInputElement>('Second').value).toBe('b');
});

test('the message about the pattern disappears once the value matches', async () => {
  const { getByLabelText, user } = await renderComponent(loadInput, {
    label: 'Path',
    value: 'downloads',
    pattern: '/.*',
    validationMessage: 'This must be an absolute path.',
  });
  const input = getByLabelText<HTMLInputElement>('Path');

  expect(input.checkValidity()).toBe(false);
  expect(input.validationMessage).toBe('This must be an absolute path.');

  await user.clear(input);
  await user.type(input, '/downloads');
  expect(input.checkValidity()).toBe(true);
  expect(input.validationMessage).toBe('');
});

test('a missing value does not get the message about the pattern', async () => {
  const { getByLabelText } = await renderComponent(loadInput, {
    label: 'Path',
    value: '',
    required: true,
    pattern: '/.*',
    validationMessage: 'This must be an absolute path.',
  });
  const input = getByLabelText<HTMLInputElement>('Path');

  expect(input.checkValidity()).toBe(false);
  expect(input.validationMessage).not.toBe('This must be an absolute path.');
});

test('the value is validated while typing, and when the parent changes it', async () => {
  const { getByLabelText, setProps, user } = await renderComponent(loadInput, {
    label: 'Name',
    value: '',
    validate: (value: string) =>
      value.includes('/') ? 'No slashes.' : undefined,
  });
  const input = getByLabelText<HTMLInputElement>('Name');
  expect(input.validationMessage).toBe('');

  await user.type(input, 'a/b');
  expect(input.validationMessage).toBe('No slashes.');

  setProps({ value: 'ab' });
  expect(input.value).toBe('ab');
  expect(input.validationMessage).toBe('');
});

test('the buttons in a field are disabled along with it', async () => {
  const onclick = vi.fn();
  const { getByRole, setProps, user } = await renderComponent(loadInput, {
    value: '',
    disabled: true,
    addons: [{ iconName: 'Add', iconSize: '14px', label: 'Add', onclick }],
  });

  await user.click(getByRole('button', { name: 'Add' }));
  expect(onclick).not.toHaveBeenCalled();

  setProps({ disabled: false });
  await user.click(getByRole('button', { name: 'Add' }));
  expect(onclick).toHaveBeenCalledOnce();
});
