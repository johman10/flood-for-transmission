import { expect, test } from 'vitest';
import { getNameError } from '~helpers/torrentHelper';

test.each(['', '.', '..', '/', 'folder/file'])('refuses "%s"', (name) => {
  expect(getNameError(name)).toBeTypeOf('string');
});

test.each(['file', '...', '.hidden', 'C:\\file'])('accepts "%s"', (name) => {
  expect(getNameError(name)).toBeUndefined();
});
