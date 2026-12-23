import type { Transfer } from '../types';
import { countPanelFilters, filterTransfers, NO_FILTERS } from './filterTransfers';

function transfer(name: string, value: number, date: string): Transfer {
  return { value, date, currency: 'BRL', payeer: { document: '1', name } };
}

const transfers = [
  transfer('Ana Souza', 250.5, '2026-01-10'),
  transfer('Carlos Pérez', 89.9, '2026-01-05'),
  transfer('Mariana Lima', 1200, '2025-12-31'),
];

function namesFor(filters: Partial<typeof NO_FILTERS>) {
  return filterTransfers(transfers, { ...NO_FILTERS, ...filters }).map(({ payeer }) => payeer.name);
}

it('returns everything without filters', () => {
  expect(namesFor({})).toHaveLength(3);
});

it.each([
  ['part of the name', 'ana', ['Ana Souza', 'Mariana Lima']],
  ['a name without its accent', 'perez', ['Carlos Pérez']],
  ['surrounding spaces', ' SOUZA ', ['Ana Souza']],
  ['no match', 'zoe', []],
])('filters by name: %s', (_case, name, expected) => {
  expect(namesFor({ name })).toEqual(expected);
});

it('includes both ends of the value range', () => {
  expect(namesFor({ minCents: 8990, maxCents: 25050 })).toEqual(['Ana Souza', 'Carlos Pérez']);
  expect(namesFor({ minCents: 8991, maxCents: 25049 })).toEqual([]);
});

it('includes both ends of the date range at any time of day', () => {
  const from = new Date(2025, 11, 31, 23, 59);
  const to = new Date(2026, 0, 5, 0, 1);
  expect(namesFor({ from, to })).toEqual(['Carlos Pérez', 'Mariana Lima']);
});

it('combines every criterion', () => {
  expect(namesFor({ name: 'ana', minCents: 100000 })).toEqual(['Mariana Lima']);
});

it('counts the value and date criteria', () => {
  expect(countPanelFilters({ ...NO_FILTERS, name: 'ana' })).toBe(0);
  expect(countPanelFilters({ ...NO_FILTERS, minCents: 1, to: new Date() })).toBe(2);
});
