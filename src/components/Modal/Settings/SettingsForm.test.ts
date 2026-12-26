import { expect, test, vi } from 'vitest';
import { createSnippet, renderComponent } from '~test/component';
import { loadStores, passTime } from '~test/stores';

const renderForm = async () => {
  const { alerts, modals } = await loadStores();
  const submits: { resolve: () => void; reject: (error: Error) => void }[] = [];
  const result = await renderComponent(
    () => import('~components/Modal/Settings/SettingsForm.svelte'),
    {
      savedKey: 'settings.speed.saved',
      savingFailedKey: 'settings.speed.savingFailed',
      onsubmit: () =>
        new Promise<void>((resolve, reject) => {
          submits.push({ resolve, reject });
        }),
      children: await createSnippet('<input aria-label="Limit" />'),
    }
  );
  const save = () => result.user.click(result.getByText('Save settings'));
  const getAlerts = () =>
    alerts.list.map(({ message, type }) => [message, type]);
  return { ...result, getAlerts, modals, save, submits };
};

test('saves once, and tells when that is done', async () => {
  const { container, getAlerts, getByLabelText, save, submits, user } =
    await renderForm();
  const onsubmit = vi.fn((event: Event) => event.defaultPrevented);
  container.addEventListener('submit', onsubmit);

  await save();
  // Otherwise the browser reloads the page
  expect(onsubmit).toHaveReturnedWith(true);
  await save();
  await user.type(getByLabelText('Limit'), '{Enter}');
  expect(submits).toHaveLength(1);
  expect(getAlerts()).toEqual([]);

  submits[0].resolve();
  await passTime();
  expect(getAlerts()).toEqual([
    ['Successfully saved speed settings', 'positive'],
  ]);
});

test('Cancel closes the settings without saving', async () => {
  const { getByText, modals, submits, user } = await renderForm();
  const { Settings } = await import('~components/Modal');
  modals.open({ component: Settings });

  await user.click(getByText('Cancel'));

  expect(modals.value).toBe(undefined);
  expect(submits).toEqual([]);
});

test('can be saved again after it failed', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  const { getAlerts, save, submits } = await renderForm();

  await save();
  submits[0].reject(new Error('Offline'));
  await passTime();
  expect(getAlerts()).toEqual([
    ['Failed saving speed settings, please try again', 'negative'],
  ]);

  await save();
  expect(submits).toHaveLength(2);
});

test('names the right settings when another page is open by then', async () => {
  const { getAlerts, setProps, save, submits } = await renderForm();

  await save();
  setProps({ savedKey: 'settings.network.saved' });
  submits[0].resolve();
  await passTime();

  expect(getAlerts()).toEqual([
    ['Successfully saved speed settings', 'positive'],
  ]);
});
