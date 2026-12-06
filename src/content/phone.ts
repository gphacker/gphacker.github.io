/**
 * Ten digits in a row, optionally split by single spaces or hyphens, optionally after +91.
 * Deliberately broad: a false alarm costs a content edit, a miss publishes a phone number.
 */
export const PHONE_PATTERN = /(?:\+\s?91[\s-]?)?(?<!\d)(?:\d[\s-]?){9}\d(?!\d)/;

export function findPhone(text: string): string | null {
  return PHONE_PATTERN.exec(text)?.[0] ?? null;
}

/** Keeps the first 5 characters so logs never repeat the full number. */
export function maskPhone(match: string): string {
  return `${match.slice(0, 5)}…`;
}
