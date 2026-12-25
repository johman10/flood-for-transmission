import { expect, test } from 'vitest';
import { renderComponent } from '~test/component';
import type { FilePriority } from '~types/priority';
import type { Priority } from '~types/transmission';

const loadPriority = () => import('~components/PriorityIndicator');

test('every click goes to the next priority of a torrent', async () => {
  const changes: Priority[] = [];
  const { getByRole, props, user } = await renderComponent(loadPriority, {
    value: 0,
    onchange: (priority: Priority) => {
      changes.push(priority);
      props.value = priority;
    },
  });

  for (const name of ['Normal', 'High', 'Low', 'Normal']) {
    await user.click(getByRole('button', { name }));
  }

  expect(changes).toEqual([1, -1, 0, 1]);
});

test('a file can also be unwanted', async () => {
  const changes: FilePriority[] = [];
  const { getByRole, props, user } = await renderComponent(loadPriority, {
    allowUnwanted: true,
    showLabel: true,
    value: 1,
    onchange: (priority: FilePriority) => {
      changes.push(priority);
      props.value = priority;
    },
  });

  for (const name of ['High', "Don't download", 'Low']) {
    await user.click(getByRole('button', { name }));
  }

  expect(changes).toEqual(['unwanted', -1, 0]);
});
