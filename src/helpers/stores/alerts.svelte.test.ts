import { expect, test } from 'vitest';
import { loadStores, passTime } from '~test/stores';

test('every alert disappears by itself after 5 seconds', async () => {
  const { alerts } = await loadStores();
  alerts.add('First');
  await passTime(3000);
  alerts.add('Second', 'negative');
  expect(alerts.list).toMatchObject([
    { message: 'First', type: 'positive' },
    { message: 'Second', type: 'negative' },
  ]);

  await passTime(2000);
  expect(alerts.list).toMatchObject([{ message: 'Second' }]);

  await passTime(3000);
  expect(alerts.list).toEqual([]);
});

test('only the chosen alert is removed, also with the same message', async () => {
  const { alerts } = await loadStores();
  alerts.add('Same');
  alerts.add('Same');
  const [first, second] = alerts.list;

  alerts.remove(first.id);

  expect(alerts.list).toEqual([second]);
});
