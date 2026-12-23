import { toIsoDate } from '@/shared/utils/date';

import type { Transfer } from '../types';

/** Empty text and null mean that the criterion is not applied. Ranges are inclusive. */
export type TransferFilters = {
  name: string;
  minCents: number | null;
  maxCents: number | null;
  from: Date | null;
  to: Date | null;
};

export const NO_FILTERS: TransferFilters = {
  name: '',
  minCents: null,
  maxCents: null,
  from: null,
  to: null,
};

/** Ignores case and accents, so "perez" matches "Pérez". */
function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
}

export function filterTransfers(transfers: Transfer[], filters: TransferFilters): Transfer[] {
  const name = normalize(filters.name);
  const { minCents, maxCents } = filters;
  const from = filters.from && toIsoDate(filters.from);
  const to = filters.to && toIsoDate(filters.to);

  return transfers.filter((transfer) => {
    const cents = Math.round(transfer.value * 100);
    return (
      normalize(transfer.payeer.name).includes(name) &&
      (minCents === null || cents >= minCents) &&
      (maxCents === null || cents <= maxCents) &&
      // YYYY-MM-DD strings sort chronologically.
      (from === null || transfer.date >= from) &&
      (to === null || transfer.date <= to)
    );
  });
}

/** Number of active value and date criteria, i.e. those inside the collapsible panel. */
export function countPanelFilters({ minCents, maxCents, from, to }: TransferFilters): number {
  return [minCents, maxCents, from, to].filter((criterion) => criterion !== null).length;
}
