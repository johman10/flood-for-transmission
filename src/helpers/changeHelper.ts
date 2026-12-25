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
