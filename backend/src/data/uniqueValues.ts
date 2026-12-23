export function hasUniqueValues(values: readonly string[]): boolean {
  return new Set(values.map((value) => value.normalize().toLowerCase())).size === values.length;
}
