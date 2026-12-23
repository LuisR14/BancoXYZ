/** Control, zero-width and text direction characters: invisible, and able to disguise a value. */
const INVISIBLE_CHARACTERS =
  /[\u0000-\u001f\u007f-\u009f\u00ad\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g;

/** Letters, digits and the few symbols common in addresses. Quotes, ";" or "<" are not accepted. */
const EMAIL_PATTERN = /^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/i;

export function onlyDigits(text: string): string {
  return text.replace(/\D/g, '');
}

/** Cleans free text without touching visible characters, so names like "O'Connor" still work. */
export function sanitizeText(text: string): string {
  return text.replace(INVISIBLE_CHARACTERS, '');
}

export function sanitizeEmail(text: string): string {
  return sanitizeText(text).replace(/\s/g, '');
}

export function isValidEmail(email: string): boolean {
  return EMAIL_PATTERN.test(email);
}
