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

// Only replaces the values that are different, and returns the same object when
// there are none. Everything that uses a replaced value updates, which is slow
// in a long list.
export const applyUpdate = <T extends object>(
  current: T,
  update: Partial<T>
): T => {
  const changes = (Object.keys(update) as (keyof T)[])
    .filter(
      (key) =>
        current[key] !== update[key] &&
        JSON.stringify(current[key]) !== JSON.stringify(update[key])
    )
    .map((key) => [key, update[key]]);
  return changes.length
    ? { ...current, ...(Object.fromEntries(changes) as Partial<T>) }
    : current;
};
