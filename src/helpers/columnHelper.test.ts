import { beforeEach, describe, expect, test, vi } from 'vitest';
import {
  getConfigColumns,
  getStoredColumns,
  UI_COLUMNS,
} from '~helpers/columnHelper';
import { UI_COLUMN } from '~helpers/constants/columns';
import type { UiColumn } from '~types/config';

const NAME = UI_COLUMN.NAME.id;
const ETA = UI_COLUMN.ETA.id;
const HASH = UI_COLUMN.HASH.id;

const getEnabled = (columns: UiColumn[] | undefined) =>
  columns?.filter(({ enabled }) => enabled);

const expectEveryColumnOnce = (columns: UiColumn[] | undefined) => {
  const ids = columns?.map(({ id }) => id) ?? [];
  expect(new Set(ids).size).toBe(ids.length);
  expect(ids).toHaveLength(UI_COLUMNS.length);
};

describe('getConfigColumns', () => {
  beforeEach(() => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  test('keeps the order and disables the columns that are left out', () => {
    const columns = getConfigColumns([
      { label: 'ETA', width: 50 },
      { label: 'Name', width: 70, enabled: true },
      { label: 'Hash', enabled: false },
    ]);

    expect(getEnabled(columns)).toEqual([
      { id: ETA, width: 50, enabled: true },
      { id: NAME, width: 70, enabled: true },
    ]);
    expectEveryColumnOnce(columns);
    expect(console.warn).not.toHaveBeenCalled();
  });

  test('a name is enough, and gets the default width', () => {
    expect(getEnabled(getConfigColumns(['Name', 'Hash']))).toEqual([
      { id: NAME, width: 600, enabled: true },
      // Not in the default config
      { id: HASH, width: 100, enabled: true },
    ]);
  });

  test('uses the first of a column that is listed twice', () => {
    const columns = getConfigColumns([
      { label: 'Name', width: 1 },
      { label: 'Name', width: 2 },
    ]);

    expect(getEnabled(columns)).toEqual([
      { id: NAME, width: 1, enabled: true },
    ]);
    expectEveryColumnOnce(columns);
  });

  test('skips unknown columns with a warning', () => {
    const columns = getConfigColumns(['Unknown', null, 5, {}, 'Name']);

    expect(getEnabled(columns)).toMatchObject([{ id: NAME }]);
    expect(console.warn).toHaveBeenCalledTimes(4);
  });

  test('replaces an invalid width or enabled with a warning', () => {
    const columns = getConfigColumns([
      { label: 'Name', width: '70', enabled: 'false' },
    ]);

    expect(getEnabled(columns)).toEqual([
      { id: NAME, width: 600, enabled: true },
    ]);
    expect(console.warn).toHaveBeenCalledTimes(2);
  });

  test.each([[[]], [['Unknown']]])(
    'uses the default columns when none are left: %j',
    (entries) => {
      const columns = getConfigColumns(entries);

      expect(getEnabled(columns)).toHaveLength(10);
      expectEveryColumnOnce(columns);
      expect(console.warn).toHaveBeenCalledOnce();
    }
  );
});

describe('getStoredColumns', () => {
  test('keeps the order and widths, and adds new columns as disabled', () => {
    const columns = getStoredColumns([
      { id: ETA, width: 50, enabled: true },
      { id: NAME, width: 70, enabled: true },
    ]);

    expect(getEnabled(columns)).toEqual([
      { id: ETA, width: 50, enabled: true },
      { id: NAME, width: 70, enabled: true },
    ]);
    expectEveryColumnOnce(columns);
  });

  test('hides columns from older versions without enabled', () => {
    const columns = getStoredColumns([
      { id: NAME, width: 70, enabled: true },
      { id: HASH, width: 50 },
    ]);

    expect(columns?.find(({ id }) => id === HASH)).toEqual({
      id: HASH,
      width: 50,
      enabled: false,
    });
  });

  test('skips removed columns and invalid entries', () => {
    const columns = getStoredColumns([
      { id: 999, width: 10, enabled: true },
      null,
      'Name',
      { id: NAME, width: 'wide', enabled: true },
    ]);

    expect(getEnabled(columns)).toEqual([
      { id: NAME, width: 600, enabled: true },
    ]);
  });

  test.each([undefined, null, 'text', {}, [[]], [[{ id: 999 }]]])(
    'cannot use %j',
    (entries) => {
      expect(getStoredColumns(entries)).toBeUndefined();
    }
  );
});
