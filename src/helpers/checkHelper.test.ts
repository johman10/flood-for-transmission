import { describe, expect, test } from 'vitest';
import {
  isBoolean,
  isList,
  isListOf,
  isNumber,
  isOneOf,
  isRecord,
  isString,
} from '~helpers/checkHelper';

describe('checks', () => {
  test.each([
    ['isBoolean', isBoolean, [true, false], ['true', 0, null, undefined]],
    ['isString', isString, ['', 'text'], [1, null, undefined, ['text']]],
    ['isNumber', isNumber, [0, -1.5], ['1', NaN, Infinity, null, undefined]],
    ['isList', isList, [[], [1]], [{ length: 0 }, 'text', null, undefined]],
    ['isRecord', isRecord, [{}, { a: 1 }], [[], null, 'text', undefined]],
  ])('%s', (_name, check, valid, invalid) => {
    expect(valid.filter((value) => !check(value))).toEqual([]);
    expect(invalid.filter((value) => check(value))).toEqual([]);
  });

  test('isOneOf only accepts the exact options', () => {
    const check = isOneOf(['asc', 1]);

    expect(check('asc')).toBe(true);
    expect(check('ASC')).toBe(false);
    expect(check('1')).toBe(false);
    expect(check(undefined)).toBe(false);
  });

  test('isListOf checks every item', () => {
    const check = isListOf(isString);

    expect(check([])).toBe(true);
    expect(check(['a', 'b'])).toBe(true);
    expect(check(['a', 1])).toBe(false);
    expect(check('a')).toBe(false);
  });
});
