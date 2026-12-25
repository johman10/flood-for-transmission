// For values from outside the app, such as config.json and the local storage
export type Check<T> = (value: unknown) => value is T;

export const isBoolean = (value: unknown): value is boolean =>
  typeof value === 'boolean';

export const isString = (value: unknown): value is string =>
  typeof value === 'string';

export const isNumber = (value: unknown): value is number =>
  Number.isFinite(value);

export const isList = (value: unknown): value is unknown[] =>
  Array.isArray(value);

export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export const isOneOf =
  <const T extends string | number>(options: readonly T[]): Check<T> =>
  (value): value is T =>
    options.some((option) => option === value);

export const isListOf =
  <T>(check: Check<T>): Check<T[]> =>
  (value): value is T[] =>
    isList(value) && value.every(check);
