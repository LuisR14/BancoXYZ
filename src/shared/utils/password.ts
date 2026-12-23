export const MAX_PASSWORD_LENGTH = 128;

const MIN_PASSWORD_LENGTH = 8;

export function isStrongPassword(password: string): boolean {
  return password.length >= MIN_PASSWORD_LENGTH && /[a-z]/i.test(password) && /\d/.test(password);
}
