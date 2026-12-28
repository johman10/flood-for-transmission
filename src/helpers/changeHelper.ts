// Undoes a change that failed. Values that changed again since then are kept.
export const undoChange = <T extends object>(
  current: T,
  previous: T,
  change: Partial<T>
): T => {
  const keys = (Object.keys(change) as (keyof T)[]).filter(
    (key) => current[key] === change[key]
  );
  return {
    ...current,
    ...Object.fromEntries(keys.map((key) => [key, previous[key]])),
  };
};

// Only the values that are different, also looks inside of objects and lists
export const getChanges = <T extends object>(
  current: T,
  update: Partial<T>
): Partial<T> => {
  const keys = (Object.keys(update) as (keyof T)[]).filter(
    (key) => JSON.stringify(current[key]) !== JSON.stringify(update[key])
  );
  return Object.fromEntries(
    keys.map((key) => [key, update[key]])
  ) as Partial<T>;
};
