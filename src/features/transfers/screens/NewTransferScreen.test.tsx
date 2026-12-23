import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import type { ComponentProps } from 'react';

import { getBalance } from '@/features/account/api/accountApi';
import { ApiError } from '@/services/api/ApiError';
import { addDays, toIsoDate } from '@/shared/utils/date';

import { createTransfer } from '../api/transfersApi';
import { NewTransferScreen } from './NewTransferScreen';

jest.mock('@/features/account/api/accountApi');
jest.mock('../api/transfersApi');

jest.mock('@react-native-community/datetimepicker', () => {
  const { View } = jest.requireActual('react-native');
  return { __esModule: true, default: (props: object) => <View {...props} testID="calendar" /> };
});

const mockCreateTransfer = jest.mocked(createTransfer);
const navigate = jest.fn();
let queryClient: QueryClient;

beforeEach(async () => {
  jest.mocked(getBalance).mockResolvedValue({ currency: 'BRL', accountBalance: 500 });
  mockCreateTransfer.mockReset().mockResolvedValue(undefined);
  queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { gcTime: Infinity } },
  });
  const props = { navigation: { navigate } } as unknown as ComponentProps<typeof NewTransferScreen>;
  await render(
    <QueryClientProvider client={queryClient}>
      <NewTransferScreen {...props} />
    </QueryClientProvider>,
  );
  await screen.findByLabelText('Valor (BRL)');
});

afterEach(() => queryClient.clear());

async function fillForm(document: string, amountDigits: string) {
  await fireEvent.changeText(screen.getByLabelText('Documento del destinatario'), document);
  await fireEvent.changeText(screen.getByLabelText('Valor (BRL)'), amountDigits);
}

const press = (name: string) => fireEvent.press(screen.getByRole('button', { name }));

it('sends the transfer only after it is confirmed', async () => {
  await fillForm('111.222.333-44', '12345');
  expect(screen.getByLabelText('Valor (BRL)').props.value).toBe('123,45');

  await press('Continuar');
  expect(await screen.findByText('Confirma la transferencia')).toBeTruthy();
  expect(mockCreateTransfer).not.toHaveBeenCalled();

  await press('Confirmar');
  expect(await screen.findByText('Transferencia enviada')).toBeTruthy();
  expect(mockCreateTransfer.mock.calls[0]?.[0]).toEqual({
    value: 123.45,
    currency: 'BRL',
    payeerDocument: '11122233344',
    transferDate: toIsoDate(new Date()),
  });

  await press('Ver movimientos');
  expect(navigate).toHaveBeenCalledWith('TransferList');
});

it('keeps the data when the confirmation is cancelled', async () => {
  await fillForm('11122233344', '100');
  await press('Continuar');
  await screen.findByText('Confirma la transferencia');

  await press('Cancelar');
  expect(screen.queryByText('Confirma la transferencia')).toBeNull();
  expect(screen.getByLabelText('Valor (BRL)').props.value).toBe('1,00');
  expect(mockCreateTransfer).not.toHaveBeenCalled();
});

it('requires a payee and an amount', async () => {
  await press('Continuar');

  expect(await screen.findByText('Ingresa el documento del destinatario.')).toBeTruthy();
  expect(screen.getByText('Ingresa un valor mayor que cero.')).toBeTruthy();
});

it('limits immediate transfers to the balance, but not scheduled ones', async () => {
  await fillForm('11122233344', '50001');
  await press('Continuar');
  expect(await screen.findByText(/^Supera tu saldo/)).toBeTruthy();

  await fireEvent.press(screen.getByRole('radio', { name: 'Programar' }));
  await waitFor(() => expect(screen.queryByText(/^Supera tu saldo/)).toBeNull());
  await press('Continuar');
  await screen.findByText('Confirma la transferencia');
  await press('Confirmar');

  expect(await screen.findByText('Transferencia programada')).toBeTruthy();
  expect(mockCreateTransfer.mock.calls[0]?.[0]).toMatchObject({
    value: 500.01,
    transferDate: toIsoDate(addDays(new Date(), 1)),
  });
});

it('schedules the transfer for the chosen date, from tomorrow on', async () => {
  const tomorrow = addDays(new Date(), 1);
  const chosen = addDays(new Date(), 10);
  await fillForm('11122233344', '100');
  await fireEvent.press(screen.getByRole('radio', { name: 'Programar' }));

  await fireEvent.press(await screen.findByLabelText(/^Fecha de la transferencia/));
  expect(screen.getByTestId('calendar').props.minimumDate).toEqual(tomorrow);
  await fireEvent(screen.getByTestId('calendar'), 'valueChange', {}, chosen);
  await press('Continuar');
  await screen.findByText('Confirma la transferencia');
  await press('Confirmar');

  await screen.findByText('Transferencia programada');
  expect(mockCreateTransfer.mock.calls[0]?.[0].transferDate).toBe(toIsoDate(chosen));
});

it.each([
  ['invalid-request', /^La transferencia fue rechazada/],
  ['network', /Revisa tus movimientos antes de repetirla/],
] as const)('explains a failed transfer and keeps the form: %s', async (kind, message) => {
  mockCreateTransfer.mockRejectedValue(new ApiError(kind));
  await fillForm('11122233344', '100');
  await press('Continuar');
  await screen.findByText('Confirma la transferencia');
  await press('Confirmar');

  expect(await screen.findByText(message)).toBeTruthy();
  expect(screen.getByLabelText('Valor (BRL)').props.value).toBe('1,00');
});
