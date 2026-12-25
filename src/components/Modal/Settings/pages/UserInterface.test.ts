import { within } from '@testing-library/svelte';
import { expect, test } from 'vitest';
import { UI_COLUMN } from '~helpers/constants/columns';
import { renderComponent } from '~test/component';
import { loadStores } from '~test/stores';

test('hiding the sorted column goes back to the default sorting', async () => {
  const { sorting } = await loadStores();
  const defaultSorting = sorting.value;
  const { getByText, getByRole, user } = await renderComponent(
    () => import('~components/Modal/Settings/pages/UserInterface.svelte'),
    {}
  );
  sorting.set({ id: UI_COLUMN.NAME.id, direction: 'asc' });

  const column = getByText('Name').parentElement!;
  await user.click(within(column).getByLabelText('Enabled'));
  expect(sorting.value.id).toBe(UI_COLUMN.NAME.id);

  await user.click(getByRole('button', { name: 'Save settings' }));
  expect(sorting.value).toEqual(defaultSorting);
});
