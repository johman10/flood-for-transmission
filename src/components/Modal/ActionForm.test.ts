import { beforeEach, expect, test, vi } from 'vitest';
import { createSnippet, renderComponent } from '~test/component';
import { loadStores, passTime } from '~test/stores';

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

type Result = void | { keepOpen: boolean };
type Submit = {
  resolve: (result: Result) => void;
  reject: (error: Error) => void;
};

// The form in a modal, with a submit that waits for the test
const renderForm = async () => {
  const stores = await loadStores();
  const result = await renderComponent(
    () => import('~components/Modal/Modal.svelte'),
    {}
  );
  const { default: ActionForm } =
    await import('~components/Modal/ActionForm.svelte');

  const submits: Submit[] = [];
  const open = async (title: string) => {
    stores.modals.open({
      component: ActionForm,
      props: {
        title,
        submitLabel: 'Add',
        errorMessage: 'Failed to add',
        onsubmit: () =>
          new Promise<Result>((resolve, reject) => {
            submits.push({ resolve, reject });
          }),
        children: await createSnippet('<input aria-label="Name" />'),
      },
    });
    await passTime();
  };
  await open('Form');

  const submit = () => result.user.click(result.getByText('Add'));
  const getAlerts = () => stores.alerts.list.map(({ message }) => message);
  return { ...result, ...stores, getAlerts, open, submit, submits };
};

test('closes after submitting', async () => {
  const { container, getAlerts, queryByText, submit, submits } =
    await renderForm();
  const onsubmit = vi.fn((event: Event) => event.defaultPrevented);
  container.addEventListener('submit', onsubmit);

  await submit();
  // Otherwise the browser reloads the page
  expect(onsubmit).toHaveReturnedWith(true);
  expect(queryByText('Form')).not.toBe(null);

  submits[0].resolve();
  await passTime();
  expect(queryByText('Form')).toBe(null);
  expect(getAlerts()).toEqual([]);
});

test('can be submitted again when it is kept open', async () => {
  const { queryByText, submit, submits } = await renderForm();

  await submit();
  submits[0].resolve({ keepOpen: true });
  await passTime();
  expect(queryByText('Form')).not.toBe(null);

  await submit();
  expect(submits).toHaveLength(2);
});

test('submits once, however often you click or press Enter', async () => {
  const { getByLabelText, submit, submits, user } = await renderForm();

  await user.type(getByLabelText('Name'), '{Enter}{Enter}');
  await submit();
  await submit();

  expect(submits).toHaveLength(1);
});

test('stays open when submitting fails, to try again', async () => {
  const { getAlerts, queryByText, submit, submits } = await renderForm();

  await submit();
  submits[0].reject(new Error('Offline'));
  await passTime();
  expect(getAlerts()).toEqual(['Failed to add']);
  expect(queryByText('Form')).not.toBe(null);

  await submit();
  submits[1].resolve();
  await passTime();
  expect(queryByText('Form')).toBe(null);
});

test('does not close a modal that was opened in the meantime', async () => {
  const { open, queryByText, submit, submits } = await renderForm();

  await submit();
  await open('Other form');
  submits[0].resolve();
  await passTime();

  expect(queryByText('Other form')).not.toBe(null);
});

test('also tells that it failed when the modal is closed already', async () => {
  const { getAlerts, getByText, queryByText, submit, submits, user } =
    await renderForm();

  await submit();
  await user.click(getByText('Cancel'));
  expect(queryByText('Form')).toBe(null);
  submits[0].reject(new Error('Offline'));
  await passTime();

  expect(getAlerts()).toEqual(['Failed to add']);
});
