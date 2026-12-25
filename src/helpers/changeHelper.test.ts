import { expect, test } from 'vitest';
import { undoChange } from '~helpers/changeHelper';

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
