export function normalizeOrigin(
  rawOrigin: string | string[] | undefined,
): string | undefined {
  if (rawOrigin === undefined) {
    return undefined;
  }

  const value = Array.isArray(rawOrigin) ? rawOrigin[0] : rawOrigin;

  try {
    return new URL(value).origin;
  } catch {
    return value;
  }
}
