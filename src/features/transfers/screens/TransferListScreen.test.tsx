import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ComponentProps } from 'react';

import { ApiError } from '@/services/api/ApiError';

import { getTransfers } from '../api/transfersApi';
import type { Transfer } from '../types';
import { TransferListScreen } from './TransferListScreen';

jest.mock('../api/transfersApi');

jest.mock('@react-native-community/datetimepicker', () => {
  const { View } = jest.requireActual('react-native');
  return { __esModule: true, default: (props: object) => <View {...props} testID="calendar" /> };
});

const mockGetTransfers = jest.mocked(getTransfers);
const navigate = jest.fn();
let queryClient: QueryClient;

function transfer(name: string, value: number): Transfer {
  return { value, date: '2026-01-05', currency: 'BRL', payeer: { document: name, name } };
}

function renderScreen() {
  const props = { navigation: { navigate } } as unknown as ComponentProps<
    typeof TransferListScreen
  >;
  return render(
    <QueryClientProvider client={queryClient}>
      <TransferListScreen {...props} />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  mockGetTransfers.mockReset().mockResolvedValue([transfer('Ana', 100), transfer('Bruno', 200)]);
  queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
});

afterEach(() => queryClient.clear());

it('filters by name and clears the filters when nothing matches', async () => {
  await renderScreen();
  expect(await screen.findByText('2 transferencias')).toBeTruthy();

  await fireEvent.changeText(screen.getByLabelText('Destinatario'), 'bru');
  expect(screen.getByText('1 transferencia')).toBeTruthy();
  expect(screen.queryByText('Ana')).toBeNull();

  await fireEvent.changeText(screen.getByLabelText('Destinatario'), 'zoe');
  await fireEvent.press(screen.getByText('Limpiar filtros'));
  expect(screen.getByText('2 transferencias')).toBeTruthy();
  expect(screen.getByLabelText('Destinatario').props.value).toBe('');
});

it('opens the detail of the selected transfer', async () => {
  await renderScreen();
  await fireEvent.press(await screen.findByText('Bruno'));

  expect(navigate).toHaveBeenCalledWith('TransferDetail', { transfer: transfer('Bruno', 200) });
});

it('filters by value and keeps the name when that filter is removed', async () => {
  await renderScreen();
  await screen.findByText('2 transferencias');
  await fireEvent.changeText(screen.getByLabelText('Destinatario'), 'n');

  await fireEvent.press(screen.getByLabelText('Valor y fecha'));
  await fireEvent.changeText(screen.getByLabelText('Valor mínimo'), '15000');
  expect(screen.getByText('1 transferencia')).toBeTruthy();
  expect(screen.getByLabelText('Valor y fecha (1)')).toBeTruthy();

  await fireEvent.press(screen.getByText('Quitar valor y fecha'));
  expect(screen.getByText('2 transferencias')).toBeTruthy();
  expect(screen.getByLabelText('Destinatario').props.value).toBe('n');
});

it('filters by the dates chosen in the calendar', async () => {
  mockGetTransfers.mockResolvedValue([
    { ...transfer('Ana', 100), date: '2026-01-05' },
    { ...transfer('Bruno', 200), date: '2026-01-10' },
    { ...transfer('Clara', 300), date: '2026-01-15' },
  ]);
  await renderScreen();
  await screen.findByText('3 transferencias');
  await fireEvent.press(screen.getByLabelText('Valor y fecha'));

  await fireEvent.press(screen.getByLabelText('Desde: Cualquier fecha'));
  await fireEvent(screen.getByTestId('calendar'), 'valueChange', {}, new Date(2026, 0, 6));
  expect(screen.getByText('2 transferencias')).toBeTruthy();
  expect(screen.queryByTestId('calendar')).toBeNull();

  await fireEvent.press(screen.getByLabelText('Hasta: Cualquier fecha'));
  expect(screen.getByTestId('calendar').props.minimumDate).toEqual(new Date(2026, 0, 6));
  await fireEvent(screen.getByTestId('calendar'), 'valueChange', {}, new Date(2026, 0, 10));
  expect(screen.getByText('1 transferencia')).toBeTruthy();
  expect(screen.getByText('Bruno')).toBeTruthy();
});

it('explains when there are no transfers', async () => {
  mockGetTransfers.mockResolvedValue([]);
  await renderScreen();

  expect(await screen.findByText('Aún no has hecho transferencias.')).toBeTruthy();
});

it('lets the user retry after an error', async () => {
  mockGetTransfers.mockRejectedValueOnce(new ApiError('network'));
  await renderScreen();

  await fireEvent.press(await screen.findByText('Reintentar'));
  expect(await screen.findByText('2 transferencias')).toBeTruthy();
});
