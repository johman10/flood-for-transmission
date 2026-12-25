import { expect, test } from 'vitest';
import { renderComponent } from '~test/component';
import { loadStores, passTime } from '~test/stores';

test('shows every message until it is over', async () => {
  const { alerts } = await loadStores();
  const { queryAllByRole } = await renderComponent(
    () => import('~components/Alerts'),
    {}
  );
  const getMessages = () =>
    queryAllByRole('listitem').map((alert) => alert.textContent.trim());
  expect(getMessages()).toEqual([]);

  alerts.add('Saved');
  await passTime(3000);
  alerts.add('Failed', 'negative');
  await passTime();
  expect(getMessages()).toEqual(['Saved', 'Failed']);

  await passTime(2000);
  expect(getMessages()).toEqual(['Failed']);

  await passTime(3000);
  expect(getMessages()).toEqual([]);
});
