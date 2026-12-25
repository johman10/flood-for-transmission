import { expect, test } from 'vitest';
import { renderComponent } from '~test/component';

test('gives the text to the parent, and shows if it is invalid', async () => {
  const { getByLabelText, props, user } = await renderComponent(
    () => import('~components/Textarea'),
    {
      label: 'Trackers',
      value: null as string | null,
      validate: (value: string) => (value ? undefined : 'Add a tracker.'),
    }
  );
  const textarea = getByLabelText<HTMLTextAreaElement>('Trackers');
  expect(textarea.value).toBe('');
  expect(textarea.validationMessage).toBe('Add a tracker.');

  await user.type(textarea, 'a{Enter}b');
  expect(props.value).toBe('a\nb');
  expect(textarea.validationMessage).toBe('');

  await user.clear(textarea);
  expect(textarea.validationMessage).toBe('Add a tracker.');
});

test('a disabled field cannot be changed', async () => {
  const { getByLabelText, props, user } = await renderComponent(
    () => import('~components/Textarea'),
    { label: 'Trackers', value: 'a', disabled: true }
  );

  await user.type(getByLabelText('Trackers'), 'b');

  expect(props.value).toBe('a');
});
