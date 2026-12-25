import { within } from '@testing-library/svelte';
import { expect, test } from 'vitest';
import { UI_COLUMN } from '~helpers/constants/columns';
import { renderComponent } from '~test/component';
import { setConfigResponse } from '~test/requests';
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

test('deleting data by default can be turned off again', async () => {
  setConfigResponse(() =>
    Response.json({ DELETE_LOCAL_DATA_BY_DEFAULT: true })
  );
  const { deleteDataByDefault } = await loadStores();
  const { getByLabelText, getByRole, user } = await renderComponent(
    () => import('~components/Modal/Settings/pages/UserInterface.svelte'),
    {}
  );

  await user.click(getByLabelText('Delete local data by default'));
  expect(deleteDataByDefault.value).toBe(true);

  await user.click(getByRole('button', { name: 'Save settings' }));
  expect(deleteDataByDefault.value).toBe(false);
  expect(window.localStorage.getItem('deleteDataByDefault')).toBe('false');
});
