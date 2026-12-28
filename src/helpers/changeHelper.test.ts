import { describe, expect, test } from 'vitest';
import { applyUpdate, undoChange } from '~helpers/changeHelper';

type Item = { a: number; b?: number; c?: number };

test('undoes only the values of the change', () => {
  const previous: Item = { a: 1, c: 1 };
  const current: Item = { a: 2, b: 2, c: 3 };

  expect(undoChange(current, previous, { a: 2, b: 2 })).toEqual({
    a: 1,
    b: undefined,
    c: 3,
  });
});

test('keeps a value that changed again since then', () => {
  expect(undoChange({ a: 3 }, { a: 1 }, { a: 2 })).toEqual({ a: 3 });
});

describe('applyUpdate', () => {
  test('returns the same object when nothing changed', () => {
    const current = { a: 1, list: [{ b: 2 }] };

    expect(applyUpdate(current, { a: 1, list: [{ b: 2 }] })).toBe(current);
    expect(applyUpdate(current, {})).toBe(current);
  });

  test('only replaces the values that changed', () => {
    const current = { a: 1, list: [{ b: 2 }], other: [1] };

    const result = applyUpdate(current, { a: 1, list: [{ b: 3 }], other: [1] });

    expect(result).toEqual({ a: 1, list: [{ b: 3 }], other: [1] });
    expect(result.other).toBe(current.other);
  });

  test('adds new values', () => {
    const current: Item = { a: 1 };

    expect(applyUpdate(current, { b: 0 })).toEqual({ a: 1, b: 0 });
  });
});
