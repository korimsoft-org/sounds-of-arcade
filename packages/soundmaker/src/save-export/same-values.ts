function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

// Compares two parts of a design by their values, in whichever order their keys stand.
export function haveSameValues(first: unknown, second: unknown): boolean {
  if (!isObject(first) || !isObject(second)) {
    return first === second;
  }

  const firstKeys: string[] = Object.keys(first);
  return (
    firstKeys.length === Object.keys(second).length &&
    firstKeys.every(
      (key: string): boolean =>
        Object.hasOwn(second, key) && haveSameValues(first[key], second[key]),
    )
  );
}
