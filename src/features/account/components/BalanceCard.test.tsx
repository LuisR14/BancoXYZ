import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { ApiError } from '@/services/api/ApiError';

import { getBalance } from '../api/accountApi';
import { BalanceCard } from './BalanceCard';

jest.mock('../api/accountApi');

const mockGetBalance = jest.mocked(getBalance);
let queryClient: QueryClient;

beforeEach(() => {
  mockGetBalance.mockReset();
  queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
});

afterEach(() => queryClient.clear());

function renderCard() {
  return render(
    <QueryClientProvider client={queryClient}>
      <BalanceCard />
    </QueryClientProvider>,
  );
}

it('shows a placeholder and then the balance', async () => {
  let resolve: (balance: Awaited<ReturnType<typeof getBalance>>) => void = () => {};
  mockGetBalance.mockReturnValue(new Promise((done) => (resolve = done)));
  await renderCard();
  expect(screen.getByLabelText('Cargando saldo')).toBeTruthy();

  resolve({ currency: 'BRL', accountBalance: 1234.5 });
  expect(await screen.findByText(/1234,50/)).toBeTruthy();
  expect(screen.queryByLabelText('Cargando saldo')).toBeNull();
});

it('hides and shows the amount', async () => {
  mockGetBalance.mockResolvedValue({ currency: 'BRL', accountBalance: 1234.5 });
  await renderCard();

  await fireEvent.press(await screen.findByLabelText('Ocultar saldo'));
  expect(screen.queryByText(/1234,50/)).toBeNull();
  expect(screen.getByLabelText('Saldo oculto')).toBeTruthy();

  await fireEvent.press(screen.getByLabelText('Mostrar saldo'));
  expect(screen.getByText(/1234,50/)).toBeTruthy();
});

it('lets the user retry after an error', async () => {
  mockGetBalance.mockRejectedValueOnce(new ApiError('network'));
  mockGetBalance.mockResolvedValueOnce({ currency: 'BRL', accountBalance: 10 });
  await renderCard();
  expect(await screen.findByText('No pudimos cargar tu saldo.')).toBeTruthy();

  await fireEvent.press(screen.getByText('Reintentar'));
  expect(await screen.findByText(/10,00/)).toBeTruthy();
});
