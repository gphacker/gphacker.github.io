/**
 * A phone-like run: an optional "+", then digits where any two neighbours may be split by up to
 * three separator characters (spaces, dots, brackets, hyphens, dashes). It is a phone number when
 * the run holds 10 or more digits: covers +91XXXXXXXXXX, 0XXXXXXXXXX, (987) 654-3210, 98765.43210…
 * Deliberately broad: a false alarm costs a content edit, a miss publishes a phone number.
 */
const CANDIDATE = /\+?\(?\d(?:[\s().\-–—]{0,3}\d)+/g;
const MIN_DIGITS = 10;

export const PHONE_PATTERN = CANDIDATE;

export function findPhone(text: string): string | null {
  for (const match of text.matchAll(CANDIDATE)) {
    const digits = match[0].replace(/\D/g, '');
    if (digits.length >= MIN_DIGITS) return match[0].trim();
  }
  return null;
}

/** Keeps the first 5 characters so logs never repeat the full number. */
export function maskPhone(match: string): string {
  return `${match.slice(0, 5)}…`;
}
