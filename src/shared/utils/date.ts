/** Formats a date as YYYY-MM-DD in the device time zone (toISOString would use UTC). */
export function toIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function isFutureDate(isoDate: string, today: Date = new Date()): boolean {
  return isoDate > toIsoDate(today);
}
