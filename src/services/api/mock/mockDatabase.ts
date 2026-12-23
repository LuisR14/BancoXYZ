import type { Transfer } from '@/features/transfers/types';
import { toIsoDate } from '@/shared/utils/date';

/** Fictional data for the simulated backend. Never put real credentials here. */
export const DEMO_CREDENTIALS = { email: 'demo@bancoxyz.test', password: 'Demo1234' } as const;

export const MOCK_TOKEN = 'mock-token-user-1';

const PAYEE_NAMES: Record<string, string> = {
  '11122233344': 'Ana Souza',
  '22233344455': 'Carlos Pérez',
  '33344455566': 'Mariana Lima',
};

function daysFromToday(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return toIsoDate(date);
}

function payee(document: string): Transfer['payeer'] {
  return { document, name: PAYEE_NAMES[document] ?? `Destinatario ${document.slice(-4)}` };
}

function createDatabase() {
  return {
    user: { id: 1, name: 'Usuario Demo', email: DEMO_CREDENTIALS.email },
    password: DEMO_CREDENTIALS.password as string,
    balance: { currency: 'BRL', accountBalance: 5000 },
    transfers: [
      { value: 250.5, date: daysFromToday(-2), currency: 'BRL', payeer: payee('11122233344') },
      { value: 89.9, date: daysFromToday(-7), currency: 'BRL', payeer: payee('22233344455') },
      { value: 1200, date: daysFromToday(-15), currency: 'BRL', payeer: payee('33344455566') },
    ] as Transfer[],
  };
}

export let database = createDatabase();

export function resetDatabase(): void {
  database = createDatabase();
}

export function recordTransfer(
  transfer: Omit<Transfer, 'payeer'> & { document: string },
  settleNow: boolean,
): void {
  const { document, ...details } = transfer;
  database.transfers.unshift({ ...details, payeer: payee(document) });
  if (settleNow) {
    // Work in cents to avoid floating point drift.
    const cents = Math.round(database.balance.accountBalance * 100) - Math.round(details.value * 100);
    database.balance.accountBalance = cents / 100;
  }
}
