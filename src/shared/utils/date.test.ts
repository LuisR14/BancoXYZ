import { addDays, formatDate, isFutureDate, toIsoDate } from './date';

const lateEvening = new Date(2026, 0, 5, 23, 59);
const earlyMorning = new Date(2026, 0, 5, 0, 1);

it('uses the local calendar day at both ends of the day', () => {
  expect(toIsoDate(lateEvening)).toBe('2026-01-05');
  expect(toIsoDate(earlyMorning)).toBe('2026-01-05');
});

it('only treats days after today as future', () => {
  expect(isFutureDate('2026-01-05', lateEvening)).toBe(false);
  expect(isFutureDate('2026-01-06', lateEvening)).toBe(true);
});

it('formats the same calendar day it receives', () => {
  expect(formatDate('2026-01-05')).toBe('5 ene 2026');
});

it('adds days across the end of a year', () => {
  expect(toIsoDate(addDays(new Date(2026, 11, 31), 1))).toBe('2027-01-01');
});
