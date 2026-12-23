function normalize(value: string): string {
  return value.normalize().toLowerCase();
}

export function isSameValue(first: string, second: string): boolean {
  return normalize(first) === normalize(second);
}

export function hasUniqueValues(values: readonly string[]): boolean {
  return new Set(values.map(normalize)).size === values.length;
}
