const LOCALE = 'es';

export function formatMoney(value: number, currency: string): string {
  return new Intl.NumberFormat(LOCALE, { style: 'currency', currency }).format(value);
}

/** Formats an amount in cents without its currency, e.g. 150 as "1,50". */
export function formatCents(cents: number): string {
  return new Intl.NumberFormat(LOCALE, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(cents / 100);
}
