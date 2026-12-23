import { fireEvent, render, screen } from '@testing-library/react-native';

import { DEMO_CREDENTIALS, MOCK_TOKEN } from '@/services/api/mock/mockDatabase';
import { sessionStorage } from '@/services/storage/sessionStorage';

import { App } from './App';

const mockStore = new Map<string, string>();

jest.mock('expo-secure-store', () => ({
  getItemAsync: async (key: string) => mockStore.get(key) ?? null,
  setItemAsync: async (key: string, value: string) => void mockStore.set(key, value),
  deleteItemAsync: async (key: string) => void mockStore.delete(key),
}));

beforeEach(() => mockStore.clear());

it('signs in, stores the session and signs out', async () => {
  await render(<App />);

  await fireEvent.changeText(
    await screen.findByLabelText('Correo electrónico'),
    DEMO_CREDENTIALS.email,
  );
  await fireEvent.changeText(screen.getByLabelText('Contraseña'), DEMO_CREDENTIALS.password);
  await fireEvent.press(screen.getByText('Iniciar sesión'));
  expect(await screen.findByText('Hola, Usuario Demo')).toBeTruthy();
  expect(await sessionStorage.load()).not.toBeNull();

  await fireEvent.press(screen.getByLabelText('Cerrar sesión'));
  expect(await screen.findByText('Iniciar sesión')).toBeTruthy();
  expect(await sessionStorage.load()).toBeNull();
});

it('opens the detail of a transfer from the home screen', async () => {
  await sessionStorage.save({
    token: MOCK_TOKEN,
    user: { id: 1, name: 'Ana', email: 'a@b.test' },
  });
  await render(<App />);

  await fireEvent.press(await screen.findByText('Ana Souza'));
  expect(await screen.findByText('Realizada')).toBeTruthy();
  expect(screen.getByText('11122233344')).toBeTruthy();

  // Signing out also clears the query cache, whose timers would outlive the test.
  await fireEvent.press(
    screen.getByLabelText('Cerrar sesión', { includeHiddenElements: true }),
  );
  expect(await screen.findByText('Iniciar sesión')).toBeTruthy();
});

it('returns to login when the stored session is no longer valid', async () => {
  await sessionStorage.save({ token: 'expired', user: { id: 1, name: 'Ana', email: 'a@b.test' } });
  await render(<App />);

  expect(await screen.findByText('Iniciar sesión')).toBeTruthy();
  expect(await sessionStorage.load()).toBeNull();
});
