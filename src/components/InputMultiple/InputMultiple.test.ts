import { expect, test } from 'vitest';
import { renderComponent } from '~test/component';

const renderRows = async (values: string[], label = 'Torrents') => {
  const result = await renderComponent(
    () => import('~components/InputMultiple'),
    { label, values }
  );
  const getRows = () => result.getAllByRole<HTMLInputElement>('textbox');
  return { ...result, getRows };
};

test('shows an empty row for an empty list, without changing the list', async () => {
  const { getRows, props, queryByRole } = await renderRows([]);

  expect(getRows().map((row) => row.value)).toEqual(['']);
  expect(props.values).toEqual([]);
  // There is nothing to remove
  expect(queryByRole('button', { name: 'Remove this row' })).toBe(null);
});

test('typing in the empty row of an empty list adds the value', async () => {
  const { getByLabelText, props, user } = await renderRows([]);

  await user.type(getByLabelText('Torrents'), 'abc');

  expect(props.values).toEqual(['abc']);
});

test('adds a row below the current one, and removes only that row', async () => {
  const { getAllByRole, getRows, props, user } = await renderRows(['a', 'b']);

  await user.click(getAllByRole('button', { name: 'Add a row' })[0]);
  expect(props.values).toEqual(['a', '', 'b']);

  await user.type(getRows()[1], 'new');
  expect(props.values).toEqual(['a', 'new', 'b']);

  await user.click(getAllByRole('button', { name: 'Remove this row' })[1]);
  expect(props.values).toEqual(['a', 'new']);
});

test('pasting several lines gives every line its own row', async () => {
  const { getRows, props, user } = await renderRows(['a', '', 'z']);

  await user.click(getRows()[1]);
  await user.paste('b\r\n  c  \n\nd\n');

  expect(props.values).toEqual(['a', 'b', 'c', 'd', 'z']);
});

test('pasting in a filled row keeps that row', async () => {
  const { getRows, props, user } = await renderRows(['a', 'z']);

  await user.click(getRows()[0]);
  await user.paste('b\nc');

  expect(props.values).toEqual(['a', 'b', 'c', 'z']);
});

test('pasting nothing but whitespace keeps an empty row', async () => {
  const { getRows, user } = await renderRows(['']);

  await user.click(getRows()[0]);
  await user.paste(' \n ');

  expect(getRows().map((row) => row.value)).toEqual(['']);
});

test('the ids are unique on the page', async () => {
  await renderRows(['a', 'b'], 'First');
  const { getRows } = await renderRows(['c', 'd'], 'Second');

  const ids = getRows().map((row) => row.id);
  expect(ids).toHaveLength(4);
  expect(new Set(ids).size).toBe(4);
});
