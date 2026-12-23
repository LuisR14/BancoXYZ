import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { deviceAuth } from '@/services/deviceAuth';
import { DEMO_CREDENTIALS, MOCK_TOKEN, resetDatabase } from '@/services/api/mock/mockDatabase';
import { preferencesStorage } from '@/services/storage/preferencesStorage';
import { sessionStorage } from '@/services/storage/sessionStorage';

import { App } from './App';

jest.mock('@/services/deviceAuth');

const mockDeviceAuth = jest.mocked(deviceAuth);

const mockStore = new Map<string, string>();

jest.mock('expo-secure-store', () => ({
  getItemAsync: async (key: string) => mockStore.get(key) ?? null,
  setItemAsync: async (key: string, value: string) => void mockStore.set(key, value),
  deleteItemAsync: async (key: string) => void mockStore.delete(key),
}));

beforeEach(() => {
  mockStore.clear();
  resetDatabase();
  mockDeviceAuth.isAvailable.mockReset().mockResolvedValue(true);
  mockDeviceAuth.authenticate.mockReset().mockResolvedValue(true);
});

const saveSession = () =>
  sessionStorage.save({ token: MOCK_TOKEN, user: { id: 1, name: 'Ana', email: 'a@b.test' } });

/** Signing out also clears the query cache, whose timers would outlive the test. */
async function signOutFromProfile() {
  // The tabs are hidden when the test ends on a screen above them.
  const options = { exact: false, includeHiddenElements: true };
  await fireEvent.press(screen.getByLabelText('Perfil', options));
  await fireEvent.press(await screen.findByLabelText('Cerrar sesión', options));
  expect(await screen.findByText('Iniciar sesión')).toBeTruthy();
}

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

  await signOutFromProfile();
  expect(await sessionStorage.load()).toBeNull();
});

it('opens the detail of a transfer from the home screen', async () => {
  await saveSession();
  await render(<App />);

  await fireEvent.press(await screen.findByText('Ana Souza'));
  expect(await screen.findByText('Realizada')).toBeTruthy();
  expect(screen.getByText('11122233344')).toBeTruthy();

  await signOutFromProfile();
});

it('returns to login when the stored session is no longer valid', async () => {
  await sessionStorage.save({ token: 'expired', user: { id: 1, name: 'Ana', email: 'a@b.test' } });
  await render(<App />);

  expect(await screen.findByText('Iniciar sesión')).toBeTruthy();
  expect(await sessionStorage.load()).toBeNull();
});

it('keeps the private screens locked until the owner is verified', async () => {
  await saveSession();
  await preferencesStorage.save({ isAppLockEnabled: true, isBalanceHidden: false });
  mockDeviceAuth.authenticate.mockResolvedValueOnce(false);
  await render(<App />);

  expect(await screen.findByText('BancoXYZ está bloqueada')).toBeTruthy();
  expect(screen.queryByText('Hola, Ana')).toBeNull();

  await fireEvent.press(await screen.findByRole('button', { name: 'Desbloquear', busy: false }));
  expect(await screen.findByText('Hola, Ana')).toBeTruthy();
  await signOutFromProfile();
});

it('saves the preferences changed in the profile', async () => {
  await saveSession();
  await render(<App />);
  await screen.findByText('Hola, Ana');
  await fireEvent.press(screen.getByLabelText('Perfil', { exact: false }));

  await fireEvent(await screen.findByLabelText('Ocultar saldo'), 'valueChange', true);
  await fireEvent(screen.getByLabelText('Bloqueo de la app'), 'valueChange', true);
  await waitFor(async () =>
    expect(await preferencesStorage.load()).toEqual({
      isAppLockEnabled: true,
      isBalanceHidden: true,
    }),
  );

  // The lock stays on when the owner is not verified.
  mockDeviceAuth.authenticate.mockResolvedValueOnce(false);
  await fireEvent(screen.getByLabelText('Bloqueo de la app'), 'valueChange', false);
  expect((await preferencesStorage.load()).isAppLockEnabled).toBe(true);
  await signOutFromProfile();
});

it('explains how to enable the lock on a phone without a screen lock', async () => {
  mockDeviceAuth.isAvailable.mockResolvedValue(false);
  await saveSession();
  await render(<App />);
  await screen.findByText('Hola, Ana');
  await fireEvent.press(screen.getByLabelText('Perfil', { exact: false }));

  await fireEvent(await screen.findByLabelText('Bloqueo de la app'), 'valueChange', true);
  expect(await screen.findByText(/^Configura primero un código/)).toBeTruthy();
  expect((await preferencesStorage.load()).isAppLockEnabled).toBe(false);
  await signOutFromProfile();
});

it('hides the balance at launch when the preference is on', async () => {
  await saveSession();
  await preferencesStorage.save({ isAppLockEnabled: false, isBalanceHidden: true });
  await render(<App />);

  expect(await screen.findByLabelText('Saldo oculto')).toBeTruthy();
  await signOutFromProfile();
});

it('changes the password and requires the new one to sign in', async () => {
  const signIn = async (password: string) => {
    await fireEvent.changeText(
      screen.getByLabelText('Correo electrónico'),
      DEMO_CREDENTIALS.email,
    );
    await fireEvent.changeText(screen.getByLabelText('Contraseña'), password);
    await fireEvent.press(screen.getByRole('button', { name: 'Iniciar sesión' }));
  };
  await saveSession();
  await render(<App />);
  await screen.findByText('Hola, Ana');
  await fireEvent.press(screen.getByLabelText('Perfil', { exact: false }));
  await fireEvent.press(await screen.findByLabelText('Cambiar contraseña'));

  await fireEvent.changeText(
    await screen.findByLabelText('Contraseña actual'),
    DEMO_CREDENTIALS.password,
  );
  await fireEvent.changeText(screen.getByLabelText('Nueva contraseña'), 'Nueva5678');
  await fireEvent.changeText(screen.getByLabelText('Repite la nueva contraseña'), 'Nueva5678');
  await fireEvent.press(screen.getByRole('button', { name: 'Guardar contraseña' }));
  expect(await screen.findByText('Contraseña actualizada')).toBeTruthy();

  await fireEvent.press(screen.getByRole('button', { name: 'Volver al perfil' }));
  await signOutFromProfile();
  await signIn(DEMO_CREDENTIALS.password);
  expect(await screen.findByText('Correo o contraseña incorrectos.')).toBeTruthy();

  await signIn('Nueva5678');
  expect(await screen.findByText('Hola, Usuario Demo')).toBeTruthy();
  await signOutFromProfile();
});
