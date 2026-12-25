import { describe, expect, test } from 'vitest';
import { UI_COLUMN } from '~helpers/constants/columns';
import { setConfigResponse } from '~test/requests';

const load = async () =>
  (await import('~helpers/stores/sorting.svelte')).sorting;

const ADDED = UI_COLUMN.ADDED.id;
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
      Response.json({
        COLUMNS: ['Name', 'Ratio'],
        SORT_COLUMN: 'Ratio',
        SORT_DIRECTION: 'asc',
      })
    );
    window.localStorage.setItem('torrent-sorting', JSON.stringify(stored));

    expect((await load()).value).toEqual({ id, direction });
  }
);

describe('a hidden column', () => {
  const setConfig = (columns: string[]) =>
    setConfigResponse(() =>
      Response.json({
        COLUMNS: columns,
        SORT_COLUMN: 'Ratio',
        SORT_DIRECTION: 'asc',
      })
    );
  const storeSorting = () =>
    window.localStorage.setItem(
      'torrent-sorting',
      JSON.stringify({ id: ADDED, direction: 'desc' })
    );

  test('that was stored is replaced by the default', async () => {
    setConfig(['Name', 'Ratio']);
    storeSorting();
    expect((await load()).value).toEqual({ id: RATIO, direction: 'asc' });
  });

  test('is replaced by the first visible one if the default is hidden too', async () => {
    setConfig(['Name', 'Hash']);
    expect((await load()).value).toEqual({ id: NAME, direction: 'asc' });
  });

  test('is replaced after a change of the columns', async () => {
    setConfig(['Name', 'Ratio', 'Added']);
    storeSorting();
    const sorting = await load();
    const { columns } = await import('~helpers/stores/columns.svelte');

    sorting.resetIfHidden();
    expect(sorting.value).toEqual({ id: ADDED, direction: 'desc' });

    columns.update((value) =>
      value.map((column) =>
        column.id === ADDED ? { ...column, enabled: false } : column
      )
    );
    sorting.resetIfHidden();
    expect(sorting.value).toEqual({ id: RATIO, direction: 'asc' });
  });
});
