import { expect, test } from 'vitest';
import { UI_COLUMN } from '~helpers/constants/columns';
import { setConfigResponse } from '~test/requests';

const load = async () =>
  (await import('~helpers/stores/sorting.svelte')).sorting;

const NAME = UI_COLUMN.NAME.id;
const RATIO = UI_COLUMN.RATIO.id;

test('a new column starts descending, the same one changes direction', async () => {
  const sorting = await load();
  sorting.updateToColumn(NAME);
  expect(sorting.value).toEqual({ id: NAME, direction: 'desc' });

  sorting.updateToColumn(NAME);
  expect(sorting.value).toEqual({ id: NAME, direction: 'asc' });

  sorting.updateToColumn(NAME);
  expect(sorting.value).toEqual({ id: NAME, direction: 'desc' });

  sorting.updateToColumn(NAME);
  sorting.updateToColumn(RATIO);
  expect(sorting.value).toEqual({ id: RATIO, direction: 'desc' });
});

test.each([
  [{ id: NAME, direction: 'desc' }, NAME, 'desc'],
  [{ id: NAME, direction: 'up' }, NAME, 'asc'],
  [{ id: 999, direction: 'desc' }, RATIO, 'desc'],
  [{}, RATIO, 'asc'],
  [[], RATIO, 'asc'],
  ['name', RATIO, 'asc'],
])(
  'uses config.json for what is invalid in %j',
  async (stored, id, direction) => {
    setConfigResponse(() =>
      Response.json({ SORT_COLUMN: 'Ratio', SORT_DIRECTION: 'asc' })
    );
    window.localStorage.setItem('torrent-sorting', JSON.stringify(stored));

    expect((await load()).value).toEqual({ id, direction });
  }
);
