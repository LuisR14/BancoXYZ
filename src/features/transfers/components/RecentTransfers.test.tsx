import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react-native';

import { ApiError } from '@/services/api/ApiError';

import { getTransfers } from '../api/transfersApi';
import type { Transfer } from '../types';
import { RecentTransfers } from './RecentTransfers';

jest.mock('../api/transfersApi');

const mockGetTransfers = jest.mocked(getTransfers);
let queryClient: QueryClient;

function transfer(name: string, date: string): Transfer {
  return { value: 10, currency: 'BRL', date, payeer: { document: name, name } };
}

function renderSection() {
  return render(
    <QueryClientProvider client={queryClient}>
      <RecentTransfers onSelect={jest.fn()} />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  mockGetTransfers.mockReset();
  queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
});

afterEach(() => queryClient.clear());

it('shows the three newest transfers, newest first', async () => {
  mockGetTransfers.mockResolvedValue([
    transfer('Bruno', '2026-01-03'),
    transfer('Diego', '2026-01-01'),
    transfer('Ana', '2026-01-04'),
    transfer('Clara', '2026-01-02'),
  ]);
  await renderSection();

  await screen.findByText('Ana');
  const names = screen.getAllByText(/^(Ana|Bruno|Clara|Diego)$/).map((node) => node.props.children);
  expect(names).toEqual(['Ana', 'Bruno', 'Clara']);
});

it('marks future transfers as scheduled', async () => {
  mockGetTransfers.mockResolvedValue([transfer('Ana', '2999-01-05')]);
  await renderSection();

  expect(await screen.findByText('Programada: 5 ene 2999')).toBeTruthy();
});

it('explains when there are no transfers', async () => {
  mockGetTransfers.mockResolvedValue([]);
  await renderSection();

  expect(await screen.findByText('Aún no has hecho transferencias.')).toBeTruthy();
});

it('reports a loading error', async () => {
  mockGetTransfers.mockRejectedValue(new ApiError('network'));
  await renderSection();

  expect(await screen.findByText('No pudimos cargar tus movimientos.')).toBeTruthy();
});
