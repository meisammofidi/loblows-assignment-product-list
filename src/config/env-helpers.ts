/**
 * Small validators so a missing or malformed env var fails fast with a clear
 * message, instead of silently falling back to a hard-coded value.
 */
export function requiredString(name: string, value: string | undefined): string {
  if (!value) {
    throw new Error(`Missing environment variable ${name}. Copy .env.example to .env.local.`);
  }
  return value;
}

export function requiredInt(
  name: string,
  value: string | undefined,
  { min = 0 }: { min?: number } = {},
): number {
  const n = Number(requiredString(name, value));
  if (!Number.isInteger(n) || n < min) {
    throw new Error(`Environment variable ${name} must be an integer >= ${min}, got "${value}".`);
  }
  return n;
}
